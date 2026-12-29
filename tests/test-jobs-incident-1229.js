/* Hourly 2026-12-29 07:12: incident & near-miss report packet, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planIncidentReport === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { title:'Burst flex line flooded kitchen', kind:'property-damage',
  date:'2026-12-28', time:'14:30', asOf:'2026-12-29', location:'Client kitchen',
  reportedBy:'Sam', description:'Line split at fitting; water shut off at main.',
  people:'Sam, homeowner', witnesses:'homeowner',
  immediateAction:'Main shut off, breaker off, towels down.',
  harmOrDamage:'Wet floor and cabinet base, observed only.',
  evidence:'photo kitchen-1.jpg, video shutoff.mp4',
  contributingFactors:'Corroded fitting, no drip pan.',
  reportedTo:'Homeowner same day',
  correctiveActions:'Replace flex lines | Sam | 2027-01-05 | open | \n' +
                    'Dry cabinet and recheck | Lee | 2026-12-30 | in-progress | \n' +
                    'Photo final state | Sam | 2026-12-29 | done | Lee' };
const a = C.planIncidentReport(plumber, full);
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.open===1 && a.inProgress===1 && a.done===1 && a.overdue===0, 'counts');
ok(a.closed===false, 'not closed while open');
ok(a.text.includes('REPORT PACKET: ready'), 'ready wording');
ok(a.text.includes('NOT an official incident report'), 'honesty');
ok(a.text.includes('emergency/medical help first'), 'emergency first');
ok(a.csv.startsWith('corrective_action,owner,due,status,overdue_days,verified_by'), 'csv header');
ok(a.csv.includes('Replace flex lines,Sam,2027-01-05,open,,'), 'csv row');
// overdue first + flag, packet still ready (facts complete), not closed
const b = C.planIncidentReport(plumber, Object.assign({}, full, { asOf:'2027-01-10' }));
ok(b.overdue===2 && b.ready===true, 'overdue counted '+b.overdue);
ok(b.flags.some(f=>f.includes('OVERDUE 5 day(s)')), 'overdue flag '+b.flags);
ok(b.text.indexOf('Replace flex lines') < b.text.indexOf('Photo final state'), 'overdue before done');
// injury without reported-to flags reporting duty
const c = C.planIncidentReport(plumber, Object.assign({}, full,
  { kind:'injury', reportedTo:'' }));
ok(c.flags.some(f=>f.includes('check your reporting duty')), 'reporting duty flag');
// near-miss with none people/witnesses still ready
const d = C.planIncidentReport(plumber, Object.assign({}, full,
  { kind:'near-miss', people:'none', witnesses:'none', reportedTo:'' }));
ok(d.ready===true, 'near-miss none ready '+d.flags);
// empty
const e = C.planIncidentReport(plumber, {});
ok(e.ready===false && e.score===0, 'empty '+e.score);
for (const s of ['incident not titled','kind must be','no incident date','location not written',
                 'what happened not written','immediate action not written','no corrective actions'])
  ok(e.flags.some(f=>f.includes(s)), 'flag: '+s);
// bad kind/time/date, duplicate, owner/due/status, done unverified, due before incident
const f = C.planIncidentReport(plumber, { title:'X', kind:'oops', date:'2026-12-28',
  time:'25:99', asOf:'2026-12-20', location:'L', reportedBy:'Sam',
  description:'D', people:'none', witnesses:'none', immediateAction:'I',
  evidence:'none taken', contributingFactors:'F',
  correctiveActions:'Fix it |  | 2026-12-01 | pending | \nFix it | Sam | 2027-01-01 | done | ' });
for (const s of ['kind must be','24-hour HH:MM','after the as-of date','duplicate corrective action',
                 'no owner','status must be','due date is before the incident','nobody verified'])
  ok(f.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(f.ready===false, 'bad actions block ready');
// invalid calendar date rejected
const g = C.planIncidentReport(plumber, Object.assign({}, full, { date:'2026-02-30' }));
ok(g.ready===false && g.flags.some(x=>x.includes('not a valid')), 'invalid calendar date');
// all done + verified = closed
const h = C.planIncidentReport(plumber, Object.assign({}, full,
  { correctiveActions:'Fix | Sam | 2026-12-29 | done | Lee' }));
ok(h.closed===true && h.text.includes('all corrective actions done'), 'closed');
// csv escaping
const i = C.planIncidentReport(plumber, Object.assign({}, full,
  { correctiveActions:'Replace "main", valve | Sam | 2027-01-05 | open | ' }));
ok(i.csv.includes('"Replace ""main"", valve",Sam,2027-01-05,open'), 'csv escaping');
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['irBtn','planIncidentReport','Incident &amp; near-miss']) ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Incident and near-miss report packet'), p+' parity');
  ok(t.includes('not an official incident report'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('incident &amp; near-miss report packet'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planIncidentReport(other, full).ready===true, 'any occupation');
console.log('incident: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
