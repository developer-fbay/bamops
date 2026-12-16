// Runs before every request on Cloudflare Pages. The site deploys straight from the repo root
// (no build step), so without this the team's notes (PROJECT_STATE.md, planning/, CONTACT-FORM.md)
// and repo files would be public. Anything matched here gets a plain 404; everything else
// carries on to the static files or the /api functions.

const PRIVATE = [
  /\.md$/i,                       // PROJECT_STATE.md, CONTACT-FORM.md, planning/*.md, any other notes
  /^\/planning(\/|$)/i,
  /^\/functions(\/|$)/i,
  /^\/\.(dev\.vars|env|git|gitignore|wrangler)/i,
  /^\/package(-lock)?\.json$/i,
];

export async function onRequest({ request, next }) {
  let path = new URL(request.url).pathname;
  try { path = decodeURIComponent(path); } catch {}
  if (PRIVATE.some((re) => re.test(path))) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });
  }
  return next();
}
