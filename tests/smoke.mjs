// Smoke test: serve this folder, load the app with fake data at a few fixed
// clock times, visit every tab, and fail on any console error, uncaught
// exception, or NaN / undefined / Invalid Date showing on screen.
//
//   npm install && npx playwright install chromium   (once)
//   npm test
//
// The fixture (tests/fixtures/sample.json) is made-up data: a taper from
// Jul 12 2026 with a restart and two rebuilds, pen hits, check-ins, and pill
// doses for all four main pills plus Magnesium from Nov 15 to Dec 8 2026.
// Hit and dose times were written for America/Phoenix (UTC-7, no DST).
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE = fs.readFileSync(path.join(ROOT, 'tests/fixtures/sample.json'), 'utf8');

// Each run: a time zone, an instant (UTC), and the local time it stands for.
const RUNS = [
  { name: 'afternoon, light', tz: 'America/Phoenix', at: '2026-12-08T20:00:00Z', scheme: 'light' }, // Tue Dec 8, 1:00 PM
  { name: 'just before midnight, dark', tz: 'America/Phoenix', at: '2026-12-09T06:58:30Z', scheme: 'dark' }, // 11:58:30 PM
  { name: 'just after midnight (pill day turned, taper day not)', tz: 'America/Phoenix', at: '2026-12-09T07:01:00Z' }, // 12:01 AM
  { name: 'just before 4 AM', tz: 'America/Phoenix', at: '2026-12-09T10:59:00Z' }, // 3:59 AM
  { name: 'just after 4 AM', tz: 'America/Phoenix', at: '2026-12-09T11:01:00Z' }, // 4:01 AM
  { name: 'near the hour snap', tz: 'America/Phoenix', at: '2026-12-08T19:57:00Z' }, // 12:57 PM
  { name: 'first day of the month', tz: 'America/Phoenix', at: '2026-12-01T07:00:30Z' }, // Dec 1, 12:00:30 AM
  { name: 'new year, after the data ends', tz: 'America/Phoenix', at: '2027-01-01T07:00:30Z', scheme: 'dark' }, // Jan 1, 12:00:30 AM
  { name: 'DST fall-back night, New York', tz: 'America/New_York', at: '2026-11-01T05:30:00Z' }, // 1:30 AM EDT, the first one
  { name: 'DST spring-forward morning, New York', tz: 'America/New_York', at: '2027-03-14T08:30:00Z' }, // 4:30 AM EDT
];

/* Known bugs that make this test fail. Each entry: a regexp matched against a
   failure line, and why it is expected. An expected failure is printed but
   does not fail the run, so a known bug never hides a new one. Take an entry
   out when its bug is fixed. (None at the moment.) */
const KNOWN = [
  // { re: /something/, why: 'notes/bug-hunt-2026-12.md #N — short description' },
];

// Browser noise that is not the app's fault.
const NOISE = [
  /Service Worker registration blocked/, // the test blocks the service worker on purpose
  /Blocked call to navigator\.vibrate/, // Chromium refuses vibrate before a tap; iPhone has no vibrate
];

const BAD_TEXT = /\bNaN\b|\bundefined\b|Invalid Date|\bInfinity\b|\[object Object\]/;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/index.html`;

const browser = await chromium.launch();
const failures = [];

for (const run of RUNS) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-US',
    colorScheme: run.scheme || 'light', timezoneId: run.tz, serviceWorkers: 'block',
  });
  const page = await ctx.newPage();
  let where = 'load';
  const fail = msg => failures.push(`[${run.name}] ${where}: ${msg}`);
  page.on('console', m => { if (m.type() === 'error' && !NOISE.some(re => re.test(m.text()))) fail('console error: ' + m.text()); });
  page.on('pageerror', e => fail('uncaught exception: ' + e.message));
  page.on('dialog', d => { fail('unexpected dialog: ' + d.message().slice(0, 160)); d.dismiss(); });
  await page.clock.install({ time: new Date(run.at).getTime() });
  await page.addInitScript(fx => {
    if (sessionStorage.getItem('smoke-seeded')) return;
    localStorage.clear();
    localStorage.setItem('ttz2', fx);
    sessionStorage.setItem('smoke-seeded', '1');
  }, FIXTURE);
  await page.goto(URL_);
  await page.waitForTimeout(500);

  const check = async label => {
    where = label;
    const r = await page.evaluate(src => {
      const re = new RegExp(src), bad = [];
      const shown = el => { const s = getComputedStyle(el), b = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        const p = n.parentElement;
        if (p && !p.closest('script,style,template,textarea') && re.test(n.nodeValue) && shown(p)) bad.push(n.nodeValue.trim().slice(0, 120));
      }
      document.querySelectorAll('[aria-label]').forEach(e => { const v = e.getAttribute('aria-label'); if (re.test(v) && shown(e)) bad.push('aria-label: ' + v.slice(0, 120)); });
      return { bad, wide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0 };
    }, BAD_TEXT.source);
    r.bad.forEach(t => fail('bad text on screen: "' + t + '"'));
    if (r.wide && page.viewportSize().width < 500) fail(`page is ${r.wide}px wide on a ${page.viewportSize().width}px screen`);
  };
  const press = sel => page.evaluate(s => {
    const e = document.querySelector(s);
    if (!e || e.closest('[hidden]')) return false;
    e.click(); return true;
  }, sel).then(ok => page.waitForTimeout(250).then(() => ok));
  const openFolds = v => page.evaluate(v => document.querySelectorAll(`#${v} details`).forEach(d => { d.open = true; }), v);

  await check('Today');
  await openFolds('vToday'); await check('Today, folds open');

  await press('.tab[data-view="pills"]'); await check('Pills, Day');
  if (await press('#pillBoard [data-pact="view"][data-v="week"]')) {
    await check('Pills, Week');
    await press('#pillBoard [data-pact="wk"][data-d="1"]'); await check('Pills, the week before');
    await press('#pillBoard [data-pact="view"][data-v="day"]');
  }
  await openFolds('vPills'); await check('Pills, folds open');

  // the Valium plan, set up from nothing with made-up numbers
  await press('.tab[data-view="pcal"]'); await check('Pills plan, setup');
  await press('[data-pl="start"][data-pace="quick"]'); await check('Pills plan, setup left empty');
  if (await page.evaluate(() => !!JSON.parse(localStorage.getItem('ttz2')).pills.plan)) fail('an empty setup made a plan');
  const smoking = () => page.evaluate(() => { const d = JSON.parse(localStorage.getItem('ttz2')); delete d.pills; delete d._ts; return JSON.stringify(d); });
  const plan = () => page.evaluate(() => JSON.parse(localStorage.getItem('ttz2')).pills.plan);
  const before = await smoking();
  const tomorrow = await page.evaluate(() => { const d = new Date(), p = n => String(n).padStart(2, '0'); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; });
  const setup = async (mg, st) => { await page.fill('#ps-d', tomorrow); await page.fill('#ps-mg', mg); await page.fill('#ps-st', st); };
  const msg = () => page.evaluate(() => document.querySelector('#planMsg').textContent);
  // the last full day logged, as the setup card says it; null when there is none
  const base = await page.evaluate(() => { const m = /last full day logged came to ([\d.]+) mg/.exec(document.querySelector('#planHost').textContent); return m ? +m[1] : null; });
  // a first dose over that day asks once, and a changed field asks again
  await setup('100', '50'); await press('[data-pl="start"][data-pace="quick"]');
  if (base !== null) {
    if (await plan()) fail('a first dose over the last full day made a plan on one tap');
    if (await msg() !== `100 mg is more than the ${base} mg on your last full day logged. If that’s right, tap again.`) fail('the double check says: ' + await msg());
    await page.fill('#ps-st', '25'); if (await msg()) fail('changing a field left the double check up');
    await press('[data-pl="start"][data-pace="quick"]'); if (await plan()) fail('a changed field did not ask again');
    await check('Pills plan, double check');
    await press('[data-pl="start"][data-pace="quick"]');
  }
  const pr = await plan(), want = base !== null ? '100,75,50,25,0' : '100,50,0';
  if (!pr || pr.cuts.map(c => c.mg).join() !== want) fail('the plan after the double check is ' + JSON.stringify(pr));
  const said = await page.evaluate(() => document.querySelector('#planHost').textContent);
  if (base !== null && (!said.includes('Your plan starts tomorrow.') || !said.includes('Plan starts') || said.includes('Next cut'))) fail('a first dose that is not lower is called a cut');
  await press('#toastAct'); if (await plan()) fail('Undo did not take the new plan away');

  await setup('8', '2'); await check('Pills plan, setup filled in');
  await press('[data-pl="start"][data-pace="quick"]');
  if (base !== null && base < 8) { if (await plan()) fail('8 mg did not ask first'); await press('[data-pl="start"][data-pace="quick"]'); }
  await check('Pills plan');
  const p0 = await plan();
  if (!p0 || p0.cuts.map(c => c.mg).join() !== '8,6,4,2,0') fail('plan is ' + JSON.stringify(p0));
  await press('#ph-7'); await check('Pills plan, stayed a week');
  const p1 = await plan(), gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  if (p0 && !p1.cuts.every((c, i) => gap(p0.cuts[i].d, c.d) === 7)) fail('staying a week did not move every cut 7 days');
  await press('#toastAct');
  if (JSON.stringify(await plan()) !== JSON.stringify(p0)) fail('Undo did not put the plan back');
  await press('#pe-nm'); await press('.ppl-d.now'); await press('.ppl-day [data-f="rough"]'); await check('Pills plan, today open and rough');
  await press('#pm-n'); await check('Pills plan, next month');
  await press('#pp-steady'); await check('Pills plan, steadier');
  await press('.tab[data-view="pprog"]'); await check('Pills progress');
  await press('.tab[data-view="plearn"]'); await openFolds('vPlearn'); await check('Pills research');
  if (await smoking() !== before) fail('using the pills side changed the smoking record');
  if (await page.evaluate(() => document.body.dataset.side) !== 'pills') fail('not on the pills side');
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(300); await check('Pills, landscape');
  if (await page.evaluate(() => document.querySelector('#dash').getClientRects().length)) fail('the smoking cockpit shows on the pills side');
  await page.setViewportSize({ width: 390, height: 844 });
  await press('#sideSeg [data-s="smoke"]');
  if (await page.evaluate(() => document.body.dataset.view + document.body.dataset.side) !== 'todaysmoke') fail('the switch did not go to Smoking today');
  await press('.tab[data-view="learn"]'); await openFolds('vLearn'); await check('Smoking research');

  await press('.tab[data-view="journey"]'); await openFolds('vJourney'); await check('Journey');

  await press('.tab[data-view="plan"]');
  for (const pane of ['today', 'ladder', 'adjust', 'after']) {
    if (await press(`.pseg-b[data-pane="${pane}"]`)) { await openFolds('vPlan'); await check(`Plan, ${pane}`); }
  }

  await press('#moreBtn'); await openFolds('vMore'); await check('Backup');

  // let two minutes pass with the app open, so the 30s tick runs
  await press('.tab[data-view="today"]');
  await page.clock.runFor(120_000); await page.waitForTimeout(200); await check('Today, 2 minutes later');

  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(400); await check('landscape cockpit');
  await ctx.close();
}

await browser.close();
server.close();

const expected = [], unexpected = [];
for (const f of failures) {
  const k = KNOWN.find(k => k.re.test(f));
  (k ? expected : unexpected).push(k ? `${f}\n    expected: ${k.why}` : f);
}
if (expected.length) console.log(`Expected failures (known bugs), ${expected.length}:\n  ` + expected.join('\n  '));
if (unexpected.length) {
  console.log(`\nFAIL — ${unexpected.length} problem(s):\n  ` + unexpected.join('\n  '));
  process.exit(1);
}
console.log(`PASS — ${RUNS.length} clock times, every tab, no errors or broken text.`);
