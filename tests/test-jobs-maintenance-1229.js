/* Hourly 2026-12-29 11:12: maintenance & inspection due planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planMaintenance === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { place:'Shop fleet', asOf:'2026-12-29', dueWithin:'30',
  items:'Work van | oil change | 2026-09-01 | 180 | 48200 | 5000 | 50000 | yes | 90\n' +
        'Drain camera | battery check | 2026-12-01 | 90 | | | | no | 20' };
const a = C.planMaintenance(plumber, full);
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.overdue===0 && a.unknown===0 && a.ok===2, 'counts '+a.flags);
ok(a.text.includes('MAINTENANCE CURRENT: yes'), 'ready wording');
ok(a.text.includes('not a manufacturer, warranty,'), 'honesty');
ok(a.text.includes('due 2027-02-28'), 'due date math '+a.text);
ok(a.csv.startsWith('asset,task,last_done,every_days,due_date'), 'csv header');
ok(a.csv.includes('Work van,oil change,2026-09-01,180,2027-02-28'), 'csv row '+a.csv);
// overdue by date + critical, gate closed, upcoming cost
const b = C.planMaintenance(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Boiler | annual service | 2025-12-01 | 365 | | | | yes | 250\n' +
        'Ladder | rung check | 2026-12-20 | 30 | | | | no | 0' });
ok(b.overdue===1 && b.critOverdue===1 && b.ready===false, 'overdue gate');
ok(b.flags.some(f=>f.includes('OVERDUE (CRITICAL): "Boiler" annual service')), 'overdue flag '+b.flags);
ok(b.upcomingCost===250 && b.totalCost===250, 'upcoming cost');
// overdue by meter even when date is fine
const c = C.planMaintenance(plumber, { place:'Fleet', asOf:'2026-12-29',
  items:'Work van | oil change | 2026-12-01 | 180 | 48200 | 5000 | 53300 | yes | 90' });
ok(c.overdue===1 && c.ready===false, 'meter overdue gate');
ok(c.flags.some(f=>f.includes('meter due at 53200, now 53300')), 'meter flag '+c.flags);
// due soon by date within window; blank window defaults 30
const d = C.planMaintenance(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Compressor | filter change | 2026-10-15 | 90 | | | | no | 40' });
ok(d.dueSoon===1 && d.ready===true, 'due soon still current '+d.flags);
ok(d.flags.some(f=>f.includes('DUE SOON')), 'due soon flag');
ok(d.text.includes('DUE-WITHIN WINDOW: 30'), 'default window');
// due soon by meter (within 10% of interval)
const e2 = C.planMaintenance(plumber, { place:'Fleet', asOf:'2026-12-29',
  items:'Generator | oil change | 2026-12-01 | 365 | 1000 | 200 | 1185 | yes | 60' });
ok(e2.dueSoon===1, 'meter due soon '+e2.flags);
// unknown: no interval basis blocks gate
const f = C.planMaintenance(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Old pump | service | | | | | | no | ' });
ok(f.unknown===1 && f.ready===false, 'unknown gate');
ok(f.flags.some(x=>x.includes('UNKNOWN')), 'unknown flag');
// empty
const g = C.planMaintenance(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['place or fleet not named','as-of date is not valid','no maintenance items listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values
const h = C.planMaintenance(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Van | oil | 2026-02-30 | -5 | 5000 | 0 | 4000 | maybe | -10\n' +
        'Van | oil | 2027-06-01 | 90 | | | | yes | abc' });
for (const s of ['last done is not valid','every-days interval must be more than zero',
                 'every-meter interval must be more than zero',
                 'current meter is below last meter','critical yes/no not written',
                 'estimated cost cannot be negative','duplicate asset + task',
                 'last done is in the future','estimated cost is not a number'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// overdue sorted before ok
const i = C.planMaintenance(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Aaa tool | check | 2026-12-20 | 90 | | | | no | 5\n' +
        'Zzz tool | service | 2025-01-01 | 90 | | | | no | 5' });
ok(i.text.indexOf('Zzz tool') < i.text.indexOf('Aaa tool'), 'overdue first');
// csv escaping
const j = C.planMaintenance(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Van "Big", Jr | oil | 2026-12-01 | 90 | | | | no | 10' });
ok(j.csv.includes('"Van ""Big"", Jr",oil'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['mntBtn','planMaintenance','Maintenance &amp; inspection due'])
  ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Maintenance and inspection due planner'), p+' parity');
  ok(t.includes('nothing is booked, ordered or filed'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('maintenance &amp; inspection due planner'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planMaintenance(other, full).ready===true, 'any occupation');
console.log('maintenance: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
