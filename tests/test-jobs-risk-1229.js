/* Hourly 2026-12-29 04:12: job safety analysis / risk assessment, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planRiskAssessment === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { taskName:'Replace water heater', location:'Basement',
  assessedBy:'Sam', date:'2026-12-29', people:'Sam + helper',
  hazards:'Gas leak at union | crew | 2 | 5 | shut gas, leak-test, ventilate | engineering | 1 | 5\n' +
          'Heavy lift | crew | 3 | 3 | dolly and two-person lift | administrative | 1 | 3',
  emergencyPlan:'Helper calls emergency services, first aid kit in truck, exit via stairs',
  stopWork:'Anyone can stop for gas smell or water near electrics' };
const a = C.planRiskAssessment(plumber, full);
ok(a.ready===true && a.score===100 && a.flags.length===0, 'full ready '+a.score+' '+a.flags);
ok(a.maxInitial===10 && a.maxResidual===5, 'max scores '+a.maxInitial+'/'+a.maxResidual);
ok(a.hazards[0].initialBand==='high' && a.hazards[0].residualBand==='medium', 'bands');
ok(a.text.includes('CLEAR TO START: yes'), 'ready wording');
ok(a.text.includes('NOT an official safety assessment'), 'honesty assessment');
ok(a.text.includes('CONTROL HIERARCHY'), 'hierarchy');
ok(a.csv.startsWith('hazard,exposed,likelihood,severity,initial_risk,control,control_type'), 'csv header');
ok(a.csv.includes('Gas leak at union,crew,2,5,10,'), 'csv row');
// high residual blocks start
const b = C.planRiskAssessment(plumber, Object.assign({}, full,
  { hazards:'Fall from roof | crew | 4 | 5 | harness | ppe | 3 | 5' }));
ok(b.ready===false && b.maxResidual===15, 'high residual blocks');
ok(b.flags.some(f=>f.includes('residual risk still high')), 'residual flag');
ok(b.flags.some(f=>f.includes('PPE is the only control')), 'ppe-only flag');
// high risk, no control
const c = C.planRiskAssessment(plumber, Object.assign({}, full,
  { hazards:'Live wires | crew | 3 | 5 |  | none' }));
ok(c.ready===false, 'uncontrolled blocks');
ok(c.flags.some(f=>f.includes('with no control')), 'no-control flag');
// control without residual re-rate
const d = C.planRiskAssessment(plumber, Object.assign({}, full,
  { hazards:'Dust | crew | 3 | 2 | wet-cut and mask | engineering' }));
ok(d.flags.some(f=>f.includes('residual risk not re-rated')), 'residual missing flag');
// residual higher than initial
const e2 = C.planRiskAssessment(plumber, Object.assign({}, full,
  { hazards:'Noise | crew | 1 | 2 | louder machine | substitution | 4 | 2' }));
ok(e2.flags.some(f=>f.includes('HIGHER than before')), 'worse flag');
// empty
const e = C.planRiskAssessment(plumber, {});
ok(e.ready===false && e.score===0, 'empty '+e.score);
for (const s of ['task not named','nobody named as assessing','no assessment date',
  'people doing/near','no hazards listed','no emergency plan','stop-work rule not written'])
  ok(e.flags.some(f=>f.includes(s)), 'flag: '+s);
ok(e.text.includes('CLEAR TO START: NO'), 'empty not clear');
// invalid ratings / control type fall back safely
const f = C.planRiskAssessment(plumber, { taskName:'X',
  hazards:'Thing | crew | 9 | 0 | something | magic | 2 | 2' });
ok(f.hazards[0].likelihood===5 && f.hazards[0].severity===1, 'rating clamp');
ok(f.hazards[0].controlType==='none', 'type fallback');
ok(f.flags.some(x=>x.includes('must each be 1-5')), 'rating flag');
// csv escaping
const g = C.planRiskAssessment(plumber,
  { hazards:'Cut "main", line | crew | 2 | 2 | guard | engineering | 1 | 2' });
ok(g.csv.includes('"Cut ""main"", line",crew,2,2,4,guard,engineering,1,2,2'), 'csv escaping');
// sorted highest residual first in text
const h = C.planRiskAssessment(plumber, Object.assign({}, full, {
  hazards:'Small | crew | 1 | 1 | none needed | none | 1 | 1\nBig | crew | 5 | 5 | isolate | engineering | 2 | 4' }));
ok(h.text.indexOf('Big') < h.text.indexOf('Small'), 'sorted by residual');
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['raBtn','planRiskAssessment','Job safety analysis']) ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Job safety analysis and risk assessment'), p+' parity');
  ok(t.includes('not an official safety assessment'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('job safety analysis / risk assessment'), 'hub mention');
// universal/product same shell: core is job-agnostic
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planRiskAssessment(other, full).ready===true, 'any occupation');
console.log('risk: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
