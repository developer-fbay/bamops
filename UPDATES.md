# Bamops site: updates

Everything that has changed on the site so far, oldest first. Work lives on the `Jesse` branch.

---

## 6 Oct 2026

### Starting point
- Original single-file site uploaded (`index.html` with inline CSS and JS), written as the internal team page.

---

## 8 Oct 2026

### Planning
- Added `planning/` with `brief.md`, `design.md`, `content.md` and `tasks.md`: the pitch, the Codex-style design rules, the cheeky copy, and a task list for the rebuild.

### Structure
- Split the inline CSS and JS out into `styles.css` and `main.js`. No build step, no framework.
- Added `package.json` with `npm run dev` (serves the site locally on port 5173, or the next free port).

### Look and feel
- Switched to a Codex-like palette: black background, grey panels, thin grey lines.
- Added a single accent colour, first mint green, then lime `#c6f135`. Every accent tint (highlights, the redacted preview images, the terminal cursor) is worked out from that one value, so changing it in one place changes it everywhere.
- Cut text down to exactly three greys: white for headings and key text, light grey for anything people need to read, dark grey for labels, numbers and hints. Five stray near-whites were folded into the main white.
- Brightened the tech stack line and the line under each case name so they're easier to read.

### Case files (the projects)
- Removed all live project links and website names. Projects are teased by sector and case number only.
- Each project got a short "case file" write-up: Problem, Fix, Result, plus a one-line joke.
- Client names are blacked out with redaction bars. The real names are never in the page source.
- Preview images are blurred, stamped "REDACTED" wireframes rather than screenshots.
- Kept the original list-on-the-left layout, with the write-up card sitting on the right and following whichever project you hover or click. On phones the write-up shows under each project instead.
- Removed the GTM project and added an **A/B Testing** project (placeholder copy, real details to come).
- The case cards have Mac-style red, yellow and green window dots.

### Navigation
- Added a hamburger button (top right) that slides out a side menu listing the 5 projects, on desktop and mobile. Picking one scrolls to it. Esc or clicking outside closes it.
- The terminal is now hidden: there's no button on the page any more. Open the browser console and type `terminal()` to get in. A hint is left in the page source and in the console for the curious.

### Logo
- Added the logo files in `assets/`: favicon, Apple touch icon, and the mark for dark backgrounds.
- The logo appears in the browser tab, top-left of the page (in a small pill linking back to the top), in the footer, in the terminal, and as the avatar in the contact chat.
- Logo files were swapped for corrected versions.
- Made the logos bigger: the top-left mark is now 23×29, and its pill and the hamburger button are both 42px tall so they line up.
- Added share-preview tags so links show a title, description and logo in WhatsApp, Slack, LinkedIn and X. These assume the domain is `bamops.co.uk`.

### Contact
- Rebuilt the contact section as a fake AI chat window:
  - A Bamops "assistant" asks what needs building, fixing or automating.
  - The message box works like an AI prompt box: it grows as you type, Enter sends and Shift+Enter starts a new line, with a "reply to" email line underneath.
  - **Skills** button: pick what you need from us (Automation, AI & agents, Web apps, Internal tools, Integrations, Data & dashboards, A/B testing, Rescue mission). Picks show as chips in the box.
  - **+ upload** button: doesn't upload anything, just says "This is not a real AI screen. Chill."
  - Cheeky checks for an empty message or missing email.
  - Sending shows your message as a chat bubble, then opens your mail app with the message, skills and email filled in, addressed to `contact@bamops.co.uk`.
  - Fine print: "Bamops can make mistakes. Never the same one twice."
- Adjusted the space above the contact section, and tightened it on phones (it was about 250px, now about 116px).

### Hero and tech stack
- New hero layout: the headline and copy on the left, with two buttons, **Start a conversation** (to contact) and **Case files**.
- Added a blueprint-style drawing of the logo on the right, labelled "stem · load-bearing", "bowl · holds", "the code that powers it" and "Fig. 01 · so far, it has held." (now with a dot instead of a dash)
- The tech stack is now a scrolling logo carousel with an icon for each tool (icons in `assets/tech/`, duct tape included). The list is duplicated so it loops without a gap. Screen readers only hear it once, and the terminal still lists the stack correctly.

### Mobile fixes
- The blueprint drawing is now centred. Its contents sat off to the right of the drawing's frame, which pushed it right on phones and cut off the edge of the lime square.
- On phones, each case write-up now sits in its own small window, like the desktop card: red, yellow and green dots, the case number, a lime "solved" marker, and the Result picked out with a lime label and side bar.

### Contact form: name and email
- The "reply to" line is now two fields at the top of the box, above the message: **name** ("who's asking?") and **email** ("company email preferred"). Side by side on wider screens, stacked on phones.
- Name is required, with its own nudge: "A name, please. "Hey you" feels cold."
- The email that opens includes the name and email at the top, and the subject reads "New enquiry from [name] via the Bamops site".

### Contact form on every case page
- The chat contact form now sits at the bottom of each case page, replacing the old "Got an awkward one?" button.
- The "Start a conversation" button mid-page scrolls down to that form instead of jumping back to the homepage.
- On a case page the assistant opens with "Liked [case name]?", and the email that opens says which case it came from.
- The form lives in one shared file (`contact.js`), so the homepage and all five case pages use the same form. Change it once, it changes everywhere.

### Case files: lock a card
- Hovering a case in the homepage list still previews it in the side card.
- Clicking a case locks the card to it: hovering other cases no longer changes it. The card gets a lime border and a "pinned" label.
- Clicking anywhere that isn't a case (or clicking the locked case again) unlocks it, and hover previews come back.

### Search and accessibility
- The blueprint drawing has a proper title and description, so screen readers announce it and hovering shows a tooltip.
- Added structured data telling Google the organisation's name, website, email and logo (the 512px PNG), so search results can show the right logo. Assumes `bamops.co.uk`.
- The page no longer stays blank without JavaScript. Sections only start hidden (for the fade-in) when script is running to reveal them.

---

## 4 Dec 2026

### Contact form sends to Slack
- The chat form no longer opens the visitor's mail app. Messages go to `/api/contact`, a small Cloudflare Pages Function (`functions/api/contact.js`). It passes them to n8n, which posts them in the Bamops Slack channel. It's the same setup as the Effer Ventures form.
- Spam protection: a hidden honeypot field, a signed form token that has to be at least 3 seconds old, a same-site check, stricter field checks (no links in names, at most 3 links in a message, only the 8 known skills), a per-visitor limit of 3 messages in 10 minutes, and duplicate sends ignored. Bots that trip the honeypot or the timer are told it worked.
- If n8n doesn't answer after 3 tries, the message goes straight to Slack through an incoming webhook, marked as a fallback.
- If it still doesn't send, the bot says so, puts the message and skills back in the box, and turns `contact@bamops.co.uk` into a link to the same message as a pre-filled email.
- The send button is disabled while a message is on its way, and the fields have length limits.
- The n8n workflow "Bamops - Contact Form" is built: it checks the message again, escapes it so it can't ping `@channel`, and posts it to Slack.
- Setup, settings and testing are in `CONTACT-FORM.md`. `npm run dev:pages` runs the form locally.

### Team notes no longer public
- The site deploys straight from the repo, so `UPDATES.md`, `planning/` and other repo files could be opened on the live site. A small Cloudflare function (`functions/_middleware.js`) now returns "Not found" for them. The pages, case files and images are unchanged.

---

## 9 Dec 2026

### Alex's feedback: boutique product studio
- No more "the firm" anywhere. The line under the headline now opens with "We are a boutique product studio." The footer and share text say "We build what businesses run on. So far, it has held."
- The small label above the headline is now "Technology · Automation · AI · Product". It always stays on one line: on narrow screens it gets a little smaller instead of wrapping.
- Case files are vaguer. Nothing mentions lenders, brokers or funders any more. The Brain is now described as an intelligent matching tool that saves front-office and back-office hours. Real figures for those hours still to come.
- Each case now shows "client:" and what kind of client it was, in place of the sector:
  - The Brain: high-value B2B intermediary
  - Comparison Engine: high-volume lead-generation platform
  - Partner Portal: B2B referral network
  - GTM Engine: multi-brand B2B group
  - A/B Testing: growth-stage online business
  - Room Booking: global coworking platform
- Under each case name, in the list and the menu, a one-line description of what was built (for example "referrals and payouts all in one place"). The client description sits on the case card and the case page.
- The client's name is still never shown. The black bar on the case pages has gone; the "Client" box shows the description instead.
- **GTM Engine is back** as case 04, with its own page (`/case/gtm-engine`) and workflow: "5.6m companies. One laptop." There are now six case files.
- The tech pills on the case files (home page and case pages) name general technologies only, never products like Supabase or Vue, and each case has its own pair (for example "javascript · ai", "python · apis", "node.js · webhooks"). On a case page the "Main tech" box is now "Tech" and shows both.
- Automation is vaguer too: `lender.match` is now `match.score`, with plain steps (Input, Rules, Score, Rank, then Matched or Log) and no lender pack. No step names a data source or a project. The GTM workflow is back on the home page, which makes "four of them real" true again.
- The link preview text for The Brain was out of date; every case page's preview text now matches its write-up.
- No em dashes left anywhere on the site. Case page titles read "The Brain | BAMOPS case file", the drawing's caption is "FIG. 01 · SO FAR, IT HAS HELD.", the chat window's title bar says "bamops · team chat", and the hidden terminal and console lines use a dot, colon or full stop instead.

---

## 14 Dec 2026

- In the Automation section, the last step of the `match.score` workflow is now called "Matched" instead of "Result".
- Room Booking's line under its name is shorter so it fits on one line: "bookings, access and invoicing in one flow".

---

## 16 Dec 2026

- The description Google and link previews show for the home page now says what we do: "Bamops is a boutique product studio. We build custom software, AI tools and automation that businesses run on. So far, it has held." The page title is unchanged.
- The footer on every page now reads "We plan, build, deploy and on to the next." "London · Cape Town" stays next to it.
- Set up for Google: the site now has its own `robots.txt` and a `sitemap.xml` listing the home page and the six case pages. The home page tells Google that `bamops.co.uk` is its main address.
- Addresses that don't exist now show a "Page not found" page instead of the home page, so old links can drop off Google.
- New privacy policy page (`/privacy-policy`), linked from every footer and under the contact form. The footer link sits on the right, after "© 2026". It is based on the Effer Ventures policy, UK only, under Bamops Limited (company number 14702542). The wording still needs sign-off.

---

## Still to do
- Real details for the A/B Testing project.
- Questions for the CEO:
  - Can FBX Capital and Funding Bay be named? (Footer links are still there.)
  - Which projects are OK to show?
  - Is the copy signed off?
- Contact form: the Slack channel `#bamops-contact-form` is set up in the Legends EOR Slack, next to the Effer Ventures one. The n8n workflow is published and needs the webhook secret. Still to do: add EV lead bot to the channel, set the Cloudflare variables and the rate-limiting rule, and optionally add the Slack fallback webhook (steps in `CONTACT-FORM.md`).
- Getting on Google: add `bamops.co.uk` to Google Search Console, submit `https://bamops.co.uk/sitemap.xml` and ask for the home page to be indexed. `www.bamops.co.uk` also needs adding in Cloudflare; it does not load. Add new case pages to `sitemap.xml`.
- Email: `bamops.co.uk` has no mail (MX) records, so `enquiries@bamops.co.uk` and `contact@bamops.co.uk` can't receive email yet.
- A proper 1200×630 share image for link previews.
- Remaining planned sections: What we do, How we work, plus the polish and launch tasks in `planning/tasks.md`.
