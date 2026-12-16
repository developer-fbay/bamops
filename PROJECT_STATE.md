# Project state: Bamops site

## Last updated
2026-12-16

## Currently working on
- Local dev setup: `.dev.vars` created from the example, values still to be filled in
- Getting the contact form live: Cloudflare variables, EV lead bot in the Slack channel, rate-limit rule

## Status of each part
| Part | Status |
|---|---|
| Homepage (hero, tech carousel, case files, contact chat) | Built, copy awaiting CEO sign-off |
| Case pages (`case/`, 6 projects) | Built. A/B Testing still placeholder copy; The Brain's hours saved have no figures yet |
| Contact form (`contact.js`, `functions/api/contact.js`) | Built and hardened. Not live until the Cloudflare variables are set |
| n8n workflow "Bamops - Contact Form" | Built and published, needs the webhook secret |
| Private notes (`functions/_middleware.js`) | Done: `*.md`, `planning/`, `functions/`, dotfiles return 404 |
| Hosting (Cloudflare Pages project `bamops`) | Deploys `main` to bamops.co.uk and bamops.pages.dev. `www.bamops.co.uk` returns 522 |
| What we do / How we work sections | Not started |
| Privacy policy (`privacy-policy.html`, `legal.css`) | Live at `/privacy-policy`. Still needs sign-off and a working `enquiries@bamops.co.uk` |
| Local dev | `npm run dev` (static, :5173) and `npm run dev:pages` (with functions, :8788) both run |

## Completed Work
| Date | What | Part |
|---|---|---|
| 2026-12-16 | Homepage meta description says what we do; new footer line; `robots.txt`, `sitemap.xml`, `404.html`, homepage canonical and privacy policy added; pushed live | Homepage, case pages, SEO |
| 2026-12-14 | match.score automation: Result step renamed Matched; Room Booking subline shortened; pushed live | Homepage |
| 2026-12-11 | App sublines under case names, one-line hero label, general tech pills, a different mix per case, vaguer `match.score`, no em dashes; pushed live | Homepage, case pages |
| 2026-12-09 | Alex's feedback: boutique product studio line, "the firm" removed, vaguer cases with "client:" lines, GTM Engine back as case 04, vaguer automation; pushed live | Homepage, case pages |
| 2026-12-09 | Local setup: `.dev.vars` created, Pages dev server checked, PROJECT_STATE.md and CLAUDE.md added | Dev setup |
| 2026-12-04 | Contact form sends to Slack through n8n, with spam protection and Slack fallback | Contact form |
| 2026-12-04 | Middleware hides team notes and repo files on the live site | Hosting |
| 2026-12-04 | Case rows link to project pages, contact framed as Bamops team chat | Homepage |
| 2026-10-13 | New meta title, The Brain rewritten, footer slogan, spotlight effect | Homepage |
| 2026-10-08 | Case pages with shared data and shared contact form, lockable case card | Case pages |
| 2026-10-08 | New hero with blueprint drawing and tech carousel, SEO and no-JS fixes | Homepage |
| 2026-10-08 | Contact rebuilt as an AI chat window with name, email and skills | Contact form |
| 2026-10-08 | Logo assets, share metadata, three-grey palette, lime accent | Design |
| 2026-10-08 | Case-file cards with redaction, hamburger menu, hidden terminal | Homepage |
| 2026-10-08 | CSS and JS split out of `index.html`, planning docs added | Structure |
| 2026-10-06 | Original single-file site uploaded | Structure |

## TODO
- Fill in `.dev.vars` and test the form locally against the n8n Test URL
- Set the Cloudflare Pages secrets (Production, and Preview if wanted), then redeploy
- Add EV lead bot to `#bamops-contact-form`; optionally add the Slack fallback webhook
- Cloudflare rate-limiting rule on `/api/contact` (the custom domain is now on Cloudflare)
- Real copy for the A/B Testing case
- Real figures for The Brain's front-office and back-office hours saved
- GTM Engine copy: confirm what it does ("end to end", "market to meeting" and the client line are unconfirmed)
- Swap PHP / Laravel into the tech pills of any case built with them
- Email: `bamops.co.uk` has no MX records, so `enquiries@` and `contact@` can't receive mail. Set up Cloudflare Email Routing or Google Workspace
- SEO: fix `www` in Cloudflare (proxy the `www` record, then add a redirect rule); add the site to Google Search Console, submit the sitemap and request indexing. New case pages need a line in `sitemap.xml`
- 1200×630 share image
- What we do and How we work sections, then the polish tasks in `planning/tasks.md`

## Blockers & Notes
- Waiting on the CEO: can FBX Capital and Funding Bay be named, which projects can be shown, copy sign-off, and the privacy policy (group data sharing, South Africa access, how long enquiries are kept)
- Local tests with the n8n Production URL post real messages into Slack
- `UPDATES.md` is the plain-English changelog for the team; setup details are in `CONTACT-FORM.md`
