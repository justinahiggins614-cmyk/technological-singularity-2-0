/* Hourly 2026-12-28 16:12: problem-resolution packet, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.resolveProblem === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber'));

// refused case: timeline sorted, amounts, evidence, deadline math
const a = C.resolveProblem(plumber, { issue: 'Leak returned', otherParty: 'ABC Plumbing',
  desiredOutcome: 'Repair under warranty', stage: 'refused',
  amountPaid: 800, amountClaimed: 650, deadlineDate: '2027-01-05', today: '2026-12-28',
  writtenContact: true,
  events: [{ date: '2026-12-20', label: 'Refused by phone' },
           { date: '2026-11-01', label: 'Paid for repair' },
           { date: '2026-12-10', label: 'Leak noticed again' }],
  evidence: { photos: true, receipts: true, contract: true, messages: true,
              warrantyPaper: true, inspection: true } });
ok(a.events[0].date === '2026-11-01' && a.events[2].date === '2026-12-20', 'timeline sorted');
ok(a.daysOpen === 57 && a.daysSinceLast === 8, 'days math');
ok(a.atStake === 650 && a.evidenceDone === 6 && a.deadlineDays === 8, 'stake/evidence/deadline');
ok(a.flags.some(f => f.includes('refused')), 'refused flag');
ok(a.flags.some(f => f.includes('deadline is in 8 days')), 'deadline-soon flag');
ok(!a.flags.some(f => f.includes('evidence')), 'full evidence no flag');
ok(a.draft.includes('ABC Plumbing') && a.draft.includes('Repair under warranty') &&
   a.draft.includes('$650.00') && a.draft.includes('2026-11-01'), 'draft from user facts');

// no-response + unwritten + missing pieces + passed deadline
const x = C.resolveProblem(plumber, { stage: 'no-response', today: '2026-12-28',
  deadlineDate: '2026-12-01',
  events: [{ date: '2026-12-01', label: 'Called' }, { label: 'Called again' }],
  evidence: { photos: true } });
ok(x.daysSinceLast === 27, 'since-last math');
ok(x.flags.some(f => f.includes('no response for 27 days')), 'no-response flag');
ok(x.flags.some(f => f.includes('not in writing')), 'unwritten flag');
ok(x.flags.some(f => f.includes('no issue written')), 'no issue flag');
ok(x.flags.some(f => f.includes('no desired outcome')), 'no outcome flag');
ok(x.flags.some(f => f.includes('no date')), 'undated event flag');
ok(x.flags.some(f => f.includes('deadline passed 27 days ago')), 'deadline-passed flag');
ok(x.flags.some(f => f.includes('evidence 1/6')), 'evidence flag');
ok(x.flags.some(f => f.includes('no amount entered')), 'amount flag');
ok(x.atStake === 0 && x.stage === 'no-response', 'stake/stage');

// sanitizing: bad stage/date/amounts, caps, paid fallback for stake
const u = C.resolveProblem(plumber, { stage: 'bogus', amountPaid: 300, amountClaimed: -5,
  deadlineDate: '2026-02-31', events: Array(20).fill({ date: '2026-01-01', label: 'e' }) });
ok(u.stage === 'not-contacted' && u.atStake === 300 && u.deadlineDate === null, 'sanitized');
ok(u.events.length === 12, 'event cap');
ok(C.RESOLUTION_STAGES.length === 6, 'stages exported');

// text honesty labels
for (const s of ['PROBLEM-RESOLUTION PACKET', 'No fake employees', 'Nothing sent or filed',
                 'not legal', 'verify any deadline', 'TIMELINE (in date order)',
                 'COPY-READY MESSAGE', 'ESCALATION LADDER', 'emergency services',
                 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);
ok(!/we guarantee|you will win|legally required|file by \d|statute of limitations is/i.test(a.text + x.text),
   'no invented claims');

// every occupation + product + universal same shell
let badCount = 0;
for (const j of D.jobs) {
  const r = C.resolveProblem(C.expand(D, j),
    { issue: 'Problem', desiredOutcome: 'Fix it', today: '2026-12-28',
      events: [{ date: '2026-12-01', label: 'Started' }] });
  if (!r.text.includes(j.title) || r.daysOpen !== 27) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations resolution capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.resolveProblem(C.expand(D, prod), { issue: 'Defect' }).text.includes('RESOLUTION'), 'product resolution');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.resolveProblem(need, { issue: 'Problem' }).text.includes(need.title), 'universal new-need resolution');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Problem unresolved? Resolution packet', 'resBtn', 'resolveProblem',
                 'resDownload', 'not legal advice', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('problem-resolution packet'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Problem-resolution packet') && tx.includes('escalation ladder'), f + ' parity');
}
console.log('resolution: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
