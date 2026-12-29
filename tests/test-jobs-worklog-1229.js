/* Hourly 2026-12-29 01:12: time/mileage/expense log, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planWorkLog === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);

// time 3h x 95 (blank unit -> hourly) = 285; mileage 24 x 0.5 = 12;
// expense 46.20; total 343.20, all billable, ready
const a = C.planWorkLog(plumber, { clientName: 'Client', hourlyRate: 95,
  mileageRate: 0.5, today: '2026-12-29', lines:
  '2026-12-29 | expense | Parts | 1 | 46.20 | yes | yes\n' +
  '2026-12-28 | time | On-site work | 3 |  | no | yes\n' +
  '2026-12-29 | mileage | Trip | 24 |  | no | yes' });
ok(a.byKind.time === 285 && a.byKind.mileage === 12 && a.byKind.expense === 46.2, 'byKind');
ok(a.total === 343.2 && a.billableTotal === 343.2, 'totals ' + a.total);
ok(a.hours === 3 && a.miles === 24, 'hours/miles');
ok(a.ready === true, 'ready');
ok(a.items[0].date === '2026-12-28', 'date order');
ok(a.text.includes('RECORDS-READY: yes'), 'ready wording');
ok(a.text.includes('not tax advice'), 'honesty');

// non-billable split + per-line unit overrides rate
const b = C.planWorkLog(plumber, { hourlyRate: 95, today: '2026-12-29', lines:
  '2026-12-29 | time | Callback goodwill | 1 | 50 | no | no\n' +
  '2026-12-29 | expense | Parking | 2 | 10 | yes | yes' });
ok(b.total === 70 && b.billableTotal === 20, 'billable split ' + b.total + '/' + b.billableTotal);
ok(b.text.includes('not billable 50.00'), 'not-billable wording');

// flags: unknown kind/receipt/billable, undated, future, no desc,
// zero qty, no rate, >24h, >2000mi, no receipt, duplicate
const c = C.planWorkLog(plumber, { today: '2026-12-29', lines:
  'not-a-date | mystery | Thing | 0 | 0 | maybe | perhaps\n' +
  '2027-01-05 | time | Future work | 30 | 10 | no | yes\n' +
  '2026-12-29 | mileage | Long haul | 3000 | 1 | no | yes\n' +
  '2026-12-29 | expense | Supplies | 1 | 20 | no | yes\n' +
  '2026-12-29 | expense | Supplies | 1 | 20 | no | yes\n' +
  '2026-12-29 | time |  | 2 | 10 | no | yes\n' +
  '2026-12-29 | time | Zero hours | 0 | 10 | no | yes' });
ok(c.ready === false, 'not ready');
for (const s of ['kind "mystery" not known', 'receipt value "maybe" not known',
                 'billable value "perhaps" not known', 'no valid date',
                 'after today', 'has no description', 'quantity is 0',
                 'has no rate/cost', '30 hours in one entry',
                 '3000 miles in one entry', 'expense has no receipt marked',
                 'possible duplicate entry'])
  ok(c.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(c.missingReceipts >= 2 && c.undated === 1, 'counts');

// empty seeds entries
const e = C.planWorkLog(plumber, {});
ok(e.items.length === 0 && e.total === 0 && e.ready === false, 'empty sanitized');
ok(e.flags.some(f => f.includes('no entries yet')), 'empty flag');
ok(e.text.includes('ENTRIES (add one per line'), 'seed heading');
ok(e.text.includes('no mileage, hourly,'), 'no invented rate wording');

// csv + escaping
const f = C.planWorkLog(plumber, { today: '2026-12-29', lines:
  '2026-12-29 | expense | Pipe, "copper" | 1 | 12 | yes | yes' });
ok(f.csv.startsWith('date,kind,description,qty,unit,amount,receipt,billable'), 'csv header');
ok(f.csv.includes('"Pipe, ""copper"""'), 'csv escaping');

// wiring: job page, hub, accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['wlBtn', 'planWorkLog', 'Time, mileage'])
  ok(jobHtml.includes(s), 'job.html ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('time, mileage'), 'hub wording');
for (const p of ['accessible.txt', 'accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname, '..', 'jobs', p), 'utf8');
  ok(t.includes('Time, mileage and expense log'), p + ' parity');
  ok(t.includes('not tax advice'), p + ' honesty');
}

// every occupation can build one (spot: all expand + log, no throw)
let allOk = true;
for (const j of D.jobs) {
  try {
    const r = C.planWorkLog(C.expand(D, j), { today: '2026-12-29',
      lines: '2026-12-29 | time | Work | 1 | 10 | no | yes' });
    if (r.total !== 10) { allOk = false; break; }
  } catch (err) { allOk = false; break; }
}
ok(allOk, 'all ' + D.jobs.length + ' occupations');

console.log('worklog: ' + pass + '/' + (pass + fail) + ' pass');
process.exit(fail ? 1 : 0);
