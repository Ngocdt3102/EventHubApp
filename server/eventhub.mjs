import { createServer } from 'node:http';
import { createHmac, randomBytes, randomInt, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createBilling } from './billing.mjs';
import { createOAuth } from './oauth.mjs';

const token = () => randomBytes(32).toString('hex');
const fail = (status, message) => Object.assign(new Error(message), { status });
const normalizeEmail = (value) => typeof value === 'string' ? value.trim().toLowerCase() : '';
const validEmail = (value) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPassword = (value) => typeof value === 'string' && value.length >= 8 && value.length <= 128;
const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const httpsImage = (value) => {
  const url = text(value, 1000);
  if (!url) return '';
  if (!/^https:\/\/[^\s]+$/.test(url)) throw fail(400, 'Enter an HTTPS image URL.');
  return url;
};
const hashPassword = (password, salt = token()) => salt + ':' + scryptSync(password, salt, 64).toString('hex');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const now = () => Date.now();
const seedIds = new Map([['music-concert','2026-12-18'],['food-festival','2026-12-23'],['art-exhibition','2026-12-24']]);

export function createEventHub({ filename = ':memory:', sendCode, staticDir, origin, otpSecret = token(), oauthEnv = {}, billingEnv = {} } = {}) {
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password TEXT, photo TEXT NOT NULL DEFAULT '', about TEXT NOT NULL DEFAULT '', interests TEXT NOT NULL DEFAULT '[]');
    CREATE TABLE IF NOT EXISTS identities (provider TEXT, subject TEXT, userId TEXT REFERENCES users(id), PRIMARY KEY(provider, subject));
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, userId TEXT REFERENCES users(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS challenges (id TEXT PRIMARY KEY, email TEXT, purpose TEXT, name TEXT, password TEXT, code TEXT, expires INTEGER, resendAt INTEGER, attempts INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, owner TEXT REFERENCES users(id), payload TEXT, capacity INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS bookmarks (userId TEXT REFERENCES users(id), eventId TEXT, PRIMARY KEY(userId,eventId));
    CREATE TABLE IF NOT EXISTS billing_sessions (userId TEXT REFERENCES users(id), product TEXT, stripeId TEXT NOT NULL, PRIMARY KEY(userId,product));
    CREATE TABLE IF NOT EXISTS bookings (userId TEXT REFERENCES users(id), eventId TEXT, bookedAt INTEGER, PRIMARY KEY(userId,eventId));
    CREATE TABLE IF NOT EXISTS support (id TEXT PRIMARY KEY, userId TEXT REFERENCES users(id), subject TEXT NOT NULL, body TEXT NOT NULL, createdAt INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS settings (userId TEXT PRIMARY KEY REFERENCES users(id), notifications INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS invitations (id TEXT PRIMARY KEY, sender TEXT REFERENCES users(id), recipient TEXT REFERENCES users(id), eventId TEXT, sentAt INTEGER NOT NULL, UNIQUE(sender,recipient,eventId));
    CREATE TABLE IF NOT EXISTS dismissed_notices (userId TEXT REFERENCES users(id), noticeId TEXT, PRIMARY KEY(userId,noticeId));
    CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, sender TEXT REFERENCES users(id), recipient TEXT REFERENCES users(id), content TEXT NOT NULL, sentAt INTEGER NOT NULL);
  `);
  const one = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const billing = createBilling({ origin, env: billingEnv, one, run, fail });
  function atomic(action) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = action();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  const digest = (id, code) => createHmac('sha256', otpSecret).update(id + ':' + code).digest('hex');
  const session = (id) => {
    const accessToken = token();
    run('INSERT INTO sessions VALUES (?, ?, ?)', digest('session', accessToken), id, now() + 7 * 86400000);
    return { accessToken };
  };
  const profile = (user) => ({ id: user.id, email: user.email, name: user.name, photo: user.photo, about: user.about, interests: JSON.parse(user.interests) });
  const requireUser = (req) => {
    const key = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    const user = key && one('SELECT users.* FROM sessions JOIN users ON sessions.userId = users.id WHERE token = ? AND expires > ?', digest('session', key), now());
    if (!user) throw fail(401, 'Sign in again to continue.');
    return user;
  };
  const limits = new Map();
  function limit(key, max, interval) {
    const time = now();
    if (limits.size > 5000) for (const [key, value] of limits) if (value.until <= time) limits.delete(key);
    if (limits.size > 10000) throw fail(429, 'Try again later.');
    const record = limits.get(key);
    if (!record || record.until <= time) limits.set(key, { count: 1, until: time + interval });
    else if (++record.count > max) throw fail(429, 'Too many attempts. Try again later.');
  }
  async function issue({ email, purpose, name, password }) {
    if (!sendCode) throw fail(503, 'Email delivery is not configured.');
    const id = randomUUID();
    const code = String(randomInt(10000)).padStart(4, '0');
    const resendAt = now() + 120000;
    run('INSERT INTO challenges VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)', id, email, purpose, name, password, digest(id, code), now() + 600000, resendAt);
    try {
      if (purpose === 'signup' || one('SELECT id FROM users WHERE email = ? AND password IS NOT NULL', email)) await sendCode({ email, code, purpose });
    } catch {
      run('DELETE FROM challenges WHERE id = ?', id);
      throw fail(503, 'Could not send the email. Try again.');
    }
    return { challengeId: id, resendAt };
  }
  function challenge(id) {
    const record = typeof id === 'string' && one('SELECT * FROM challenges WHERE id = ? AND expires > ?', id, now());
    if (!record) throw fail(400, 'This code has expired. Request a new code.');
    return record;
  }
  const oauth = createOAuth({ origin, env: oauthEnv, login: ({ provider, subject, email, name, photo }) => atomic(() => {
    const match = one('SELECT userId FROM identities WHERE provider = ? AND subject = ?', provider, subject);
    if (match) return session(match.userId);
    if (!validEmail(email) || one('SELECT id FROM users WHERE email = ?', email)) {
      throw fail(409, 'Sign in with the method already associated with this email.');
    }
    const id = randomUUID();
    run('INSERT INTO users (id,email,name,photo) VALUES (?,?,?,?)', id, email, name || email.split('@')[0], photo.startsWith('https://') ? photo : '');
    run('INSERT INTO identities VALUES (?,?,?)', provider, subject, id);
    return session(id);
  }) });
  async function route(req, path, body, ip) {
    const email = normalizeEmail(body.email);
    if (path === '/login') {
      limit('login:' + ip, 25, 600000);
      const user = validEmail(email) && one('SELECT * FROM users WHERE email = ?', email);
      const passwordHash = user?.password;
      const actual = validPassword(body.password) ? hashPassword(body.password, passwordHash?.split(':')[0] ?? 'eventhub-dummy-salt') : '';
      if (!passwordHash || !same(passwordHash, actual)) throw fail(401, 'Incorrect email or password.');
      return session(user.id);
    }
    if (path === '/signup' || path === '/password/reset/request') {
      limit('mail:' + ip, 15, 600000);
      if (!validEmail(email)) throw fail(400, 'Enter a valid email.');
      limit('mail-address:' + email, 3, 600000);
      if (path !== '/signup') return issue({ email, purpose: 'reset', name: '', password: null });
      const name = text(body.name, 100);
      if (!name || !validPassword(body.password)) throw fail(400, 'Enter your name and a password of 8Ã¢â‚¬â€œ128 characters.');
      if (one('SELECT id FROM users WHERE email = ?', email)) throw fail(409, 'Use another email or sign in.');
      return issue({ email, name, password: hashPassword(body.password), purpose: 'signup' });
    }
    if (path === '/verification/resend') {
      limit('resend:' + ip, 15, 600000);
      const old = challenge(body.challengeId);
      if (old.resendAt > now()) throw fail(429, 'Wait before requesting another code.');
      limit('mail-address:' + old.email, 3, 600000);
      run('UPDATE challenges SET resendAt = ? WHERE id = ?', now() + 120000, old.id);
      try {
        const result = await issue(old);
        run('DELETE FROM challenges WHERE id = ?', old.id);
        return result;
      } catch (error) {
        run('UPDATE challenges SET resendAt = ? WHERE id = ?', old.resendAt, old.id);
        throw error;
      }
    }
    if (path === '/verification/confirm' || path === '/password/reset/confirm') {
      limit('verify:' + ip, 30, 600000);
      const record = challenge(body.challengeId);
      const purpose = path === '/verification/confirm' ? 'signup' : 'reset';
      if (record.purpose !== purpose || record.attempts >= 5) throw fail(400, 'Request a new code.');
      if (typeof body.code !== 'string' || !/^\d{4}$/.test(body.code) || !same(record.code, digest(record.id, body.code))) {
        run('UPDATE challenges SET attempts = attempts + 1 WHERE id = ?', record.id);
        throw fail(400, 'Incorrect verification code.');
      }
      return atomic(() => {
        if (purpose === 'signup') {
          if (one('SELECT id FROM users WHERE email = ?', record.email)) throw fail(409, 'This email is already registered.');
          run('INSERT INTO users (id,email,name,password) VALUES (?,?,?,?)', randomUUID(), record.email, record.name, record.password);
        } else {
          if (!validPassword(body.newPassword)) throw fail(400, 'Enter a password of 8Ã¢â‚¬â€œ128 characters.');
          const user = one('SELECT id FROM users WHERE email = ? AND password IS NOT NULL', record.email);
          if (!user) throw fail(400, 'Incorrect verification code.');
          run('UPDATE users SET password = ? WHERE id = ?', hashPassword(body.newPassword), user.id);
          run('DELETE FROM sessions WHERE userId = ?', user.id);
        }
        run('DELETE FROM challenges WHERE email = ? AND purpose = ?', record.email, purpose);
        return {};
      });
    }
    if (path === '/oauth/exchange') return oauth.exchange(req, body);
    if (path === '/oauth/native/start') {
      limit('native-oauth:' + ip, 25, 600000);
      return oauth.startNative(body);
    }
    if (path === '/oauth/native/poll') {
      limit('native-poll:' + ip, 350, 600000);
      return oauth.pollNative(body);
    }
    if (path === '/events' && req.method === 'GET') return { events: all('SELECT payload FROM events ORDER BY rowid DESC').map(row => JSON.parse(row.payload)) };
    const user = requireUser(req);
    if (path === '/checkout/pro') {
      limit('pro:' + user.id, 30, 600000);
      const price = billingEnv.STRIPE_PRO_PRICE_ID;
      if (!/^price_[A-Za-z0-9]+$/.test(price ?? '')) throw fail(503, 'The Pro plan is not configured.');
      if (body.command === 'manage') return billing.manage(user, 'pro');
      return billing.checkout(user, 'pro', {
        mode: 'subscription', 'line_items[0][quantity]': '1', 'line_items[0][price]': price,
      }, body.command === 'start');
    }
    if (path === '/checkout/ticket') {
      limit('checkout:' + user.id, 30, 600000);
      const id = text(body.eventId, 80);
      if (!one('SELECT eventId FROM bookings WHERE userId=? AND eventId=?', user.id, id)) throw fail(409, 'Reserve a ticket first.');
      const row = one('SELECT payload FROM events WHERE id=?', id);
      const event = row ? JSON.parse(row.payload) : {
        title: 'EventHub ticket',
        price: { 'music-concert': '$45.00', 'food-festival': '$18.00', 'art-exhibition': '$12.00' }[id],
      };
      const cents = Math.round(Number(event.price?.slice(1)) * 100);
      if (!Number.isFinite(cents)) throw fail(404, 'Event not found.');
      if (!cents) return { status: 'free' };
      return billing.checkout(user, 'ticket:' + id, {
        mode: 'payment', 'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': String(cents),
        'line_items[0][price_data][product_data][name]': event.title,
      }, body.start === true);
    }
    if (path === '/invitations') {
      limit('invite:' + user.id, 25, 600000);
      const recipient = one('SELECT id FROM users WHERE email = ?', email);
      const id = text(body.eventId, 80);
      if (!recipient || recipient.id === user.id) throw fail(400, 'Enter another member?s email.');
      if (!seedIds.has(id) && !one('SELECT id FROM events WHERE id=?', id)) throw fail(404, 'Event not found.');
      run('INSERT OR IGNORE INTO invitations VALUES (?,?,?,?,?)', randomUUID(), user.id, recipient.id, id, now());
      return {};
    }
    if (path === '/notifications') {
      if (req.method === 'POST') {
        if (!Array.isArray(body.ids) || body.ids.length > 100 || body.ids.some(id => typeof id !== 'string' || id.length > 90)) throw fail(400, 'Invalid notification list.');
        return atomic(() => {
          for (const id of body.ids) run('INSERT OR IGNORE INTO dismissed_notices VALUES (?,?)', user.id, id);
          return {};
        });
      }
      if (one('SELECT notifications FROM settings WHERE userId=?', user.id)?.notifications === 0) return { notifications: [] };
      const messages = all("SELECT 'message:' || m.id AS id, 'Message from ' || u.name AS title, m.sentAt AS createdAt, 'message' AS type FROM messages m JOIN users u ON u.id=m.sender WHERE m.recipient=? ORDER BY m.sentAt DESC LIMIT 100", user.id);
      const bookings = all("SELECT 'booking:' || eventId AS id, 'Ticket reserved' AS title, bookedAt AS createdAt, 'booking' AS type, eventId FROM bookings WHERE userId=? ORDER BY bookedAt DESC LIMIT 100", user.id);
      const invitations = all("SELECT 'invite:' || i.id AS id, 'Event invitation from ' || u.name AS title, i.sentAt AS createdAt, 'invite' AS type, i.eventId FROM invitations i JOIN users u ON u.id=i.sender WHERE i.recipient=? ORDER BY i.sentAt DESC LIMIT 100", user.id);
      const dismissed = new Set(all('SELECT noticeId FROM dismissed_notices WHERE userId=?', user.id).map(row => row.noticeId));
      return { notifications: [...messages, ...bookings, ...invitations].filter(item => !dismissed.has(item.id)).sort((a,b) => b.createdAt - a.createdAt).slice(0,100) };
    }
    if (path === '/messages') {
      if (req.method === 'GET') return { messages: all(
        'SELECT m.id, u.name, m.content, m.sentAt, m.sender = ? AS outgoing FROM messages m JOIN users u ON u.id = CASE WHEN m.sender = ? THEN m.recipient ELSE m.sender END WHERE m.sender = ? OR m.recipient = ? ORDER BY m.sentAt DESC LIMIT 100',
        user.id, user.id, user.id, user.id,
      ).map(item => ({ ...item, outgoing: Boolean(item.outgoing) })) };
      limit('message:' + user.id, 30, 600000);
      const recipient = one('SELECT id FROM users WHERE email = ?', email);
      const content = text(body.content, 2000);
      if (!recipient || recipient.id === user.id || !content) throw fail(400, 'Enter another memberÃ¢â‚¬â„¢s email and a message.');
      run('INSERT INTO messages VALUES (?,?,?,?,?)', randomUUID(), user.id, recipient.id, content, now());
      return {};
    }
    if (path === '/settings') {
      if (req.method === 'GET') return { notifications: one('SELECT notifications FROM settings WHERE userId=?', user.id)?.notifications !== 0 };
      if (typeof body.notifications !== 'boolean') throw fail(400, 'Choose a notification preference.');
      run('INSERT INTO settings VALUES (?,?) ON CONFLICT(userId) DO UPDATE SET notifications=excluded.notifications', user.id, Number(body.notifications));
      return { notifications: body.notifications };
    }
    if (path === '/support') {
      limit('support:' + user.id, 10, 3600000);
      const subject = text(body.subject, 120), content = text(body.body, 4000);
      if (!subject || !content) throw fail(400, 'Enter a subject and a description.');
      const id = randomUUID();
      run('INSERT INTO support VALUES (?,?,?,?,?)', id, user.id, subject, content, now());
      return { id };
    }
    if (path === '/logout') {
      run('DELETE FROM sessions WHERE token = ?', digest('session', req.headers.authorization.slice(7)));
      return {};
    }
    if (path === '/bookmarks') {
      if (req.method === 'GET') return { bookmarks: all('SELECT eventId FROM bookmarks WHERE userId = ?', user.id).map(row => row.eventId) };
      const id = text(body.eventId, 80);
      if (typeof body.saved !== 'boolean' || (!seedIds.has(id) && !one('SELECT id FROM events WHERE id=?', id))) throw fail(400, 'Unknown event.');
      if (body.saved) run('INSERT OR IGNORE INTO bookmarks VALUES (?, ?)', user.id, id);
      else run('DELETE FROM bookmarks WHERE userId=? AND eventId=?', user.id, id);
      return {};
    }
    if (path === '/me') return { profile: profile(user) };
    if (path === '/profile') {
      const name = text(body.name, 100);
      if (!name) throw fail(400, 'Name is required.');
      const interests = Array.isArray(body.interests) ? [...new Set(body.interests.filter(value => typeof value === 'string' && value.length <= 40))].slice(0, 12) : [];
      run('UPDATE users SET name=?, photo=?, about=?, interests=? WHERE id=?', name, httpsImage(body.photo), text(body.about, 1000), JSON.stringify(interests), user.id);
      return { profile: profile(one('SELECT * FROM users WHERE id=?', user.id)) };
    }
    if (path === '/events') {
      const title = text(body.title, 120), category = text(body.category, 40), location = text(body.location, 160), localDate = text(body.localDate, 10);
      const date = new Date(localDate + 'T12:00:00Z');
      const price = body.price, capacity = body.capacity;
      if (!title || !category || !location || !/^\d{4}-\d{2}-\d{2}$/.test(localDate) || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== localDate || !Number.isFinite(price) || price < 0 || price > 100000 || !Number.isInteger(capacity) || capacity < 1 || capacity > 10000) throw fail(400, 'Check the date, price, capacity and required fields.');
      const id = randomUUID();
      const event = { id, title, category, location, localDate, date: localDate, day: localDate.slice(-2), price: '$' + price.toFixed(2), image: httpsImage(body.image), description: text(body.description, 2000) };
      run('INSERT INTO events VALUES (?, ?, ?, ?)', id, user.id, JSON.stringify(event), capacity);
      return { event };
    }
    if (path === '/bookings' && req.method === 'GET') return { bookings: all('SELECT eventId, bookedAt FROM bookings WHERE userId=? ORDER BY bookedAt DESC', user.id) };
    if (path === '/bookings') return atomic(() => {
      const id = text(body.eventId, 80);
      const row = one('SELECT * FROM events WHERE id=?', id);
      const date = row ? JSON.parse(row.payload).localDate : seedIds.get(id);
      if (!date) throw fail(404, 'This event is unavailable for booking.');
      const existing = one('SELECT eventId, bookedAt FROM bookings WHERE userId=? AND eventId=?', user.id, id);
      if (existing) return { booking: existing };
      if (date < new Date().toISOString().slice(0, 10)) throw fail(409, 'Booking for this event has ended.');
      if (row && one('SELECT COUNT(*) AS total FROM bookings WHERE eventId=?', id).total >= row.capacity) throw fail(409, 'This event is sold out.');
      const booking = { eventId: id, bookedAt: now() };
      run('INSERT INTO bookings VALUES (?, ?, ?)', user.id, id, booking.bookedAt);
      return { booking };
    });
    throw fail(404, 'Endpoint not found.');
  }
  const root = staticDir && resolve(staticDir);
  const apiPaths = new Set(['/login','/signup','/password/reset/request','/password/reset/confirm','/verification/resend','/verification/confirm','/me','/logout','/profile','/events','/bookings','/bookmarks','/support','/settings','/messages','/notifications','/invitations','/checkout/ticket','/checkout/pro','/oauth/exchange','/oauth/native/start','/oauth/native/poll']);
  const server = createServer(async (req, res) => {
    const allowed = req.headers.origin && req.headers.origin === origin;
    if (allowed) res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.method === 'OPTIONS') {
      res.writeHead(allowed ? 204 : 403, { 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' }).end();
      return;
    }
    const url = new URL(req.url, 'http://localhost');
    try {
      if (req.method === 'GET' && url.pathname.startsWith('/oauth/')) {
        if (await oauth.handle(req, res, url)) return;
      }
      if (req.method === 'GET' && !apiPaths.has(url.pathname) && root) {
        const file = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
        if (file.startsWith(root + sep) && statSync(file, { throwIfNoEntry: false })?.isFile()) {
          const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.ico':'image/x-icon', '.ttf':'font/ttf', '.otf':'font/otf' };
          res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream' });
          createReadStream(file).pipe(res);
          return;
        }
      }
      if (!apiPaths.has(url.pathname)) throw fail(404, 'Endpoint not found.');
      if (!(req.method === 'POST' || (req.method === 'GET' && ['/events','/me','/bookings','/bookmarks','/settings','/messages','/notifications'].includes(url.pathname)))) throw fail(405, 'Method not allowed.');
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 16000) throw fail(413, 'Request is too large.');
      }
      let body = {};
      if (raw) {
        try { body = JSON.parse(raw); } catch { throw fail(400, 'Invalid request.'); }
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw fail(400, 'Invalid request.');
      }
      const result = await route(req, url.pathname, body, req.socket.remoteAddress);
      res.writeHead(200, { 'Content-Type':'application/json', 'Cache-Control':'no-store' }).end(JSON.stringify(result));
    } catch (error) {
      if (!error.status) console.error('EventHub request failed', error.code ?? error.name);
      res.writeHead(error.status ?? 500, { 'Content-Type':'application/json', 'Cache-Control':'no-store' }).end(JSON.stringify({ message: error.status ? error.message : 'Server error.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}
