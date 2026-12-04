// Contact form -> n8n -> Slack. A Cloudflare Pages Function: Pages runs it at /api/contact,
// next to the static site. Ported from the Effer Ventures contact route.
//
//   GET  /api/contact  -> { ok, token }   a signed timestamp the form sends back (anti-spam)
//   POST /api/contact  -> { ok, message? } the message itself, as JSON
//
// Settings come from Cloudflare environment variables (encrypted), never the repo. Locally they
// go in .dev.vars (git-ignored, see .dev.vars.example):
//   CONTACT_WEBHOOK_URL          the n8n Webhook node's Production URL
//   CONTACT_WEBHOOK_AUTH_HEADER  header name for n8n Header Auth, e.g. X-Webhook-Secret
//   CONTACT_WEBHOOK_AUTH_VALUE   header value (the secret)
//   CONTACT_FORM_SECRET          optional: signs the form token (else the webhook secret does)
//   CONTACT_FALLBACK_SLACK_URL   optional: Slack incoming webhook used when n8n does not answer
//
// Order of checks on POST: same-site origin, size and type, honeypot, form token (signed, not
// too fast), fields, duplicate, per-IP rate limit, then delivery with retries and the Slack
// fallback. Spam signals (honeypot, too fast) get a fake "ok" so bots learn nothing.

const MAIL = 'contact@bamops.co.uk';
const TRY_AGAIN = `That didn't reach the team chat. Try again in a minute, or email ${MAIL}.`;
const REFRESH = `The form went stale. Refresh the page and send it again, or email ${MAIL}.`;
const SLOW_DOWN = `That's a few messages in a short time. Give it a few minutes, or email ${MAIL}.`;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LINK = /https?:\/\/|www\./gi;
const MAX_LINKS = 3;
const MAX_BODY = 20000; // bytes; the largest real message is about 6 KB

// Keep in step with SKILLS in contact.js. Anything else sent as a skill is dropped.
const SKILLS = {
  automation: 'Automation',
  ai: 'AI & agents',
  web: 'Web apps',
  internal: 'Internal tools',
  integrations: 'Integrations',
  data: 'Data & dashboards',
  ab: 'A/B testing',
  rescue: 'Rescue mission',
};

// ---- form token -------------------------------------------------------------------------------
// GET hands out "<timestamp>.<HMAC>". POST needs a token with a valid signature, under 24 hours
// old, and at least MIN_FILL_MS old: a script can't just POST the fields, it has to fetch a
// token and wait. The page waits out the rest itself, so a quick human is never caught.

const MIN_FILL_MS = 3000;
const TOKEN_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const enc = new TextEncoder();

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

const formSecret = (env) => env.CONTACT_FORM_SECRET || env.CONTACT_WEBHOOK_AUTH_VALUE || '';

async function makeToken(secret, now = Date.now()) {
  const ts = String(now);
  return `${ts}.${await hmac(secret, 'bamops-contact|' + ts)}`;
}

// 'ok', 'fast' (signed but sent too soon: a bot), or 'bad' (missing, forged or expired)
async function checkToken(secret, token, now = Date.now()) {
  const m = /^(\d{10,16})\.([\w-]{20,})$/.exec(token);
  if (!m) return 'bad';
  const expected = await hmac(secret, 'bamops-contact|' + m[1]);
  if (expected.length !== m[2].length) return 'bad';
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ m[2].charCodeAt(i);
  if (diff) return 'bad';
  const age = now - Number(m[1]);
  if (age < 0 || age > TOKEN_MAX_AGE_MS) return 'bad';
  return age < MIN_FILL_MS ? 'fast' : 'ok';
}

// ---- rate limit and duplicates ---------------------------------------------------------------
// Kept in memory, per Cloudflare isolate: stops one client hammering the form, but it's best
// effort (isolates restart and each data centre has its own). A Cloudflare rate-limiting rule
// on /api/contact is the hard limit.

const LIMIT = 3;                    // messages per IP...
const WINDOW_MS = 10 * 60 * 1000;   // ...per 10 minutes
const hits = new Map();
const seen = new Map();

function rateLimited(ip, now = Date.now()) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) { hits.set(ip, recent); return true; }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

// The same email and message again in the window (a double click, a resend): say ok, don't resend.
function isDuplicate(key, now = Date.now()) {
  if (seen.size > 5000) seen.clear();
  const at = seen.get(key);
  return !!at && now - at < WINDOW_MS;
}
const rememberSent = (key) => seen.set(key, Date.now());

// ---- helpers ------------------------------------------------------------------------------------

const reply = (status, ok, message) => new Response(JSON.stringify(message ? { ok, message } : { ok }), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

// Drop control characters (keeps tabs and line breaks), trim, cap the length.
function field(body, key, max) {
  const v = body[key];
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

// Slack treats <...> and & specially (<!channel> pings everyone), so escape visitor text.
const slackSafe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function postWithRetry(url, headers, payload) {
  const waits = [0, 600, 1800]; // three tries, 8s each, about 2.4s of waiting between them
  let last = 0;
  for (const wait of waits) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    try {
      const res = await fetch(url, {
        method: 'POST', headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return 'ok';
      last = res.status;
      // a 4xx (other than timeout or too-many-requests) won't get better by retrying
      if (last >= 400 && last < 500 && last !== 408 && last !== 429) break;
    } catch {
      last = 0; // network error or timeout: try again
    }
  }
  return last;
}

// ---- GET: form token ------------------------------------------------------------------------------

export async function onRequestGet({ env }) {
  const secret = formSecret(env);
  if (!secret) {
    console.error('contact: no CONTACT_FORM_SECRET or CONTACT_WEBHOOK_AUTH_VALUE set');
    return reply(500, false);
  }
  return new Response(JSON.stringify({ ok: true, token: await makeToken(secret) }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

// ---- POST: the message -------------------------------------------------------------------------------

export async function onRequestPost({ request, env }) {
  // Only accept posts from our own pages (browsers always send Origin on a cross-site POST).
  const origin = request.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch {}
    if (host !== new URL(request.url).host) {
      console.warn('contact: cross-site post refused');
      return reply(403, false, TRY_AGAIN);
    }
  }

  if (!(request.headers.get('content-type') || '').includes('application/json')) {
    return reply(415, false, TRY_AGAIN);
  }
  const raw = await request.text().catch(() => '');
  if (raw.length > MAX_BODY) return reply(413, false, 'That message is a bit long. Trim it down, or email it to ' + MAIL + '.');
  let body = null;
  try { body = JSON.parse(raw); } catch {}
  if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(400, false, TRY_AGAIN);

  // Honeypot: real visitors never see or fill this field, bots do. Pretend it worked.
  // Its name must not look like anything autofill knows ("company", "website", "address"...),
  // or a real visitor's autofill fills it and their message is silently dropped.
  if (field(body, 'bm_hp', 200)) {
    console.warn('contact: honeypot filled, message dropped');
    return reply(200, true);
  }

  const secret = formSecret(env);
  if (!secret) {
    console.error('contact: no CONTACT_FORM_SECRET or CONTACT_WEBHOOK_AUTH_VALUE set');
    return reply(500, false, TRY_AGAIN);
  }
  const token = await checkToken(secret, field(body, 'bm_t', 200));
  if (token === 'bad') {
    console.warn('contact: missing or invalid form token');
    return reply(400, false, REFRESH);
  }
  if (token === 'fast') {
    console.warn('contact: sent too soon after the form was opened, message dropped');
    return reply(200, true);
  }

  const name = field(body, 'name', 100);
  const email = field(body, 'email', 200);
  const message = field(body, 'message', 5000);
  const caseFile = field(body, 'case', 80);
  const skills = Array.isArray(body.skills)
    ? [...new Set(body.skills.filter((s) => typeof s === 'string' && Object.hasOwn(SKILLS, s)))].map((s) => SKILLS[s])
    : [];

  const problems = [];
  if (!name) problems.push('your name');
  if (!EMAIL.test(email)) problems.push('a valid email');
  if (!message) problems.push('a message');
  if (problems.length) {
    const list = problems.length > 1 ? problems.slice(0, -1).join(', ') + ' and ' + problems.at(-1) : problems[0];
    return reply(400, false, `Add ${list}, then send it again.`);
  }
  if (/https?:|www\.|[<>]/i.test(name)) {
    return reply(400, false, 'Just your name, please: no web addresses or < > in it.');
  }
  if ((message.match(LINK) || []).length > MAX_LINKS) {
    return reply(400, false, `${MAX_LINKS} links at most, please. Describe the rest.`);
  }
  if (caseFile && !/^[\w &/.'-]+$/.test(caseFile)) return reply(400, false, TRY_AGAIN);

  const dupKey = email.toLowerCase() + '|' + message;
  if (isDuplicate(dupKey)) return reply(200, true);

  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  if (rateLimited(ip)) {
    console.warn('contact: rate limit reached');
    return reply(429, false, SLOW_DOWN);
  }

  if (!env.CONTACT_WEBHOOK_URL || !env.CONTACT_WEBHOOK_AUTH_HEADER || !env.CONTACT_WEBHOOK_AUTH_VALUE) {
    console.error('contact: CONTACT_WEBHOOK_URL / _AUTH_HEADER / _AUTH_VALUE are not all set');
    return reply(500, false, TRY_AGAIN);
  }

  const lead = {
    name, email, message, skills, caseFile,
    source: 'bamops.co.uk',
    submittedAt: new Date().toISOString(),
  };
  const sent = await postWithRetry(env.CONTACT_WEBHOOK_URL, {
    'Content-Type': 'application/json',
    [env.CONTACT_WEBHOOK_AUTH_HEADER]: env.CONTACT_WEBHOOK_AUTH_VALUE,
  }, lead);
  if (sent === 'ok') {
    rememberSent(dupKey);
    return reply(200, true);
  }
  console.error('contact: n8n webhook failed after retries', sent || 'no response');

  // n8n did not take it: post the lead straight to Slack, if a fallback webhook is set up.
  if (env.CONTACT_FALLBACK_SLACK_URL) {
    const text = [
      ':warning: Bamops enquiry sent straight to Slack because n8n did not answer',
      `*${slackSafe(name)}* · ${slackSafe(email)}`,
      caseFile ? `Came from: ${slackSafe(caseFile)} case file` : '',
      skills.length ? `Skills: ${slackSafe(skills.join(', '))}` : '',
      '',
      slackSafe(message),
    ].filter((l, i) => l || i > 3).join('\n');
    const fb = await postWithRetry(env.CONTACT_FALLBACK_SLACK_URL, { 'Content-Type': 'application/json' }, { text });
    if (fb === 'ok') {
      rememberSent(dupKey);
      return reply(200, true);
    }
    console.error('contact: Slack fallback failed too', fb || 'no response');
  }
  return reply(502, false, TRY_AGAIN);
}
