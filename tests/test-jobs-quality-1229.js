/* Hourly 2026-12-29 05:12: quality inspection / acceptance check, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planQualityInspection === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { work:'Water heater install', inspector:'Sam', date:'2026-12-29',
  standard:'Manufacturer manual + contract scope',
  checks:'Water pressure | 40-80 psi | 62 | 40 | 80 | | major | Sam | 2026-12-30\n' +
         'No leaks at unions | dry after 10 min | dry | | | pass\n' +
         'Expansion tank | required if closed system | open system, not required | | | na' };
const a = C.planQualityInspection(plumber, full);
ok(a.ready===true && a.score===100 && a.flags.length===0, 'full ready '+a.score+' '+a.flags);
ok(a.pass===2 && a.fail===0 && a.na===1 && a.unchecked===0, 'counts');
ok(a.passRate===100, 'pass rate');
ok(a.checks[0].auto==='pass' && a.checks[0].result==='pass', 'auto pass from tolerance');
ok(a.text.includes('ACCEPTANCE: ready'), 'ready wording');
ok(a.text.includes('NOT an official inspection'), 'honesty');
ok(a.csv.startsWith('check,spec,measured,low,high,result,severity,rework_owner,due'), 'csv header');
ok(a.csv.includes('Water pressure,40-80 psi,62,40,80,pass,,Sam,2026-12-30'), 'csv row');
// numeric out of tolerance auto-fails and blocks acceptance
const b = C.planQualityInspection(plumber, Object.assign({}, full,
  { checks:'Water pressure | 40-80 psi | 95 | 40 | 80 | | critical | Sam | 2026-12-30' }));
ok(b.ready===false && b.fail===1 && b.critical===1 && b.passRate===0, 'auto fail blocks');
ok(b.text.includes('ACCEPTANCE: NOT READY'), 'not ready wording');
// manual result conflicting with numbers is flagged
const c = C.planQualityInspection(plumber, Object.assign({}, full,
  { checks:'Pressure | 40-80 | 95 | 40 | 80 | pass | major | Sam | 2026-12-30' }));
ok(c.flags.some(f=>f.includes('disagrees with measured-vs-tolerance')), 'conflict flag');
// unchecked blocks; fail without owner/due/severity flagged
const d = C.planQualityInspection(plumber, Object.assign({}, full,
  { checks:'Vent slope | per manual | | | | \nDrain test | holds | leaks | | | fail' }));
ok(d.ready===false && d.unchecked===1 && d.fail===1, 'unchecked+fail block');
for (const s of ['not checked yet','no rework owner','no rework due date','no severity'])
  ok(d.flags.some(f=>f.includes(s)), 'flag: '+s);
// empty
const e = C.planQualityInspection(plumber, {});
ok(e.ready===false && e.score===0, 'empty '+e.score);
for (const s of ['work not named','nobody named as inspecting','no inspection date',
  'no spec/standard source','no checks listed'])
  ok(e.flags.some(f=>f.includes(s)), 'flag: '+s);
// bad tolerance / non-numeric measured / unknown result
const f = C.planQualityInspection(plumber, { work:'X',
  checks:'A | spec | high-ish | 80 | 40 | maybe | major | Sam | 2026-12-30' });
ok(f.flags.some(x=>x.includes('low limit is above high limit')), 'tolerance flag');
ok(f.flags.some(x=>x.includes('not a number')), 'non-numeric flag');
ok(f.flags.some(x=>x.includes('result must be pass, fail, or na')), 'result flag');
// failures sorted first, critical before minor
const g = C.planQualityInspection(plumber, Object.assign({}, full, {
  checks:'Good | spec | ok | | | pass\nMinor bad | spec | no | | | fail | minor | Sam | 2026-12-30\nCritical bad | spec | no | | | fail | critical | Sam | 2026-12-30' }));
ok(g.text.indexOf('Critical bad') < g.text.indexOf('Minor bad') &&
   g.text.indexOf('Minor bad') < g.text.indexOf('Good'), 'sorted failures first');
// csv escaping
const h = C.planQualityInspection(plumber,
  { checks:'Cut "main", line | spec | ok | | | pass' });
ok(h.csv.includes('"Cut ""main"", line",spec,ok,,,pass,,'), 'csv escaping');
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['qiBtn','planQualityInspection','Quality inspection']) ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Quality inspection and acceptance check'), p+' parity');
  ok(t.includes('not an official inspection'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('quality inspection / acceptance check'), 'hub mention');
// universal/product same shell: core is job-agnostic
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planQualityInspection(other, full).ready===true, 'any occupation');
console.log('quality: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
