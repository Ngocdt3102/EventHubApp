import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createEventHub } from './eventhub.mjs';

test('verified accounts, profiles, global events and isolated ticket reservations', async (t) => {
  const outbox = [];
  const originalFetch = globalThis.fetch;
  let paid = false;
  globalThis.fetch = async (url, options) => {
    if (!String(url).startsWith('https://api.stripe.com/v1/')) return originalFetch(url, options);
    const path = new URL(url).pathname;
    if (path === '/v1/checkout/sessions' && options.method === 'POST') {
      if (options.body.get('mode') === 'subscription') {
        assert.equal(options.body.get('line_items[0][price]'), 'price_example');
        return Response.json({ id: 'cs_pro', url: 'https://checkout.stripe.com/example-pro' });
      }
      assert.equal(options.body.get('line_items[0][price_data][unit_amount]'), '1000');
      return Response.json({ id: 'cs_ticket', url: 'https://checkout.stripe.com/example-ticket' });
    }
    if (path === '/v1/checkout/sessions/cs_ticket') return Response.json(paid
      ? { status: 'complete', payment_status: 'paid' }
      : { status: 'open', payment_status: 'unpaid', url: 'https://checkout.stripe.com/example-ticket' });
    if (path === '/v1/checkout/sessions/cs_pro') return Response.json({ status: 'complete', subscription: 'sub_test', customer: 'cus_test' });
    if (path === '/v1/subscriptions/sub_test') return Response.json({ status: 'active' });
    if (path === '/v1/billing_portal/sessions') return Response.json({ url: 'https://billing.stripe.com/example' });
    throw Error('Unexpected Stripe request ' + path);
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const server = createEventHub({
    sendCode: async (message) => outbox.push(message), origin: 'http://127.0.0.1:8099',
    billingEnv: { STRIPE_SECRET_KEY: 'test', STRIPE_PRO_PRICE_ID: 'price_example' },
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  async function api(path, body, token, status = 200) {
    const response = await fetch(origin + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await response.json();
    assert.equal(response.status, status, JSON.stringify(json));
    return json;
  }
  async function register(email) {
    const { challengeId, resendAt } = await api('/signup', { email, name: 'QA Member', password: 'correct-demo-password' });
    assert.ok(resendAt > Date.now());
    const code = outbox.at(-1).code;
    await api('/login', { email, password: 'correct-demo-password' }, null, 401);
    await api('/verification/resend', { challengeId }, null, 429);
    await api('/verification/confirm', { challengeId, code: code === '0000' ? '0001' : '0000' }, null, 400);
    await api('/verification/confirm', { challengeId, code });
    await api('/verification/confirm', { challengeId, code }, null, 400);
    return (await api('/login', { email, password: 'correct-demo-password' })).accessToken;
  }
  const first = await register('first@example.test');
  const second = await register('other@example.test');
  await api('/me', null, null, 401);
  const settings = { name: 'Updated Member', about: 'Event organizer', photo: '', interests: ['Art'] };
  await api('/profile', settings, first);
  assert.deepEqual((await api('/me', null, first)).profile.interests, ['Art']);
  assert.equal((await api('/me', null, second)).profile.name, 'QA Member');
  const input = { title: 'Example Fair', category: 'Art', localDate: '2099-06-30', location: 'District 1', price: 0, capacity: 1 };
  await api('/events', { ...input, localDate: '2099-02-30' }, first, 400);
  const { event } = await api('/events', input, first);
  assert.deepEqual((await api('/events')).events, [event]);
  await api('/bookings', { eventId: event.id }, null, 401);
  const { booking } = await api('/bookings', { eventId: event.id }, first);
  assert.deepEqual((await api('/bookings', { eventId: event.id }, first)).booking, booking);
  await api('/bookings', { eventId: event.id }, second, 409);
  assert.deepEqual((await api('/bookings', null, second)).bookings, []);
  await api('/bookmarks', { eventId: event.id, saved: true }, first);
  assert.deepEqual((await api('/bookmarks', null, first)).bookmarks, [event.id]);
  assert.deepEqual((await api('/bookmarks', null, second)).bookmarks, []);
  await api('/bookmarks', { eventId: event.id, saved: false }, first);
  assert.deepEqual((await api('/bookmarks', null, first)).bookmarks, []);
  assert.ok((await api('/support', { subject: 'Ticket question', body: 'Could you check my reservation?' }, first)).id);
  await api('/messages', { email: 'other@example.test', content: 'See you at the fair' }, first);
  assert.equal((await api('/messages', null, second)).messages[0].content, 'See you at the fair');
  await api('/invitations', { email: 'other@example.test', eventId: event.id }, first);
  const { notifications } = await api('/notifications', null, second);
  assert.deepEqual(notifications.map(item => item.type).sort(), ['invite', 'message']);
  await api('/settings', { notifications: false }, second);
  assert.deepEqual((await api('/notifications', null, second)).notifications, []);
  await api('/settings', { notifications: true }, second);
  await api('/notifications', { ids: notifications.map(item => item.id) }, second);
  assert.deepEqual((await api('/notifications', null, second)).notifications, []);
  const paidEvent = (await api('/events', { ...input, title: 'Paid Fair', price: 10 }, first)).event;
  await api('/checkout/ticket', { eventId: paidEvent.id, start: true }, second, 409);
  await api('/bookings', { eventId: paidEvent.id }, second);
  assert.equal((await api('/checkout/ticket', { eventId: paidEvent.id, start: true, amount: 1 }, second)).status, 'open');
  paid = true;
  assert.equal((await api('/checkout/ticket', { eventId: paidEvent.id }, second)).status, 'paid');
  assert.equal((await api('/checkout/pro', { command: 'start' }, first)).status, 'open');
  assert.equal((await api('/checkout/pro', { command: 'status' }, first)).status, 'active');
  assert.equal((await api('/checkout/pro', { command: 'manage' }, first)).url, 'https://billing.stripe.com/example');
  const { challengeId } = await api('/password/reset/request', { email: 'first@example.test' });
  await api('/password/reset/confirm', { challengeId, code: outbox.at(-1).code, newPassword: 'new-demo-password' });
  await api('/me', null, first, 401);
  const { accessToken } = await api('/login', { email: 'first@example.test', password: 'new-demo-password' });
  assert.deepEqual((await api('/bookings', null, accessToken)).bookings, [booking]);
  await api('/logout', {}, accessToken);
  await api('/me', null, accessToken, 401);
});


test('Google and Facebook OAuth return browser-bound, single-use tickets', async (t) => {
  const httpFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (String(url).startsWith('https://oauth2.googleapis.com/')) {
      assert.ok(options.body.get('code_verifier'));
      return Response.json({ access_token: 'google-test-token' });
    }
    if (String(url).startsWith('https://openidconnect.googleapis.com/')) {
      return Response.json({ sub: 'google-test-id', email: 'google@example.test', email_verified: true, name: 'Google Tester' });
    }
    if (String(url).startsWith('https://graph.facebook.com/')) {
      return Response.json(String(url).includes('access_token')
        ? { access_token: 'facebook-test-token' }
        : { id: 'facebook-test-id', email: 'facebook@example.test', name: 'Facebook Tester' });
    }
    return httpFetch(url, options);
  };
  t.after(() => { globalThis.fetch = httpFetch; });
  const origin = 'http://127.0.0.1:8099';
  const server = createEventHub({ origin, oauthEnv: {
    GOOGLE_CLIENT_ID: 'test', GOOGLE_CLIENT_SECRET: 'test',
    FACEBOOK_CLIENT_ID: 'test', FACEBOOK_CLIENT_SECRET: 'test', FACEBOOK_GRAPH_VERSION: 'v24.0',
  } });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const endpoint = 'http://127.0.0.1:' + server.address().port;
  for (const provider of ['google', 'facebook']) {
    const start = await httpFetch(endpoint + '/oauth/' + provider + '/start?remember=0', { redirect: 'manual' });
    const url = new URL(start.headers.get('location'));
    const cookie = start.headers.get('set-cookie').split(';')[0];
    if (provider === 'google') assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(url.searchParams.get('redirect_uri'), origin + '/oauth/' + provider + '/callback');
    const state = url.searchParams.get('state');
    const callback = await httpFetch(endpoint + '/oauth/' + provider + '/callback?code=test-code&state=' + state, { headers: { cookie }, redirect: 'manual' });
    const ticket = new URLSearchParams(new URL(callback.headers.get('location')).hash.slice(1)).get('oauth');
    assert.ok(ticket);
    const exchange = (cookie) => httpFetch(endpoint + '/oauth/exchange', {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie } : {}) }, body: JSON.stringify({ ticket }),
    });
    assert.equal((await exchange()).status, 401);
    const { accessToken, remember } = await (await exchange(cookie)).json();
    assert.equal(remember, false);
    assert.equal((await exchange(cookie)).status, 401);
    const account = await httpFetch(endpoint + '/me', { headers: { Authorization: 'Bearer ' + accessToken } });
    assert.equal((await account.json()).profile.email, provider + '@example.test');
  }
  const native = (path, body) => httpFetch(endpoint + '/oauth/native/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const { url, grant } = await (await native('start', { provider: 'google', remember: true })).json();
  assert.deepEqual(await (await native('poll', { grant })).json(), { pending: true });
  const start = await httpFetch(endpoint + new URL(url).pathname + new URL(url).search, { redirect: 'manual' });
  const state = new URL(start.headers.get('location')).searchParams.get('state');
  const cookie = start.headers.get('set-cookie').split(';')[0];
  const callback = await httpFetch(endpoint + '/oauth/google/callback?code=test-code&state=' + state, { headers: { cookie } });
  assert.match(await callback.text(), /Authorization complete/);
  const { accessToken, remember } = await (await native('poll', { grant })).json();
  assert.ok(accessToken);
  assert.equal(remember, true);
  assert.equal((await native('poll', { grant })).status, 401);
});
