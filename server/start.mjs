import { randomBytes } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createEventHub } from './eventhub.mjs';

const port = Number(process.env.PORT ?? 8099);
const host = process.env.HOST ?? '127.0.0.1';
const origin = process.env.APP_ORIGIN ?? 'http://127.0.0.1:' + port;
const dataDir = process.env.EVENTHUB_DATA_DIR ?? '.expo/eventhub-server';
const localMail = process.env.EVENTHUB_LOCAL_MAIL === '1';
mkdirSync(dataDir, { recursive: true });
if (localMail && !['127.0.0.1','localhost','::1'].includes(host)) throw Error('Local email outbox requires a loopback listener.');
const keyFile = join(dataDir, 'signing-key');
try { writeFileSync(keyFile, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 }); }
catch (error) { if (error.code !== 'EEXIST') throw error; }
const otpSecret = process.env.EVENTHUB_SIGNING_KEY ?? readFileSync(keyFile, 'utf8');
const resendKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EVENTHUB_EMAIL_FROM;
let sendCode;
if (localMail) {
  sendCode = async (record) => appendFileSync(join(dataDir, 'local-outbox.jsonl'), JSON.stringify(record) + '\n', { mode: 0o600 });
} else if (resendKey && emailFrom) {
  sendCode = async ({ email, code }) => {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { Authorization: 'Bearer ' + resendKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: emailFrom, to: [email], subject: 'Your EventHub verification code', text: 'Enter ' + code + ' in EventHub. This code expires in 10 minutes.' }),
    });
    if (!response.ok) throw Error('Email delivery failed.');
  };
}
createEventHub({ filename: join(dataDir, 'eventhub.sqlite'), sendCode, staticDir: process.env.EVENTHUB_WEB_DIR ?? 'dist', origin, otpSecret, oauthEnv: process.env, billingEnv: process.env })
  .listen(port, host, () => console.log('EventHub API and web: ' + origin));
