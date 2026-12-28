/* Hourly 2026-12-28 11:12: aftercare planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planAftercare === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber'));

// warranty active + schedule + history math
const a = C.planAftercare(plumber, { completionDate: '2026-01-01', warrantyDays: 365,
  intervalDays: 90, today: '2026-12-28',
  tasks: ['Replace filter', 'Check seals'],
  history: [{ date: '2026-04-01', label: 'Service', cost: 120 },
            { date: '2026-07-01', label: 'Part', cost: 30 }],
  issue: 'Leak returned', noticedDate: '2026-12-20',
  evidence: { photos: true, receipts: true, warrantyPaper: true, contract: true } });
ok(a.warrantyEnd === '2027-01-01' && a.warrantyStatus === 'active' && a.daysLeft === 4, 'warranty active/daysLeft');
ok(a.nextDue === '2026-04-01' && a.schedule.length === 6 && a.schedule[1] === '2026-06-30', 'schedule math');
ok(a.daysOverdue > 200, 'overdue days');
ok(a.historyCost === 150 && a.evidenceDone === 4 && !a.genericTasks, 'history/evidence');
ok(a.flags.some(f => f.includes('warranty ends in 4 days')), 'expiring flag');
ok(a.flags.some(f => f.includes('maintenance overdue')), 'overdue flag');
ok(!a.flags.some(f => f.includes('claim packet evidence')), 'full evidence no flag');

// expired + noticed after end + missing evidence
const x = C.planAftercare(plumber, { completionDate: '2025-01-01', warrantyDays: 90,
  intervalDays: 180, lastServiceDate: '2026-12-01', today: '2026-12-28',
  issue: 'Broke again', noticedDate: '2026-12-01', evidence: { photos: true } });
ok(x.warrantyStatus === 'expired' && x.daysLeft < 0, 'expired status');
ok(x.nextDue === '2027-05-30' && x.daysOverdue === 0, 'last-service base');
ok(x.flags.some(f => f.includes('warranty ended')), 'expired flag');
ok(x.flags.some(f => f.includes('after warranty end')), 'noticed-after flag');
ok(x.flags.some(f => f.includes('evidence 1/4')), 'evidence flag');
ok(x.genericTasks && x.tasks.length === 5, 'generic checklist labeled');

// unknown / sanitizing
const u = C.planAftercare(plumber, { completionDate: '2026-02-31', warrantyDays: -5,
  intervalDays: 'x', history: Array(30).fill({ label: 's', cost: 1 }),
  tasks: Array(20).fill('t') });
ok(u.warrantyStatus === 'unknown' && u.warrantyEnd === null && u.nextDue === null, 'unknown sanitized');
ok(u.history.length === 24 && u.tasks.length === 8, 'caps');
ok(u.flags.some(f => f.includes('no completion date')), 'no date flag');
ok(u.flags.some(f => f.includes('no maintenance interval')), 'no interval flag');
const nod = C.planAftercare(plumber, { completionDate: '2026-01-01', today: '2026-06-01' });
ok(nod.flags.some(f => f.includes('warranty length unknown')), 'unknown warranty flag');

// text honesty labels
for (const s of ['AFTERCARE PLAN', 'No fake employees', 'Nothing sent or filed',
                 'warranty paper and manual win', 'WARRANTY CLAIM PACKET',
                 'SERVICE HISTORY', 'emergency services', 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);
ok(!/we guarantee|coverage is guaranteed|legally required|you must file/i.test(a.text + x.text), 'no invented claims');

// every occupation + product + universal same shell
let badCount = 0;
for (const j of D.jobs) {
  const r = C.planAftercare(C.expand(D, j),
    { completionDate: '2026-01-01', warrantyDays: 365, intervalDays: 90, today: '2026-06-01' });
  if (!r.text.includes(j.title) || r.warrantyStatus !== 'active') badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations aftercare capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.planAftercare(C.expand(D, prod), { completionDate: '2026-01-01', warrantyDays: 30, today: '2026-01-15' }).daysLeft === 16, 'product aftercare');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.planAftercare(need, { completionDate: '2026-01-01' }).text.includes(need.title), 'universal new-need aftercare');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Aftercare — warranty, maintenance, claim packet', 'aftBtn', 'planAftercare',
                 'aftDownload', 'nothing is sent or filed here', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('aftercare planner'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Aftercare planner') && tx.includes('claim packet'), f + ' parity');
}
console.log('aftercare: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
