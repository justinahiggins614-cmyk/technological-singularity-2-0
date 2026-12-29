/* Hourly 2026-12-29 10:12: crew roster & shift coverage planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planRoster === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { place:'Shop crew', required:'2', maxHours:'40', minRest:'8',
  shifts:'Alex | 2026-12-30 | day | 08:00 | 16:00 | lead\n' +
         'Blair | 2026-12-30 | day | 08:00 | 16:00 | helper\n' +
         'Alex | 2026-12-31 | day | 08:00 | 12:00 | lead\n' +
         'Blair | 2026-12-31 | day | 08:00 | 12:00 | helper' };
const a = C.planRoster(plumber, full);
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.people===2 && a.slots===2 && a.open===0 && a.understaffed===0, 'counts');
ok(a.totalHours===24, 'total hours '+a.totalHours);
ok(a.text.includes('ROSTER READY: yes'), 'ready wording');
ok(a.text.includes('nobody is booked or notified'), 'honesty');
ok(a.text.includes('Alex: 12 h across 2 shift(s)'), 'hours per person');
ok(a.csv.startsWith('person,date,shift,start,end,hours,role,status'), 'csv header');
ok(a.csv.includes('Alex,2026-12-30,day,08:00,16:00,8,lead,assigned'), 'csv row '+a.csv);
// overnight shift rolls to next day, 8h
const n = C.planRoster(plumber, { place:'Clinic', required:'1',
  shifts:'Casey | 2026-12-30 | night | 22:00 | 06:00 | nurse' });
ok(n.ready===true && n.totalHours===8, 'overnight '+n.totalHours+' '+n.flags);
ok(n.text.includes('(overnight)'), 'overnight label');
// open + understaffed blocks gate
const b = C.planRoster(plumber, { place:'Shop', required:'2',
  shifts:'Alex | 2026-12-30 | day | 08:00 | 16:00 | lead\n' +
         'OPEN | 2026-12-30 | day | 08:00 | 16:00 | helper' });
ok(b.open===1 && b.understaffed===1 && b.ready===false, 'open/understaffed gate');
ok(b.flags.some(f=>f.includes('OPEN slot not filled')), 'open flag');
ok(b.flags.some(f=>f.includes('UNDERSTAFFED 2026-12-30 day: 1 assigned, 2 required')), 'understaffed flag');
// double-booked overlap (incl. overnight into next morning)
const c = C.planRoster(plumber, { place:'Shop', required:'1',
  shifts:'Alex | 2026-12-30 | night | 22:00 | 06:00 | lead\n' +
         'Alex | 2026-12-31 | early | 05:00 | 09:00 | lead' });
ok(c.overlaps===1 && c.ready===false, 'overlap gate');
ok(c.flags.some(f=>f.includes('DOUBLE-BOOKED "Alex"')), 'overlap flag');
// short rest + over max
const d = C.planRoster(plumber, { place:'Shop', required:'1', maxHours:'10', minRest:'8',
  shifts:'Alex | 2026-12-30 | day | 08:00 | 16:00 | lead\n' +
         'Alex | 2026-12-30 | evening | 20:00 | 23:00 | lead' });
ok(d.shortRest===1 && d.overMax===1 && d.ready===false, 'rest/max gate '+d.flags);
ok(d.flags.some(f=>f.includes('SHORT REST "Alex": only 4 h')), 'short rest flag');
ok(d.flags.some(f=>f.includes('OVER YOUR MAX "Alex": 11 h')), 'over max flag');
// empty
const e = C.planRoster(plumber, {});
ok(e.ready===false && e.score===0, 'empty '+e.score);
for (const s of ['team or place not named','required headcount per shift slot not written','no shifts listed'])
  ok(e.flags.some(f=>f.includes(s)), 'flag: '+s);
// bad date/time, same start/end, duplicate slot, missing role, long shift
const f = C.planRoster(plumber, { place:'Shop', required:'1',
  shifts:'Alex | 2026-02-30 | day | 08:00 | 16:00 | lead\n' +
         'Alex | 2026-12-30 | day | 25:00 | 16:00 | lead\n' +
         'Alex | 2026-12-30 | day | 08:00 | 08:00 | lead\n' +
         'Blair | 2026-12-31 | long | 00:00 | 20:00 | ' });
for (const s of ['date is not valid','start time is not valid',
                 'start and end are the same time','same person assigned twice',
                 'role not written','very long shift (20 h)'])
  ok(f.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(f.ready===false, 'invalid blocks');
// csv escaping
const i = C.planRoster(plumber, { place:'Shop', required:'1',
  shifts:'Alex "Al", Jr | 2026-12-30 | day | 08:00 | 16:00 | lead' });
ok(i.csv.includes('"Alex ""Al"", Jr",2026-12-30'), 'csv escaping '+i.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['rosBtn','planRoster','Crew roster &amp; shift coverage'])
  ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Crew roster and shift coverage planner'), p+' parity');
  ok(t.includes('nobody is booked or notified'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('crew roster &amp; shift coverage planner'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planRoster(other, full).ready===true, 'any occupation');
console.log('roster: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
