# Project state: Bamops site

## Last updated
2026-12-17

## Currently working on
- Email for `bamops.co.uk`: no MX records yet, so `enquiries@` and `contact@` can't receive mail
- Contact form: confirm a live message reaches Slack, then add the rate-limit rule
- Local dev setup: `.dev.vars` created from the example, values still to be filled in

## Status of each part
| Part | Status |
|---|---|
| Homepage (hero, tech carousel, case files, contact chat) | Live, copy awaiting CEO sign-off |
| Case pages (`case/`, 6 projects) | Live. A/B Testing still placeholder copy; The Brain's hours saved have no figures yet |
| Contact form (`contact.js`, `functions/api/contact.js`) | Built and hardened. The live site issues form tokens, so a signing secret is set in Cloudflare. A full send to Slack is not confirmed |
| n8n workflow "Bamops - Contact Form" | Built and published. Webhook secret not confirmed |
| Privacy policy (`privacy-policy.html`, `legal.css`) | Live at `/privacy-policy`, signed off. Its contact address, `enquiries@bamops.co.uk`, can't receive mail yet |
| SEO (`robots.txt`, `sitemap.xml`, `404.html`, canonicals) | Live. Site added to Google Search Console. Google shows the new title and description; its favicon is still the old one |
| Private notes (`functions/_middleware.js`) | Done: `*.md`, `planning/`, `functions/`, dotfiles return 404 |
| Hosting (Cloudflare Pages project `bamops`) | Deploys `main` to bamops.co.uk (the main address) and bamops.pages.dev. `www.bamops.co.uk` redirects to bamops.co.uk |
| What we do / How we work sections | Not started |
| Local dev | `npm run dev` (static, :5173) and `npm run dev:pages` (with functions, :8788) both run |

## Completed Work
| Date | What | Part |
|---|---|---|
| 2026-12-17 | Favicons Google can use: `favicon.ico` plus 96px and 192px PNGs, listed first on every page. Google still showed the old BAM icon | SEO |
| 2026-12-16 | `UPDATES.md` merged into this file and deleted | Notes |
| 2026-12-16 | `www` redirects to bamops.co.uk; site added to Google Search Console | Hosting, SEO |
| 2026-12-16 | Privacy policy, based on the Effer Ventures one but UK only, under Bamops Limited (company number 14702542); linked from every footer and under the contact form | Privacy policy |
| 2026-12-16 | `robots.txt`, `sitemap.xml`, homepage canonical, and a "Page not found" page in place of the homepage for addresses that don't exist | SEO |
| 2026-12-16 | Meta description says what we do (title unchanged); footer reads "We plan, build, deploy and on to the next." with "© 2026" and the privacy link on the right | Homepage, case pages |
| 2026-12-14 | `match.score` automation: Result step renamed Matched; Room Booking subline shortened to fit one line | Homepage |
| 2026-12-11 | App sublines under case names, one-line hero label, general tech pills, a different mix per case, vaguer `match.score`, no em dashes | Homepage, case pages |
| 2026-12-09 | Alex's feedback: boutique product studio line, "the firm" removed, vaguer cases with "client:" lines, GTM Engine back as case 04, vaguer automation, case preview text matched to the write-ups | Homepage, case pages |
| 2026-12-09 | Local setup: `.dev.vars` created, Pages dev server checked, PROJECT_STATE.md and CLAUDE.md added | Dev setup |
| 2026-12-04 | Contact form sends to Slack through n8n instead of opening the visitor's mail app, with spam protection, a Slack fallback and a pre-filled email link if both fail | Contact form |
| 2026-12-04 | Middleware hides team notes and repo files on the live site | Hosting |
| 2026-12-04 | Case rows link to project pages, contact framed as Bamops team chat | Homepage |
| 2026-10-13 | New meta title, The Brain rewritten, footer slogan, spotlight effect | Homepage |
| 2026-10-08 | Case pages with shared data and shared contact form, lockable case card | Case pages |
| 2026-10-08 | New hero with blueprint drawing and tech carousel | Homepage |
| 2026-10-08 | Structured data, screen-reader text for the drawing, page no longer blank without JavaScript | SEO, accessibility |
| 2026-10-08 | Phone fixes: blueprint centred, each case write-up in its own window, tighter space above contact | Homepage |
| 2026-10-08 | Contact rebuilt as an AI chat window with name, email and skills | Contact form |
| 2026-10-08 | Logo assets, share metadata, three-grey palette, lime accent | Design |
| 2026-10-08 | Case-file cards with redaction, live project links and names removed, GTM swapped for A/B Testing, hamburger menu, hidden terminal | Homepage |
| 2026-10-08 | CSS and JS split out of `index.html`, planning docs and `npm run dev` added | Structure |
| 2026-10-06 | Original single-file site uploaded | Structure |

## TODO
- Email: set up Cloudflare Email Routing or Google Workspace so `enquiries@` and `contact@` receive mail, then send a test
- Contact form: send a live test message and check it reaches `#bamops-contact-form`. If it doesn't, check the Cloudflare secrets, the n8n webhook secret and that EV lead bot is in the channel
- Optional: Slack fallback webhook (`CONTACT_FALLBACK_SLACK_URL`)
- Cloudflare rate-limiting rule on `/api/contact`
- Fill in `.dev.vars` and test the form locally against the n8n Test URL
- Real copy for the A/B Testing case
- Real figures for The Brain's front-office and back-office hours saved
- GTM Engine copy: confirm what it does ("end to end", "market to meeting" and the client line are unconfirmed)
- Swap PHP / Laravel into the tech pills of any case built with them
- 1200×630 share image
- What we do and How we work sections, then the polish tasks in `planning/tasks.md`

## Blockers & Notes
- Waiting on the CEO: can FBX Capital and Funding Bay be named, which projects can be shown, and copy sign-off
- Local tests with the n8n Production URL post real messages into Slack
- Contact form setup and testing details are in `CONTACT-FORM.md`
- Copy rules: never show client names or live project links, only a general "client:" line. No "the firm", lenders, brokers or funders. No em dashes
- Tech pills: two general technologies per case, a different pair each time, never products such as Supabase or Vue. Automation steps don't name data sources or projects
- Design rules: one accent colour (`--acc` in `styles.css`, every tint comes from it) and three greys. The label above the headline always stays on one line
- The terminal is hidden on purpose: open the browser console and type `terminal()`
- New case pages need a line in `sitemap.xml`
- Keep the Google verification TXT record in Cloudflare
