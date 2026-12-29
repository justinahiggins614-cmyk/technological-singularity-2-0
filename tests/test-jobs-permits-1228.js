/* Hourly 2026-12-28 22:12: permit/inspection/sign-off planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planPermits === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const base = { task: 'Replace water heater', place: 'Charlotte, NC',
  startDate: '2027-01-10', today: '2026-12-28' };

const a = C.planPermits(plumber, Object.assign({}, base, { lines:
  'Plumbing permit | permit | applied | 85.00 | 2027-01-05 | City building department\n' +
  'Final inspection | inspection | to-check | 0 |  | City inspector\n' +
  'HOA approval | approval | not-needed | 0 |  | No HOA per deed checked\n' +
  'License check | license | approved | 0 |  | State board' }));
ok(a.cleared === 1 && a.pending === 1 && a.blocked === 1 && a.notNeeded === 1, 'states');
ok(a.readinessPct === 33 && a.canStart === false, 'gate');
ok(a.fees === 85, 'fees ' + a.fees);
ok(a.items[0].name === 'Final inspection', 'blocked sorted first');
ok(a.flags.some(f => f.includes('DO NOT START') && f.includes('Final inspection')), 'do-not-start flag');
ok(a.flags.some(f => f.includes('due soon')), 'due-soon flag (8d)');
ok(!a.flags.some(f => f.includes('overdue')), 'no false overdue');

// cleared + not-needed with source = can start
const b = C.planPermits(plumber, Object.assign({}, base, { lines:
  'Permit | permit | approved | 50 | 2026-12-20 | City\n' +
  'Final | inspection | passed | 0 | 2026-12-21 | City\n' +
  'HOA | approval | not-needed | 0 |  | Deed checked' }));
ok(b.canStart === true && b.readinessPct === 100 && b.fees === 50, 'clear to start');
ok(b.text.includes('no blocked or pending'), 'clear wording');

// failed/expired/overdue/after-start, unknown kind/status, bad date, duplicate
const c = C.planPermits(plumber, Object.assign({}, base, { lines:
  'Rough-in | inspection | failed | 40 | 2026-12-01 | City\n' +
  'Old permit | permit | expired | 25 | 2027-02-01 | City\n' +
  'Thing | gadget | teleport | 10 | 2027-13-40 | X\n' +
  'rough-in | inspection | scheduled | 0 |  | City' }));
ok(c.blocked === 3 && c.pending === 1 && c.canStart === false, 'blocked states');
for (const s of ['overdue', 'after the planned start', 'kind "gadget" not known',
                 'status "teleport" not known', 'not a real YYYY-MM-DD date',
                 'duplicate line', 're-inspect', 'renew it', 'no due/expected date'])
  ok(c.flags.some(f => f.includes(s)), 'flag: ' + s);

// not-needed without source + fee on not-needed + all not-needed
const d = C.planPermits(plumber, Object.assign({}, base, { lines:
  'Permit | permit | not-needed | 99 |  | ' }));
ok(d.fees === 0 && d.canStart === true && d.readinessPct === 100, 'not-needed excluded');
for (const s of ['no authority/source noted', 'fee left out of totals',
                 'every line is marked not-needed'])
  ok(d.flags.some(f => f.includes(s)), 'flag: ' + s);

// empty seeds checklist; missing task/place flags
const e = C.planPermits(plumber, {});
ok(e.items.length === 0 && e.canStart === false && e.fees === 0, 'empty sanitized');
for (const s of ['no task written', 'no place/jurisdiction', 'no lines entered'])
  ok(e.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(e.text.includes('START BY CHECKING'), 'seed heading');

// csv + honesty
ok(a.csv.startsWith('name,kind,status,fee,due,days_left,authority,state\n'), 'csv header');
ok(a.csv.includes('Plumbing permit,permit,applied,85,2027-01-05,8,City building department,pending'), 'csv row');
const q = C.planPermits(plumber, Object.assign({}, base, {
  lines: 'Permit, main | permit | approved | 1 |  | City' }));
ok(q.csv.includes('"Permit, main",permit,approved,1,,,City,cleared'), 'csv quoting');
for (const s of ['PERMIT, INSPECTION & SIGN-OFF PLANNER', 'No fake employees',
                 'Nothing is filed, booked,', 'not legal advice',
                 'verify every line with the authority', 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);

// every occupation + product + universal
let badCount = 0;
for (const job of D.jobs) {
  const r = C.planPermits(C.expand(D, job), Object.assign({}, base, {
    lines: 'Permit | permit | approved | 50 | 2026-12-20 | City' }));
  if (!r.text.includes(job.title) || r.fees !== 50 || !r.canStart) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations permit-plan capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.planPermits(C.expand(D, prod), Object.assign({}, base, {
  lines: 'Permit | permit | approved | 1 |  | City' })).text.includes('PERMIT, INSPECTION'),
  'product permit plan');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.planPermits(need, Object.assign({}, base, {
  lines: 'Permit | permit | approved | 1 |  | City' })).text.includes(need.title),
  'universal new-need permit plan');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Permits, inspections &amp; sign-off — clear to start?', 'prmBtn',
                 'planPermits', 'prmCsv', 'nothing is filed, booked, paid, or sent',
                 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
ok(jobHtml.indexOf('tolBtn') < jobHtml.indexOf('prmBtn'), 'permits after tools on page');
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('permit, inspection &amp; sign-off planner'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Permit, inspection and sign-off planner') &&
     tx.includes('do-not-start gate'), f + ' parity');
}
console.log('permits: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
