/* Hourly 2026-12-29 02:12: client intake/scope/consent, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planIntake === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);

const full = { clientName: 'Client', authorizedBy: 'Client (owner)',
  need: 'Leak under sink', scopeIn: 'Replace trap\nTest for leaks',
  scopeOut: 'Cabinet repair', access: 'Side door, dog inside',
  hazards: 'None known after asking', photoConsent: 'yes',
  contactMethod: 'text', startWindow: 'Week of Dec 29',
  changeRule: 'No extra work without written OK and price first',
  paymentTerms: 'Per estimate, due on completion' };
const a = C.planIntake(plumber, full);
ok(a.ready === true && a.score === 100 && a.flags.length === 0, 'full ready ' + a.score);
ok(a.scopeIn.length === 2 && a.scopeOut.length === 1, 'scope split');
ok(a.text.includes('READY TO START: yes'), 'ready wording');
ok(a.text.includes('NOT a contract'), 'honesty contract');
ok(a.text.includes('Photo/video permission: YES'), 'photo yes');
ok(a.csv.startsWith('scope,item\nin,Replace trap'), 'csv in');
ok(a.csv.includes('out,Cabinet repair'), 'csv out');

// photo NO still ready, but flagged to honor it
const b = C.planIntake(plumber, Object.assign({}, full, { photoConsent: 'no' }));
ok(b.ready === true, 'photo no ready');
ok(b.flags.some(f => f.includes('permission is NO')), 'photo no flag');
ok(b.text.includes('do not take/share'), 'photo no wording');

// empty: not ready, every gap flagged, sanitized
const e = C.planIntake(plumber, {});
ok(e.ready === false && e.score === 0, 'empty not ready');
for (const s of ['client/project name is blank', 'nobody named as authorizing',
                 'need/problem is not described', 'nothing listed in scope',
                 'nothing listed out of scope', 'site access not noted',
                 'hazards not noted', 'photo/video permission not asked',
                 'preferred contact method not chosen', 'no start window',
                 'no change rule agreed', 'no payment terms noted'])
  ok(e.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(e.text.includes('AUTHORIZED BY: NOT NAMED'), 'authorizer gate wording');
ok(e.text.includes('nothing is sent, signed, or booked') ||
   e.text.includes('Nothing is sent, signed, or booked'), 'nothing sent wording');

// invalid enums fall back safely; partial score math
const c = C.planIntake(plumber, { clientName: 'X', authorizedBy: 'Y',
  need: 'Z', scopeIn: 'One thing', photoConsent: 'maybe', contactMethod: 'pigeon' });
ok(c.photoConsent === 'not-asked' && c.contactMethod === 'unknown', 'enum fallback');
ok(c.ready === false, 'not-asked blocks ready');
ok(c.score === Math.round(4 / 12 * 100), 'partial score ' + c.score);

// csv escaping
const f = C.planIntake(plumber, { scopeIn: 'Fix "main", line', scopeOut: 'Paint' });
ok(f.csv.includes('in,"Fix ""main"", line"'), 'csv escaping');

// wiring: job page, hub, accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['ikBtn', 'planIntake', 'Client intake'])
  ok(jobHtml.includes(s), 'job.html ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('client intake'), 'hub wording');
for (const p of ['accessible.txt', 'accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname, '..', 'jobs', p), 'utf8');
  ok(t.includes('Client intake, scope and consent checklist'), p + ' parity');
  ok(t.includes('not a contract'), p + ' honesty');
}

// every occupation can build one
let allOk = true;
for (const j of D.jobs) {
  try {
    const r = C.planIntake(C.expand(D, j), full);
    if (!r.ready || r.score !== 100) { allOk = false; break; }
  } catch (err) { allOk = false; break; }
}
ok(allOk, 'all ' + D.jobs.length + ' occupations');

console.log('intake: ' + pass + '/' + (pass + fail) + ' pass');
process.exit(fail ? 1 : 0);
