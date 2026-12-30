/* Hourly 2026-12-29 20:12: customer leads & follow-up pipeline, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planLeads === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const a = C.planLeads(plumber, { project:'Corner shop', asOf:'2026-12-29',
  items:'Sam | text | referral | heater quote | 1800 | quoted | 2026-12-27 | 2026-12-30 | yes\n' +
        'Jo | email | walk-in | tap repair | 200 | new | 2026-12-29 | 2027-01-10 | no\n' +
        'Kim | phone | repeat | boiler | 3000 | won | 2026-12-01 | 2026-12-05 | no' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.dueSoon===1 && a.scheduled===1 && a.won===1 && a.overdue===0 && a.unknown===0, 'counts');
ok(a.openValue===2000 && a.quotedValue===1800 && a.wonValue===3000, 'values '+a.openValue);
ok(a.text.includes('FOLLOW-UPS CURRENT: yes'), 'ready wording');
ok(a.text.includes('invents no win probability'), 'honesty');
ok(a.text.includes('DUE-WITHIN WINDOW: 3'), 'default window');
ok(a.csv.startsWith('name,contact_how,source,service_wanted'), 'csv header');
ok(a.csv.includes('Sam,text,referral,heater quote,1800,quoted,2026-12-27,2026-12-30,yes,due-soon'), 'csv row '+a.csv);
// overdue blocks, hot first, still-new flagged
const b = C.planLeads(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Ann | text | ad | drain | 400 | contacted | 2026-12-20 | 2026-12-28 | no\n' +
        'Bob | phone | referral | repipe | 5000 | quoted | 2026-12-20 | 2026-12-27 | yes\n' +
        'Cat | email | web | leak check | 150 | new | 2026-12-25 | 2026-12-29 | no\n' +
        'Dan | text | ad | faucet | 300 | lost | 2026-12-01 | 2026-12-03 | no' });
ok(b.ready===false && b.overdue===2 && b.hotOverdue===1 && b.lost===1, 'gate '+b.flags);
ok(b.overdueValue===5400 && b.lostValue===300, 'overdue/lost value');
ok(b.flags.some(f=>f.includes('HOT OVERDUE FOLLOW-UP')), 'hot flag');
ok(b.flags.some(f=>f.includes('STILL NEW after 4 day(s)')), 'still new flag');
ok(b.text.indexOf('Bob') < b.text.indexOf('Ann'), 'hot overdue first');
// unknown blocks
const c = C.planLeads(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Mystery |  |  |  |  | waiting | 2026-12-01 |  | maybe' });
ok(c.unknown===1 && c.ready===false, 'unknown gate');
for (const s of ['no contact how written','no source written','no service wanted written',
                 'stage not written','hot not written','UNKNOWN'])
  ok(c.flags.some(x=>x.includes(s)), 'flag: '+s);
// empty
const g = C.planLeads(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['business, shop or place not named','as-of date is not valid','no leads listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values
const h = C.planLeads(plumber, { project:'Shop', asOf:'2026-12-29',
  items:' | text | ad | drain | -5 | new | 2026-02-30 | 2026-01-01 | yes\n' +
        'Dup | text | ad | drain | abc | new | 2027-06-01 | 2027-05-01 | no\n' +
        'Dup | text | ad | drain | 10 | new | 2026-12-01 | 2026-12-02 | no' });
for (const s of ['name is missing','received date is not valid',
                 'estimated value cannot be negative',
                 'next follow-up is before the received date','received date is in the future',
                 'estimated value is not a number','duplicate name + service'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// csv escaping
const j = C.planLeads(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Sam "Big", Jr | text | ad | drain | 10 | new | 2026-12-29 | 2026-12-30 | no' });
ok(j.csv.includes('"Sam ""Big"", Jr",text,ad,drain'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['leadBtn','planLeads','Customer leads &amp; follow-ups'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('customer leads &amp; follow-up pipeline'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Customer leads and follow-up pipeline'), p+' parity');
  ok(t.includes('invents no win probability'), p+' honesty');
}
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planLeads(C.expand(D, C.byId(D,id)), { project:'X', asOf:'2026-12-29',
    items:'Sam | text | ad | thing | 1 | new | 2026-12-29 | 2026-12-30 | no' });
  ok(r.ready===true, id+' ready');
}
console.log('leads: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
