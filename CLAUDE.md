# Bamops site

@PROJECT_STATE.md

- Static site, no build step and no dependencies: `index.html`, `styles.css`, `main.js`, `case/*.html`, with shared case data in `data.js` and the shared contact form in `contact.js`.
- Cloudflare Pages deploys straight from the repo root. Pushes to `main` go to production; other branches get preview URLs.
- `functions/_middleware.js` returns 404 for `*.md`, `planning/`, `functions/`, `package.json` and dotfiles, so notes in the repo stay private. Keep new private files covered by it.
- Local dev: `npm run dev` serves the static site on :5173; `npm run dev:pages` runs the site and `/api/contact` with Wrangler on :8788, reading `.dev.vars` (git-ignored).
- Contact form checks live in `contact.js`, `functions/api/contact.js` and the n8n "Valid lead?" node. Keep them in step (see `CONTACT-FORM.md`).
- Log site changes in the Completed Work table of `PROJECT_STATE.md`, in plain English. There is no separate changelog.
