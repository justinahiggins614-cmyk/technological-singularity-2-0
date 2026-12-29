/* Hourly 2026-12-29 06:12: training/competency/certification tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planTrainingTracker === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { person:'Sam + crew', asOf:'2026-12-29', renewWithinDays:'90',
  records:'First aid | Sam | certification | 2025-01-15 | 2027-06-15 | yes | cert 12345 | Red Cross\n' +
          'Confined space | Sam | training | 2026-06-01 | 2027-02-01 | yes | file cs-2026 | Safety Co\n' +
          'Forklift | Lee | license | 2024-03-01 |  | no | card F-9 | State' };
const a = C.planTrainingTracker(plumber, full);
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.current===1 && a.dueSoon===1 && a.noExpiry===1 && a.expired===0, 'counts '+JSON.stringify(a));
ok(a.records[1].daysLeft===34, 'days left '+a.records[1].daysLeft);
ok(a.text.includes('READY: yes'), 'ready wording');
ok(a.text.includes('NOT a credential'), 'honesty');
ok(a.csv.startsWith('skill_or_certification,holder,kind,issued,expires,required,status,days_left,evidence,provider'), 'csv header');
ok(a.csv.includes('First aid,Sam,certification,2025-01-15,2027-06-15,yes,current,'), 'csv row');
// expired required blocks
const b = C.planTrainingTracker(plumber, Object.assign({}, full,
  { records:'Gas ticket | Sam | license | 2023-01-01 | 2026-01-01 | yes | cert G1 | State' }));
ok(b.ready===false && b.expired===1 && b.requiredExpired===1, 'expired required blocks');
ok(b.flags.some(f=>f.includes('REQUIRED record EXPIRED')), 'expired flag');
ok(b.text.includes('READY: NOT READY'), 'not ready wording');
// due-soon window configurable
const c = C.planTrainingTracker(plumber, Object.assign({}, full, { renewWithinDays:'10' }));
ok(c.dueSoon===0 && c.current===2, 'window respected');
// missing evidence on required blocks; unknown date blocks
const d = C.planTrainingTracker(plumber, { person:'Sam', asOf:'2026-12-29',
  records:'A | Sam | training | 2026-01-01 | 2027-12-01 | yes | | X\nB | Sam | training | 2026-01-01 | soon | no | ev | X' });
ok(d.ready===false && d.unknown===1, 'evidence/unknown block');
ok(d.flags.some(f=>f.includes('no evidence')), 'evidence flag');
ok(d.flags.some(f=>f.includes('expiry date is not valid')), 'date flag');
// empty
const e = C.planTrainingTracker(plumber, {});
ok(e.ready===false && e.score===0, 'empty '+e.score);
for (const s of ['person/team not named','no as-of date','no records listed'])
  ok(e.flags.some(f=>f.includes(s)), 'flag: '+s);
// duplicate, bad kind, expiry before issued, future issued
const f = C.planTrainingTracker(plumber, { person:'Sam', asOf:'2026-12-29',
  records:'A | Sam | wizard | 2027-01-01 | 2026-01-01 | maybe | ev | X\nA | Sam | training | 2026-01-01 | 2028-01-01 | no | ev | X' });
for (const s of ['duplicate record','kind must be','expiry is before issued','required must be yes or no','after the as-of date'])
  ok(f.flags.some(x=>x.includes(s)), 'flag: '+s);
// sorted expired first
const g = C.planTrainingTracker(plumber, Object.assign({}, full, {
  records:'Good | Sam | training | 2026-01-01 | 2028-01-01 | no | ev | X\nOld | Sam | training | 2020-01-01 | 2021-01-01 | no | ev | X' }));
ok(g.text.indexOf('Old') < g.text.indexOf('Good'), 'expired first');
// csv escaping
const h = C.planTrainingTracker(plumber,
  { person:'Sam', asOf:'2026-12-29', records:'Cut "main", line | Sam | training | 2026-01-01 | 2028-01-01 | no | ev | X' });
ok(h.csv.includes('"Cut ""main"", line",Sam,training'), 'csv escaping');
// invalid calendar date rejected (Feb 30)
const i = C.planTrainingTracker(plumber, { person:'Sam', asOf:'2026-02-30', records:full.records });
ok(i.ready===false && i.flags.some(x=>x.includes('not a valid')), 'invalid calendar date');
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['trBtn','planTrainingTracker','Training, competency']) ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Training, competency and certification tracker'), p+' parity');
  ok(t.includes('not a credential'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('training, competency & certification tracker'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planTrainingTracker(other, full).ready===true, 'any occupation');
console.log('training: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
