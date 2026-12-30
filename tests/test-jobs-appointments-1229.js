/* Hourly 2026-12-29 23:12: appointment & booking diary, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planAppointments === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const a = C.planAppointments(plumber, { project:'Corner plumbing', asOf:'2026-12-29', windowDays:'2',
  items:'Ada | leak repair | 2026-12-30 | 09:00 | 60 | confirmed | 95 | 20 | 12 Oak St\n' +
        'Ben | water heater quote | 2027-01-05 | 10:00 | 45 | booked | 0 | 0 | phone\n' +
        'Cid | drain clear | 2026-12-20 | 11:00 | 90 | completed | 180 | 0 | 3 Pine Ave\n' +
        'Dee | inspection | 2026-12-21 | 09:00 | 30 | no-show | 60 | 0 | 8 Elm Rd' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.upcoming===2 && a.completed===1 && a.noShow===1 && a.today===0, 'counts');
ok(a.upcomingValue===95 && a.depositsHeld===20 && a.balanceDue===75, 'money '+a.upcomingValue);
ok(a.upcomingMins===105 && a.completedValue===180 && a.noShowRate===50, 'mins/rate '+a.noShowRate);
ok(a.text.includes('DIARY-READY: yes'), 'ready wording');
ok(a.text.includes('books, confirms, reminds and charges'), 'honesty');
ok(a.csv.startsWith('client,service,date,start,duration_minutes'), 'csv header');
ok(a.csv.includes('Ada,leak repair,2026-12-30,09:00,60,confirmed,95,20,12 Oak St,upcoming'), 'csv row '+a.csv);
// overlap + past-due + unconfirmed-soon + unknown block the gate
const b = C.planAppointments(plumber, { project:'Shop', asOf:'2026-12-29', windowDays:'',
  items:'Eve | job one | 2026-12-30 | 09:00 | 120 | confirmed | 100 | 0 | here\n' +
        'Fay | job two | 2026-12-30 | 10:00 | 60 | confirmed | 100 | 0 | there\n' +
        'Gil | old job | 2026-12-01 | 09:00 | 60 | booked | 50 | 0 | home\n' +
        'Hal | soon job | 2026-12-30 | 14:00 | 30 | booked | 40 | 0 | home\n' +
        'Ida | odd job | 2026-13-40 | 25:99 |  | pending | 10 | 0 | ' });
ok(b.ready===false && b.overlap===2 && b.pastDue===1 && b.unconfirmed===1 && b.unknown===1, 'gate '+b.flags);
for (const s of ['DOUBLE-BOOKED overlap','PAST-DUE still open','UNCONFIRMED within 2 day(s)',
                 'UNKNOWN','status not written','date is not a real','start is not a 24-hour',
                 'no duration minutes','no where/how'])
  ok(b.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(b.text.indexOf('Ida') < b.text.indexOf('Eve'), 'unknown first');
ok(b.text.indexOf('Eve') < b.text.indexOf('Gil'), 'overlap before past-due');
// empty
const g = C.planAppointments(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['business, shop or place not named','no usable as-of date','no appointments listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values, duplicate, deposit over price, cancelled with deposit
const h = C.planAppointments(plumber, { project:'Shop', asOf:'2026-12-29',
  items:' | x | 2026-12-30 | 09:00 | -5 | confirmed | -10 | -1 | here\n' +
        'Jay | x | 2026-12-30 | 09:00 | 30 | confirmed | 50 | 80 | here\n' +
        'Jay | y | 2026-12-30 | 09:00 | 30 | cancelled | 50 | 25 | here' });
for (const s of ['client is missing','duration minutes must be more than zero',
                 'price cannot be negative','deposit paid cannot be negative',
                 'deposit paid is more than the price',
                 'same client, date and start listed twice',
                 'CANCELLED with deposit held'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// back-to-back is not an overlap; csv escaping
const j = C.planAppointments(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Fix "big", fast | repair | 2026-12-30 | 09:00 | 60 | confirmed | 10 | 0 | here\n' +
        'Kim | repair | 2026-12-30 | 10:00 | 60 | confirmed | 10 | 0 | here' });
ok(j.overlap===0 && j.ready===true, 'back-to-back ok '+j.flags);
ok(j.csv.includes('"Fix ""big"", fast",repair,2026-12-30,09:00,60,confirmed,10,0,here,upcoming'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['apptBtn','planAppointments','Appointment &amp; booking diary'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('appointment &amp; booking diary'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Appointment and booking diary'), p+' parity');
  ok(t.includes('books, confirms, reminds and charges nobody'), p+' honesty');
}
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planAppointments(C.expand(D, C.byId(D,id)), { project:'X', asOf:'2026-12-29',
    items:'A | service | 2026-12-30 | 09:00 | 30 | confirmed | 10 | 0 | here' });
  ok(r.ready===true, id+' ready');
}
console.log('appointments: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
