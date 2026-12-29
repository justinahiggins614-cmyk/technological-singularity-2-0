/* Hourly 2026-12-28 23:12: cleanup/disposal/recycling planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planCleanup === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const base = { task: 'Replace water heater', place: 'Charlotte, NC', payloadLb: 1500 };

const a = C.planCleanup(plumber, Object.assign({}, base, { lines:
  'Old water heater | recycle | 1 | 120 | 0 | Scrap metal yard\n' +
  'Cardboard | recycle | 1 | 8 | 0 | Curbside\n' +
  'Pipe offcuts | to-sort | 6 | 2 | 0 |\n' +
  'Debris | landfill | 2 | 30 | 12.50 | Transfer station' }));
ok(a.totalLb === 200 && a.divertedLb === 128, 'weights ' + a.totalLb + '/' + a.divertedLb);
ok(a.diversionPct === 64, 'diversion ' + a.diversionPct);
ok(a.fees === 25 && a.trips === 1 && a.toSort === 1 && a.canFinish === false, 'fees/trips/gate');
ok(a.items[0].category === 'to-sort', 'to-sort sorted early');
ok(a.flags.some(f => f.includes('still to-sort')), 'to-sort flag');

// hazardous without destination blocks; with destination can finish
const b = C.planCleanup(plumber, Object.assign({}, base, { lines:
  'Old paint | hazardous | 2 | 10 | 0 |\n' +
  'Spare valve | reuse | 1 | 3 | 0 | Shelf, labeled' }));
ok(b.hazardous === 1 && b.canFinish === false, 'haz gate');
ok(b.flags.some(f => f.includes('DO NOT BIN')), 'do-not-bin flag');
const b2 = C.planCleanup(plumber, Object.assign({}, base, { lines:
  'Old paint | hazardous | 2 | 10 | 5 | County hazardous-waste drop-off\n' +
  'Spare valve | reuse | 1 | 3 | 0 | Shelf, labeled' }));
ok(b2.canFinish === true && b2.fees === 10, 'haz with dest finishes');
ok(b2.flags.some(f => f.includes('keep separate')), 'haz separate flag');
ok(b2.text.includes('still verify acceptance locally'), 'verify wording');

// overload trips, unknown category, zero qty/weight, duplicate, no destination, reuse fee
const c = C.planCleanup(plumber, Object.assign({}, base, { payloadLb: 100, lines:
  'Concrete | landfill | 4 | 80 | 10 |\n' +
  'Thing | mystery | 0 | 0 | 0 |\n' +
  'concrete | landfill | 1 | 80 | 10 | Dump\n' +
  'Good lumber | reuse | 3 | 15 | 2 | Garage' }));
ok(c.trips === 5, 'trips ' + c.trips);
for (const s of ['exceeds one load', 'category "mystery" not known', 'quantity is 0',
                 'no unit weight', 'duplicate line', 'has no destination',
                 'reuse but has a fee'])
  ok(c.flags.some(f => f.includes(s)), 'flag: ' + s);

// empty seeds checklist; missing task/place; no payload flag
const e = C.planCleanup(plumber, {});
ok(e.items.length === 0 && e.canFinish === false && e.totalLb === 0 && e.diversionPct === 0, 'empty sanitized');
for (const s of ['no task written', 'no place written', 'no lines entered'])
  ok(e.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(e.text.includes('SORT THESE FIRST'), 'seed heading');
const e2 = C.planCleanup(plumber, { task: 'x', place: 'y', lines: 'Box | recycle | 1 | 5 | 0 | Curb' });
ok(e2.flags.some(f => f.includes('no vehicle payload')), 'no payload flag');
ok(e2.trips === 0 && e2.canFinish === true, 'no payload trips 0');

// csv + text honesty, escaping
const f = C.planCleanup(plumber, Object.assign({}, base, { lines:
  '"Quoted, item" | donate | 1 | 4 | 0 | "Charity, Inc."' }));
ok(f.csv.startsWith('name,category,qty,unit_lb,total_lb,fee_each,fee,destination'), 'csv header');
ok(f.csv.includes('"""Quoted, item"""'), 'csv escaping ' + f.csv);
ok(f.text.includes('Nothing is hauled, booked,'), 'honest nothing hauled');
ok(f.text.includes('Never put hazardous material in'), 'hazard warning');
ok(!/fake employees/i.test(f.text.replace('No fake employees', '')), 'no fake employees claim');

// every occupation + product + universal gets the planner via same shell
let all = 0;
for (const j of D.jobs) {
  const r = C.planCleanup(C.expand(D, j), Object.assign({}, base, { lines: 'Box | recycle | 1 | 5 | 0 | Curb' }));
  if (r.canFinish && r.text.includes(j.title)) all++;
}
ok(all === D.jobs.length, 'all occupations ' + all + '/' + D.jobs.length);
const prod = C.PRODUCTS && C.PRODUCTS[0];
if (prod) {
  const pj = C.productById(prod.id) || prod;
  const r = C.planCleanup(pj, Object.assign({}, base, { lines: 'Box | recycle | 1 | 5 | 0 | Curb' }));
  ok(r.canFinish === true, 'product shell');
}
const need = C.makeNeed ? C.makeNeed(D, 'underwater basket weaver', '', '') : null;
if (need) {
  const nj = need.job || need;
  const r = C.planCleanup(nj, Object.assign({}, base, { lines: 'Box | recycle | 1 | 5 | 0 | Curb' }));
  ok(r.canFinish === true, 'universal shell');
}

// page wiring + accessible parity
const html = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['clnBtn', 'clnLines', 'planCleanup', 'Cleanup &amp; disposal'])
  ok(html.includes(s), 'job.html has ' + s);
for (const p of ['accessible.txt', 'accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname, '..', 'jobs', p), 'utf8');
  ok(t.includes('Cleanup, disposal and recycling planner'), p + ' parity');
}
const idx = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(idx.includes('cleanup, disposal'), 'index mentions cleanup');

console.log(`cleanup: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
