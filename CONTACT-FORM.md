# Contact form: how it works and how to set it up

The chat-style contact form (`contact.js`, on the homepage and every case page) sends messages
into a Bamops Slack channel through n8n. It's a port of the Effer Ventures contact form.

```
Visitor clicks into the form
  -> contact.js: GET /api/contact            (a signed timestamp, the "form token")
Visitor sends
  -> contact.js: waits until the token is 3.3s old if needed, then
     POST /api/contact  { name, email, message, skills[], case, bm_hp, bm_t }   (gives up after 35s)
       -> functions/api/contact.js  (Cloudflare Pages Function)
            Origin from another site?        -> 403
            not JSON / over 20 KB?           -> 415 / 413
            honeypot (bm_hp) filled?         -> 200 ok, sends nothing
            token missing, forged, expired?  -> 400 "refresh the page"
            token under 3s old?              -> 200 ok, sends nothing
            fields invalid?                  -> 400 "Add your name, a valid email and a message…"
            same email + message in 10 min?  -> 200 ok, not resent
            4th message from this IP in 10 min? -> 429 "give it a few minutes"
            POST to n8n with X-Webhook-Secret, up to 3 tries (8s each, 0.6s then 1.8s apart)
               n8n answers 2xx               -> 200 ok
               all tries failed              -> Slack fallback webhook, if set -> 200 ok
               otherwise                     -> 502 "didn't reach the team chat"
  -> ok:   the bot replies "Dropped into the Bamops team chat…"
  -> fail: the bot shows the reason; the message and skills go back in the box,
           and contact@bamops.co.uk becomes a link to the same message as a pre-filled email
```

Spam signals (honeypot, too fast) get a fake "ok", so bots learn nothing.

## Files

| File | What it does |
|---|---|
| `contact.js` | The form. Fetches the token on first focus, sends JSON, shows the reply |
| `functions/api/contact.js` | The server side: every check above, delivery to n8n, Slack fallback |
| `functions/_middleware.js` | Returns 404 for the team's notes and repo files (`*.md`, `planning/`, `functions/`, `package.json`, dotfiles), which would otherwise be public because the site deploys from the repo root |
| `.dev.vars.example` | The settings, to copy to `.dev.vars` for local testing |
| `styles.css` | `.hp` (honeypot, off screen), `.ai-msg a` (the email link), `.ai-send:disabled` |

## Checks

Server and n8n both enforce these. Keep `functions/api/contact.js`, the n8n **Valid lead?**
node and the `maxlength`s in `contact.js` in step:

- name: required, up to 100 characters, no web address and no `<` `>`
- email: `name@domain.tld`, up to 200
- message: required, up to 5000, at most 3 links
- skills: only the 8 known ones (`SKILLS` in both `contact.js` and the function); unknown ones are dropped
- case: the case name, letters, digits and `& / . ' -` only, up to 80

Control characters are stripped and every field is trimmed.

The duplicate check and the rate limit live in memory, per Cloudflare isolate, so they're best
effort: they stop one client hammering the form, but each data centre and each restart starts
afresh. The hard limit is a Cloudflare rate-limiting rule (see setup).

## Payload sent to n8n

```json
{
  "name": "…", "email": "…", "message": "…",
  "skills": ["Automation", "AI & agents"],
  "caseFile": "The Brain",
  "source": "bamops.co.uk",
  "submittedAt": "2026-12-04T10:25:16.389Z"
}
```

`caseFile` is empty on the homepage. `skills` holds names, not ids.

## n8n side

Workflow **Bamops - Contact Form** on effer-ventures-central.app.n8n.cloud:
Webhook -> **Valid lead?** -> **Edit Fields** -> **Send a message** (Slack) -> **Respond OK**.
The false branch of Valid lead? goes to **Respond invalid** (400).

- **Webhook**: POST, **Header Auth**, replies through the Respond nodes. Without the right
  header n8n answers 403, so only this site's function can post to it.
- **Respond OK** runs only after Slack accepts the message. If Slack fails, n8n answers 500, so
  the site retries and then uses the Slack fallback. The error workflow **Error Catch** fires too.
- **Edit Fields** escapes `& < >` in every field, so visitor text can't ping `@channel` or add
  Slack links. Link previews are off on the Slack message.
- Use the Webhook's **Production URL**. The Test URL only works while the editor is listening.
- To test the checks without posting to Slack, run it in the editor with pinned data on the Slack node.

## Setup

### 1. Slack

The channel is `#bamops-contact-form` (ID `C0CPHESEPU2`) in the **Legends EOR** workspace,
the same workspace as `#effer-ventures-contact-form`.

- **Normal route (n8n)**: uses the same bot as the Effer Ventures form, through the n8n
  credential **"Legend EOR bot"**. In Slack it shows as the **EV lead bot** app (renamed from
  "Effer Ventures Website" on 4 Dec 2026). Add it to the channel: channel name ->
  **Integrations** -> **Add apps**, or `/invite @EV lead bot`.
- **Fallback (Slack incoming webhook)**: at api.slack.com/apps, either add an incoming webhook
  for `#bamops-contact-form` to an existing Legends EOR app (**Incoming Webhooks** -> **Add New
  Webhook**), or create a `Bamops Website` app with one, so fallback posts say Bamops. Copy the
  `https://hooks.slack.com/services/…` URL into Cloudflare as `CONTACT_FALLBACK_SLACK_URL`.

  Without it the form still works. If n8n is down the visitor gets the "didn't reach the team
  chat" reply with the email link, after 3 tries. Fallback messages are marked
  ":warning: … n8n did not answer".

### 2. n8n

1. Make a long random secret:
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
2. Create a **Header Auth** credential called `Bamops-Webhook-Secret`: name `X-Webhook-Secret`,
   value = the secret. Select it on the Webhook node. Don't reuse the Effer Ventures one.
3. **Send a message** uses the "Legend EOR bot" credential and posts to `#bamops-contact-form`.
   Both are already set.
4. Publish the workflow.

### 3. Cloudflare Pages

- The Pages project is **bamops** on the Marketing@fundingbay.co.uk account, connected to
  `developer-fbay/bamops`. It has no build command and builds from the repo root, so Pages picks
  up `functions/` by itself. Pushes to `main` deploy to production at https://bamops.pages.dev.
  Other branches get preview URLs (e.g. `Jesse` -> https://jesse.bamops.pages.dev).
- **Settings -> Variables and secrets**, as **Secret** (encrypted) values. Set them for **Production**,
  and for **Preview** too if the form should work on branch previews (switch with the dropdown
  at the top right). New values only apply to deployments made after you save them, so redeploy
  or push afterwards.

  | Variable | Value |
  |---|---|
  | `CONTACT_WEBHOOK_URL` | the n8n Webhook's Production URL |
  | `CONTACT_WEBHOOK_AUTH_HEADER` | `X-Webhook-Secret` |
  | `CONTACT_WEBHOOK_AUTH_VALUE` | the secret from step 1 |
  | `CONTACT_FORM_SECRET` | optional: another long random string, signs the form token |
  | `CONTACT_FALLBACK_SLACK_URL` | optional: the Slack incoming webhook from step 2 |

- Once the custom domain is on Cloudflare: **Security -> WAF -> Rate limiting rules**. Add a rule
  for URI path equals `/api/contact` and method POST, at about 5 requests per 10 minutes per IP,
  with action Block.

## Testing locally

- `npm run dev` serves the static site only. There's no `/api/contact`, so sending shows the failed
  reply with the email link. That's useful for checking the failure path.
- `npm run dev:pages` runs the site and the function with Wrangler on http://localhost:8788.
  It reads `.dev.vars`. Point `CONTACT_WEBHOOK_URL` at a fake local server, or at the n8n
  **Test URL** while the editor is listening. Pointing it at the Production URL posts real
  messages into Slack.
- Without a `.dev.vars` file you can pass settings inline:
  `npx wrangler pages dev . --binding CONTACT_WEBHOOK_URL=http://127.0.0.1:8799/webhook --binding …`
