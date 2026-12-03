import { createHash, randomBytes } from 'node:crypto';

const nonce = () => randomBytes(32).toString('base64url');
const problem = (status, message) => Object.assign(new Error(message), { status });
const cookie = (req, key) => req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(key + '='))?.slice(key.length + 1);

export function createOAuth({ origin, env, login }) {
  const active = new Map();
  const tickets = new Map();
  const nativeLaunches = new Map();
  const nativeGrants = new Map();
  const secured = origin?.startsWith('https:') ? '; Secure' : '';
  const setCookie = (name, value) => name + '=' + value + '; Path=/oauth; Max-Age=600; HttpOnly; SameSite=Lax' + secured;
  const redirect = (res, url, cookies) => {
    res.writeHead(302, { Location: url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', ...(cookies ? { 'Set-Cookie': cookies } : {}) }).end();
  };
  const providers = {
    google: {
      clientId: env.GOOGLE_CLIENT_ID, secret: env.GOOGLE_CLIENT_SECRET,
      authorize: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token',
      user: 'https://openidconnect.googleapis.com/v1/userinfo', scope: 'openid email profile', pkce: true,
    },
    facebook: {
      clientId: env.FACEBOOK_CLIENT_ID, secret: env.FACEBOOK_CLIENT_SECRET,
      authorize: 'https://www.facebook.com/' + env.FACEBOOK_GRAPH_VERSION + '/dialog/oauth',
      token: 'https://graph.facebook.com/' + env.FACEBOOK_GRAPH_VERSION + '/oauth/access_token',
      user: 'https://graph.facebook.com/' + env.FACEBOOK_GRAPH_VERSION + '/me?fields=id,name,email,picture',
      scope: 'email,public_profile', enabled: /^v\d+\.\d+$/.test(env.FACEBOOK_GRAPH_VERSION ?? ''),
    },
  };
  const isConfigured = (config) => origin && config?.clientId && config.secret && config.enabled !== false;
  const expire = (...stores) => {
    for (const store of stores) for (const [key, item] of store) if (item.expires < Date.now()) store.delete(key);
  };
  function startNative({ provider, remember }) {
    if (!Object.hasOwn(providers, provider) || !isConfigured(providers[provider])) {
      throw problem(503, 'Social sign-in is not configured.');
    }
    expire(nativeLaunches, nativeGrants);
    if (nativeGrants.size >= 5000) throw problem(429, 'Try again later.');
    const launch = nonce(), grant = nonce(), expires = Date.now() + 300000;
    nativeGrants.set(grant, { expires, remember: remember === true });
    nativeLaunches.set(launch, { provider, grant, expires });
    return { url: origin + '/oauth/' + provider + '/start?native=' + launch, grant };
  }
  function pollNative({ grant }) {
    const record = nativeGrants.get(grant);
    if (!record || record.expires < Date.now()) throw problem(401, 'Social sign-in expired.');
    if (record.failed) {
      nativeGrants.delete(grant);
      throw problem(401, 'Social sign-in was not completed.');
    }
    if (!record.identity) return { pending: true };
    nativeGrants.delete(grant);
    return { ...login(record.identity), remember: record.remember };
  }
  function finishNative(res, record, identity) {
    const grant = nativeGrants.get(record.grant);
    if (grant) Object.assign(grant, identity ? { identity } : { failed: true });
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
      .end(identity ? 'Authorization complete. Return to the EventHub app.' : 'Authorization failed. Return to EventHub to try again.');
  }
  async function request(url, options) {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw problem(503, 'Social sign-in could not be completed.');
    return response.json();
  }
  async function handle(req, res, url) {
    const match = url.pathname.match(/^\/oauth\/(google|facebook)\/(start|callback)$/);
    if (!match) return false;
    const [, provider, action] = match;
    const config = providers[provider];
    if (!isConfigured(config)) {
      if (origin) { redirect(res, origin + '/#oauth_error=unconfigured'); return true; }
      throw problem(503, 'Social sign-in is not configured.');
    }
    if (action === 'start') {
      const state = nonce(), browser = nonce(), verifier = nonce();
      expire(active, tickets);
      if (active.size >= 5000 || tickets.size >= 5000) throw problem(429, 'Try again later.');
      const nativeKey = url.searchParams.get('native');
      const native = nativeKey && nativeLaunches.get(nativeKey);
      if (nativeKey && (!native || native.provider !== provider || native.expires < Date.now())) {
        throw problem(401, 'Social sign-in expired.');
      }
      if (nativeKey) nativeLaunches.delete(nativeKey);
      const remember = url.searchParams.get('remember') !== '0';
      active.set(state, { browser, verifier, provider, remember, grant: native?.grant, expires: Date.now() + 600000 });
      const redirectUri = origin + '/oauth/' + provider + '/callback';
      const authorize = new URL(config.authorize);
      authorize.search = new URLSearchParams({ client_id: config.clientId, redirect_uri: redirectUri, scope: config.scope, response_type: 'code', state });
      if (config.pkce) {
        authorize.searchParams.set('code_challenge_method', 'S256');
        authorize.searchParams.set('code_challenge', createHash('sha256').update(verifier).digest('base64url'));
      }
      redirect(res, authorize.href, setCookie('eventhub_oauth_browser', browser));
      return true;
    }
    const state = url.searchParams.get('state');
    const record = active.get(state);
    const code = url.searchParams.get('code');
    if (!record || record.expires < Date.now() || record.browser !== cookie(req, 'eventhub_oauth_browser') || record.provider !== provider) {
      redirect(res, origin + '/#oauth_error=failed');
      return true;
    }
    active.delete(state);
    try {
      if (!code) throw problem(400, 'Authorization was cancelled.');
      const redirectUri = origin + '/oauth/' + provider + '/callback';
      const params = new URLSearchParams({ client_id: config.clientId, client_secret: config.secret, redirect_uri: redirectUri, code, grant_type: 'authorization_code' });
      if (config.pkce) params.set('code_verifier', record.verifier);
      const facebook = provider === 'facebook';
      const result = facebook
        ? await request(config.token + '?' + params)
        : await request(config.token, { method: 'POST', body: params });
      if (typeof result.access_token !== 'string') throw problem(503, 'Invalid provider response.');
      const user = await request(config.user, { headers: { Authorization: 'Bearer ' + result.access_token } });
      const subject = facebook ? user.id : user.sub;
      if (typeof subject !== 'string' || typeof user.email !== 'string' || (!facebook && user.email_verified !== true)) throw problem(400, 'A verified email is required.');
      const identity = { provider, subject, email: user.email.trim().toLowerCase(), name: String(user.name ?? '').slice(0, 100), photo: String((facebook ? user.picture?.data?.url : user.picture) ?? '') };
      if (record.grant) {
        finishNative(res, record, identity);
        return true;
      }
      const ticket = nonce();
      tickets.set(ticket, {
        browser: record.browser, remember: record.remember, expires: Date.now() + 60000,
        identity,
      });
      redirect(res, origin + '/#oauth=' + ticket);
    } catch {
      if (record.grant) finishNative(res, record);
      else redirect(res, origin + '/#oauth_error=failed');
    }
    return true;
  }
  function exchange(req, body) {
    const record = tickets.get(body.ticket);
    if (!record || record.expires < Date.now() || record.browser !== cookie(req, 'eventhub_oauth_browser')) {
      throw problem(401, 'Social sign-in expired. Try again.');
    }
    tickets.delete(body.ticket);
    return { ...login(record.identity), remember: record.remember };
  }
  return { handle, exchange, startNative, pollNative };
}
