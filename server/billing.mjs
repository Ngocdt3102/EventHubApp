import { createHash } from 'node:crypto';

export function createBilling({ origin, env, one, run, fail }) {
  async function stripe(path, fields, idempotency) {
    if (!env.STRIPE_SECRET_KEY || !origin) throw fail(503, 'Stripe checkout is not configured.');
    try {
      const response = await fetch('https://api.stripe.com/v1/' + path, {
        method: fields ? 'POST' : 'GET',
        headers: {
          Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY,
          ...(fields ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
          ...(idempotency ? { 'Idempotency-Key': idempotency } : {}),
        },
        body: fields ? new URLSearchParams(fields) : undefined,
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw fail(502, 'Stripe could not process the request. Try again.');
      return await response.json();
    } catch (error) {
      if (error.status) throw error;
      throw fail(502, 'Stripe could not be reached. Try again.');
    }
  }

  async function checkout(user, product, fields, start) {
    const row = one('SELECT stripeId FROM billing_sessions WHERE userId=? AND product=?', user.id, product);
    let current;
    if (row) current = await stripe('checkout/sessions/' + encodeURIComponent(row.stripeId));
    const mode = fields.mode;
    if (current && mode === 'subscription' && typeof current.subscription === 'string') {
      const subscription = await stripe('subscriptions/' + encodeURIComponent(current.subscription));
      if (['active', 'trialing'].includes(subscription.status)) return { status: 'active' };
      if (['past_due', 'unpaid', 'incomplete', 'paused'].includes(subscription.status)) return { status: 'action_required' };
    } else if (current?.payment_status === 'paid') {
      return { status: 'paid' };
    }
    if (current?.status === 'open') return { status: 'open', url: current.url };
    if (current?.status === 'complete' && mode === 'payment') return { status: 'pending' };
    if (!start) return { status: 'unpaid' };
    const idempotency = createHash('sha256').update(user.id + ':' + product + ':' + (row?.stripeId ?? 'first')).digest('hex');
    const session = await stripe('checkout/sessions', {
      ...fields, success_url: origin + '/', cancel_url: origin + '/', customer_email: user.email, client_reference_id: user.id,
    }, idempotency);
    if (typeof session.id !== 'string' || typeof session.url !== 'string') throw fail(502, 'Invalid checkout response.');
    run('INSERT INTO billing_sessions VALUES (?,?,?) ON CONFLICT(userId,product) DO UPDATE SET stripeId=excluded.stripeId', user.id, product, session.id);
    return { status: 'open', url: session.url };
  }

  async function manage(user, product) {
    const row = one('SELECT stripeId FROM billing_sessions WHERE userId=? AND product=?', user.id, product);
    if (!row) throw fail(404, 'No subscription was found.');
    const session = await stripe('checkout/sessions/' + encodeURIComponent(row.stripeId));
    if (typeof session.customer !== 'string') throw fail(409, 'No billing profile is available.');
    const portal = await stripe('billing_portal/sessions', { customer: session.customer, return_url: origin + '/' });
    if (typeof portal.url !== 'string') throw fail(502, 'Invalid billing portal response.');
    return { url: portal.url };
  }

  return { checkout, manage };
}
