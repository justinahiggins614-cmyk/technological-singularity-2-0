/* Hourly 2026-12-28 10:12: job tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.trackJob === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber'));

// math: contract + changes (+/-) = adjusted; payments; balance; pct
const t = C.trackJob(plumber, { contractTotal: 1000, percentComplete: 50,
  changeOrders: [{ label: 'Extra', amount: 200, written: true },
                 { label: 'Removed', amount: -100, written: true }],
  payments: [{ label: 'Deposit', amount: 300 }, { label: 'Stage 1', amount: 250 }],
  warrantyDays: 365, completionDate: '2026-12-28',
  scopeDone: true, tested: true });
ok(t.changeTotal === 100 && t.adjusted === 1100, 'adjusted math');
ok(t.paid === 550 && t.balance === 550 && t.pctPaid === 50, 'paid/balance math');
ok(t.earned === 550 && t.verifyDone === 2 && !t.allVerified, 'earned/verify');
ok(t.warrantyEnd === '2027-12-28', 'warranty end date');
ok(t.flags.length === 0, 'clean tracker no flags: ' + t.flags.join(';'));

// flags: unwritten change, paid ahead, overpaid, fully paid unverified
const ahead = C.trackJob(plumber, { contractTotal: 1000, percentComplete: 20,
  changeOrders: [{ label: 'Verbal extra', amount: 100, written: false }],
  payments: [{ amount: 900 }] });
ok(ahead.flags.some(f => f.includes('not in writing')), 'unwritten change flag');
ok(ahead.flags.some(f => f.includes('paid ahead of progress')), 'paid ahead flag');
const over = C.trackJob(plumber, { contractTotal: 500, percentComplete: 100,
  payments: [{ amount: 600 }] });
ok(over.balance === -100 && over.flags.some(f => f.includes('paid more than')), 'overpaid flag');
ok(over.flags.some(f => f.includes('fully paid but final verify')), 'fully paid unverified flag');
ok(over.flags.some(f => f.includes('100% complete but final verify')), 'complete unverified flag');

// warranty/date honesty + sanitizing
const nodate = C.trackJob(plumber, { contractTotal: 100, warrantyDays: 90 });
ok(nodate.warrantyEnd === null && nodate.flags.some(f => f.includes('no completion date')), 'warranty no date');
const bad = C.trackJob(plumber, { contractTotal: -5, percentComplete: 500,
  completionDate: '2026-02-31', payments: [{ amount: 'x' }, null, 50],
  changeOrders: Array(20).fill({ amount: 1, written: true }) });
ok(bad.contract === 0 && bad.pctComplete === 100 && bad.warrantyEnd === null, 'sanitized');
ok(bad.paid === 50 && bad.changes.length === 12, 'caps + payment forms');
ok(bad.flags.some(f => f.includes('no contract total')), 'no contract flag');

// text honesty labels
for (const s of ['JOB TRACKER', 'No fake employees', 'Nothing sent, booked or paid',
                 'Adjusted total', 'Balance remaining', 'FINAL VERIFY BEFORE LAST PAYMENT',
                 'RECORDS TO KEEP', 'emergency services', 'Anonymous of Peace'])
  ok(t.text.includes(s), 'text: ' + s);
ok(!/we recommend|market rate|you must pay|legally required/i.test(t.text), 'no invented claims');

// every occupation + product + universal same shell
let badCount = 0;
for (const j of D.jobs) {
  const r = C.trackJob(C.expand(D, j), { contractTotal: 100, payments: [{ amount: 40 }] });
  if (!r.text.includes(j.title) || r.balance !== 60) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations tracker capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.trackJob(C.expand(D, prod), { contractTotal: 10 }).adjusted === 10, 'product tracker');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.trackJob(need, { contractTotal: 10 }).text.includes(need.title), 'universal new-need tracker');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Track the job to done', 'trkBtn', 'trackJob', 'trkDownload',
                 'nothing is sent, booked or paid here', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('job tracker'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Job tracker') && tx.includes('warranty end date'), f + ' parity');
}
console.log('job-tracker: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
