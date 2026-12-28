/* Hourly 2026-12-28 17:12: DIY-vs-pro readiness check, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.assessReadiness === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber'));

// ready DIY: full score, cost math
const a = C.assessReadiness(plumber, { task: 'Replace faucet', license: 'not-needed',
  permit: 'not-needed', skill: 5, doneBefore: true, toolsPercent: 100,
  estHours: 2, hoursAvailable: 4, helper: true, reversible: true,
  diyParts: 120, diyTools: 30, proQuote: 450 });
ok(a.score === 100, 'full score');
ok(a.verdict.startsWith('DIY READY'), 'ready verdict');
ok(a.diyTotal === 150 && a.savings === 300 && a.savingsPerHour === 150, 'cost math');
ok(a.flags.length === 0, 'no flags when ready');
ok(a.text.includes('Shut off the water'), 'trade safety line');

// overrides beat a perfect score
const base = { task: 'x', skill: 5, doneBefore: true, toolsPercent: 100,
  estHours: 1, hoursAvailable: 2, helper: true, reversible: true };
ok(C.assessReadiness(plumber, { ...base, dangerNow: true, license: 'not-needed', permit: 'not-needed' })
  .verdict.startsWith('STOP'), 'danger override');
ok(C.assessReadiness(plumber, { ...base, license: 'needed-not-obtained', permit: 'not-needed' })
  .verdict.startsWith('LICENSED PRO'), 'license override');
ok(C.assessReadiness(plumber, { ...base, license: 'needed-obtained', permit: 'not-needed' })
  .verdict.startsWith('LICENSED PRO'), 'licensed-work override');
ok(C.assessReadiness(plumber, { ...base, license: 'not-needed', permit: 'needed-not-obtained' })
  .verdict.startsWith('PERMIT FIRST'), 'permit override');
ok(C.assessReadiness(plumber, { ...base }).verdict.startsWith('CHECK FIRST'), 'unknown defaults check-first');

// low readiness + flags + DIY not cheaper
const x = C.assessReadiness(plumber, { license: 'not-needed', permit: 'not-needed',
  skill: 1, toolsPercent: 20, estHours: 8, hoursAvailable: 2,
  diyParts: 500, diyTools: 100, proQuote: 550 });
ok(x.verdict.startsWith('PRO RECOMMENDED'), 'low verdict');
ok(x.score === 5 + 4 + 3.75 || x.score === 13, 'low score ' + x.score);
for (const s of ['no task written', 'skill 1/5', 'never done', 'tools 20%',
                 'time short', 'no helper', 'not easily reversible', 'not under the pro quote'])
  ok(x.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(x.savings === -50, 'negative savings');

// caution band + unknown flags + sanitizing
const m = C.assessReadiness(plumber, { task: 'x', license: 'not-needed', permit: 'not-needed',
  skill: 3, toolsPercent: 60, estHours: 2, hoursAvailable: 2, reversible: true });
ok(m.verdict.startsWith('DIY WITH CAUTION'), 'caution verdict score=' + m.score);
const u = C.assessReadiness(plumber, { license: 'bogus', permit: 'bogus', skill: 99, toolsPercent: 500 });
ok(u.license === 'unknown' && u.permit === 'unknown' && u.skill === 5 && u.toolsPercent === 100, 'sanitized');
ok(u.flags.some(f => f.includes('license requirement unknown')), 'license unknown flag');
ok(u.flags.some(f => f.includes('permit requirement unknown')), 'permit unknown flag');
ok(C.READINESS_STATES.length === 4, 'states exported');

// text honesty labels
for (const s of ['DIY-vs-PRO READINESS CHECK', 'No fake employees', 'Planning aid only',
                 'verify requirements with', 'override', 'BEFORE STARTING',
                 'STOP AND ESCALATE', 'emergency services', 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);
ok(!/no permit (is )?(needed|required) for|you are (allowed|permitted)|guaranteed safe/i.test(a.text + x.text + u.text),
   'no invented permission/safety claims');

// every occupation + product + universal same shell
let badCount = 0;
for (const j of D.jobs) {
  const r = C.assessReadiness(C.expand(D, j), { task: 'Task' });
  if (!r.text.includes(j.title) || !r.verdict.startsWith('CHECK FIRST')) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations readiness capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.assessReadiness(C.expand(D, prod), { task: 'Make it' }).text.includes('READINESS'), 'product readiness');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.assessReadiness(need, { task: 'Weave' }).text.includes(need.title), 'universal new-need readiness');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Before you start: DIY or pro?', 'diyBtn', 'assessReadiness',
                 'diyDownload', 'verify license/permit requirements officially', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('DIY-vs-pro readiness check'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('DIY-vs-pro readiness check') && tx.includes('override the readiness score'), f + ' parity');
}
console.log('diy-readiness: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
