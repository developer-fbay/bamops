/* Shared data for the home page (main.js) and the single case pages (case.js).
   Loaded as a plain script before either, so these top-level consts are visible to both. */

/* ---------- case files ---------- */
// No client names, URLs or screenshots in here, and nothing that gives the client's trade away.
// `client` says what kind of client it was, in a few vague words; never the name.
// `app` is a one-line description of what was built, shown under the case name.
// `tech` names only general technologies (languages, runtimes), never products such as Supabase
// or Vue, so the stack stays vague. It is the pill on the home page and on the case page.
// `flow` is the id of the workflow drawn on that case's page (see CASE_FLOWS below).
const CASES = [
  // TODO: real figures for the hours saved (front office and back office) when we have them.
  { slug: 'the-brain', name: 'The Brain', app: 'intelligent matching tool for intermediaries', client: 'high-value B2B intermediary', note: 'one button. every partner.', tech: ['javascript', 'ai'], sch: 'app',
    flow: 'application.submit',
    problem: 'Every deal had to reach a different partner, in a different format, by hand. The front office retyped it. The back office checked the retyping.',
    fix: 'An intelligent matching tool. It finds the right partners for each deal, packages it the way each one wants and sends it on.',
    result: 'Hours of front-office and back-office work saved every week. Nobody retypes a deal any more.',
    quip: 'It knows who wants a PDF. Nobody knows why.' },
  { slug: 'comparison-engine', name: 'Comparison Engine', app: 'instant shortlist engine across 30+ sources', client: 'high-volume lead-generation platform', note: '95% right, 100% certain.', tech: ['python', 'apis'], sch: 'form',
    flow: 'match.score',
    problem: 'Matching each enquiry to the right provider meant hours of phone calls and a lot of gut feel.',
    fix: 'An engine that cross-checks 30+ sources and returns a shortlist in seconds.',
    result: '95% right, 100% certain.',
    quip: 'The other 5% are character-building.' },
  { slug: 'partner-portal', name: 'Partner Portal', app: 'referrals and payouts all in one place', client: 'B2B referral network', note: 'CSV is an API.', tech: ['javascript', 'node.js'], sch: 'portal',
    flow: 'partner.payout',
    problem: 'Referrals arrived by email, WhatsApp and occasionally carrier pigeon. Nobody knew who was owed what.',
    fix: 'A portal where partners submit, track and get paid without chasing anyone.',
    result: 'Fewer "just following up" emails. Possibly zero.',
    quip: 'CSV is an API. Everyone insisted.' },
  { slug: 'gtm-engine', name: 'GTM Engine', app: 'end-to-end outbound engine, market to meeting', client: 'multi-brand B2B group', note: 'market to meeting, end to end.', tech: ['python', 'sql'], sch: 'grid',
    flow: 'gtm.outbound',
    problem: 'Sales were buying stale lead lists and emailing the void.',
    fix: 'One engine, end to end: the whole market segmented, enriched, verified and contacted, all in-house.',
    result: '5.6m companies. One laptop.',
    quip: 'The laptop is fine, thank you for asking.' },
  // TODO: placeholder copy until the real A/B testing project details arrive.
  { slug: 'ab-testing', name: 'A/B Testing', app: 'experiment platform that calls the winner', client: 'growth-stage online business', note: 'B won. B usually wins.', tech: ['typescript', 'analytics'], sch: 'ab',
    flow: 'experiment.run',
    problem: 'Decisions were made by whoever spoke loudest in the meeting.',
    fix: 'A testing setup that splits traffic, tracks what matters and calls a winner.',
    result: 'Opinions are now optional.',
    quip: 'Variant B. It\'s always variant B.' },
  { slug: 'room-booking', name: 'Room Booking', app: 'room booking, door access and invoicing in one flow', client: 'global coworking platform', note: 'the 3pm slot is gone.', tech: ['node.js', 'webhooks'], sch: 'cal',
    flow: 'booking.ops',
    problem: 'Meeting rooms double-booked, invoices forgotten, doors locked on the wrong people.',
    fix: 'Booking, confirmations, door access and invoicing in one flow.',
    result: 'Nobody fights over the 3pm slot any more. It\'s just gone.',
    quip: 'It was gone before you read this.' },
];
CASES.forEach((c) => { c.tag = c.tech.join(' · '); });

/* ---------- workflows ---------- */
const IC = {
  trigger: 'M13 3 5 14h5l-1 7 8-11h-5z',
  http: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c2.6 2.4 2.6 15.6 0 18M12 3c-2.6 2.4-2.6 15.6 0 18',
  ai: 'M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7zM18 15l.7 1.8L20.5 17.5l-1.8.7L18 20l-.7-1.8-1.8-.7 1.8-.7z',
  branch: 'M7 4v16M7 9h6l4-4M7 15h6l4 4',
  db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  code: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
  timer: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4',
  bell: 'M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 0 0 4 0',
};

const FLOWS = [
  { id: 'enquiry.intake', nodes: [
      { id: 'hook', c: 0, r: 0, k: 'trigger', nm: 'Enquiry', sb: 'webhook' },
      { id: 'enrich', c: 1, r: 0, k: 'http', nm: 'Enrich', sb: 'company data' },
      { id: 'classify', c: 2, r: 0, k: 'ai', nm: 'Classify', sb: 'model' },
      { id: 'gate', c: 3, r: 0, k: 'branch', nm: 'Qualified', sb: 'if' },
      { id: 'pipeline', c: 4, r: -.62, k: 'db', nm: 'Pipeline', sb: 'crm' },
      { id: 'nurture', c: 4, r: .62, k: 'mail', nm: 'Nurture', sb: 'sequence' },
    ], edges: [['hook', 'enrich'], ['enrich', 'classify'], ['classify', 'gate'], ['gate', 'pipeline', 'true'], ['gate', 'nurture', 'false']] },
  { id: 'match.score', nodes: [
      { id: 'input', c: 0, r: 0, k: 'trigger', nm: 'Input', sb: 'trigger' },
      { id: 'rules', c: 1, r: 0, k: 'code', nm: 'Rules', sb: 'filter' },
      { id: 'score', c: 2, r: 0, k: 'ai', nm: 'Score', sb: 'model' },
      { id: 'rank', c: 3, r: 0, k: 'branch', nm: 'Rank', sb: 'if' },
      { id: 'matched', c: 4, r: -.62, k: 'http', nm: 'Matched', sb: 'output' },
      { id: 'log', c: 4, r: .62, k: 'bell', nm: 'Log', sb: 'reason' },
    ], edges: [['input', 'rules'], ['rules', 'score'], ['score', 'rank'], ['rank', 'matched', 'true'], ['rank', 'log', 'false']] },
  { id: 'gtm.outbound', nodes: [
      { id: 'cron', c: 0, r: 0, k: 'timer', nm: 'Schedule', sb: 'cron' },
      { id: 'segment', c: 1, r: 0, k: 'db', nm: 'Segment', sb: '5.6m' },
      { id: 'enrich', c: 2, r: 0, k: 'http', nm: 'Waterfall', sb: 'enrich' },
      { id: 'verify', c: 3, r: 0, k: 'branch', nm: 'Verify', sb: 'email' },
      { id: 'send', c: 4, r: -.62, k: 'mail', nm: 'Send', sb: 'sequence' },
      { id: 'suppress', c: 4, r: .62, k: 'db', nm: 'Suppress', sb: 'list' },
    ], edges: [['cron', 'segment'], ['segment', 'enrich'], ['enrich', 'verify'], ['verify', 'send', 'true'], ['verify', 'suppress', 'false']] },
  { id: 'booking.ops', nodes: [
      { id: 'bk', c: 0, r: 0, k: 'trigger', nm: 'Booking', sb: 'webhook' },
      { id: 'avail', c: 1, r: 0, k: 'code', nm: 'Availability', sb: 'rooms' },
      { id: 'conf', c: 2, r: 0, k: 'mail', nm: 'Confirm', sb: 'ics' },
      { id: 'win', c: 3, r: 0, k: 'branch', nm: 'Window', sb: 'if' },
      { id: 'door', c: 4, r: -.62, k: 'http', nm: 'Access', sb: 'door api' },
      { id: 'inv', c: 4, r: .62, k: 'db', nm: 'Invoice', sb: 'ledger' },
    ], edges: [['bk', 'avail'], ['avail', 'conf'], ['conf', 'win'], ['win', 'door', 'true'], ['win', 'inv', 'false']] },
  { id: 'friday.deploy', nodes: [
      { id: 'commit', c: 0, r: 0, k: 'code', nm: 'Commit', sb: '--no-verify' },
      { id: 'tests', c: 1, r: 0, k: 'doc', nm: 'Skip tests', sb: 'flaky anyway' },
      { id: 'ship', c: 2, r: 0, k: 'http', nm: 'Deploy', sb: 'friday 16:58' },
      { id: 'pray', c: 3, r: 0, k: 'branch', nm: 'Pray', sb: 'if' },
      { id: 'pub', c: 4, r: -.62, k: 'timer', nm: 'Weekend', sb: 'clock out' },
      { id: 'undo', c: 4, r: .62, k: 'db', nm: 'Rollback', sb: 'git revert' },
    ], edges: [['commit', 'tests'], ['tests', 'ship'], ['ship', 'pray'], ['pray', 'pub', 'held'], ['pray', 'undo', 'oh no']] },
];

const QUIPS = {
  'friday.deploy': ['see you monday', 'nobody noticed', 'held, remarkably', 'the pub won'],
  _: ['nobody was paged', 'no standups were held', 'not a single ticket', 'no one had to be told', 'mildly pleased'],
};

// One workflow per case, drawn on that case's own page. Four reuse the flows above (one of
// them, enquiry.intake, belongs to no case); The Brain, Partner Portal and A/B Testing ones
// are new, and are not shown on the home page.
// TODO: placeholder steps for Partner Portal and A/B Testing until the real projects are described.
const CASE_FLOWS = [
  ...FLOWS.filter((f) => f.id !== 'friday.deploy'),
  { id: 'application.submit', nodes: [
      { id: 'submit', c: 0, r: 0, k: 'trigger', nm: 'Submit', sb: 'one button' },
      { id: 'match', c: 1, r: 0, k: 'ai', nm: 'Match', sb: 'per partner' },
      { id: 'pack', c: 2, r: 0, k: 'doc', nm: 'Package', sb: 'their format' },
      { id: 'route', c: 3, r: 0, k: 'branch', nm: 'Channel', sb: 'if' },
      { id: 'api', c: 4, r: -.62, k: 'http', nm: 'Partner API', sb: 'direct' },
      { id: 'send', c: 4, r: .62, k: 'mail', nm: 'Portal / email', sb: 'auto-filled' },
    ], edges: [['submit', 'match'], ['match', 'pack'], ['pack', 'route'], ['route', 'api', 'api'], ['route', 'send', 'no api']] },
  { id: 'partner.payout', nodes: [
      { id: 'ref', c: 0, r: 0, k: 'trigger', nm: 'Referral', sb: 'portal' },
      { id: 'dedupe', c: 1, r: 0, k: 'code', nm: 'Dedupe', sb: 'rules' },
      { id: 'status', c: 2, r: 0, k: 'http', nm: 'Check', sb: 'status' },
      { id: 'done', c: 3, r: 0, k: 'branch', nm: 'Complete', sb: 'if' },
      { id: 'pay', c: 4, r: -.62, k: 'db', nm: 'Payout', sb: 'ledger' },
      { id: 'chase', c: 4, r: .62, k: 'mail', nm: 'Nudge', sb: 'politely' },
    ], edges: [['ref', 'dedupe'], ['dedupe', 'status'], ['status', 'done'], ['done', 'pay', 'true'], ['done', 'chase', 'false']] },
  { id: 'experiment.run', nodes: [
      { id: 'visit', c: 0, r: 0, k: 'trigger', nm: 'Visit', sb: 'traffic' },
      { id: 'split', c: 1, r: 0, k: 'code', nm: 'Split', sb: 'variants' },
      { id: 'track', c: 2, r: 0, k: 'db', nm: 'Track', sb: 'events' },
      { id: 'win', c: 3, r: 0, k: 'branch', nm: 'Winner', sb: 'if' },
      { id: 'ship', c: 4, r: -.62, k: 'http', nm: 'Roll out', sb: 'variant b' },
      { id: 'wait', c: 4, r: .62, k: 'timer', nm: 'Wait', sb: 'more data' },
    ], edges: [['visit', 'split'], ['split', 'track'], ['track', 'win'], ['win', 'ship', 'true'], ['win', 'wait', 'false']] },
];
