/* Hourly 2026-12-29 15:12: returns, refunds & exchanges tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planReturns === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { project:'Corner shop', asOf:'2026-12-29', dueWithin:'7',
  items:'Cordless drill | ORD-1 | 2026-12-10 | 2026-12-27 | chuck wobbles | used, boxed | refund | 89 | approved | 2027-01-20\n' +
        'Kettle | ORD-2 | 2026-12-01 | 2026-12-20 | faulty switch | returned | exchange | 35 | completed | 2026-12-24' };
const a = C.planReturns(plumber, full);
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.open===1 && a.completed===1 && a.overdue===0 && a.unknown===0, 'counts '+a.flags);
ok(a.pendingAmt===89 && a.completedAmt===35, 'amounts');
ok(a.text.includes('RETURNS ON TRACK: yes'), 'ready wording');
ok(a.text.includes('not consumer-law advice'), 'honesty');
ok(a.csv.startsWith('item,ref,purchased,requested,reason,condition'), 'csv header');
ok(a.csv.includes('Kettle,ORD-2,2026-12-01,2026-12-20,faulty switch,returned,exchange,35,completed,2026-12-24,completed'), 'csv row '+a.csv);
// overdue blocks gate, waiting days counted
const b = C.planReturns(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Boiler part | ORD-9 | 2026-11-01 | 2026-12-10 | wrong size | sealed | refund | 240 | open | 2026-12-20' });
ok(b.overdue===1 && b.ready===false, 'overdue gate');
ok(b.flags.some(f=>f.includes('OVERDUE') && f.includes('9 day(s) ago') && f.includes('waiting 19 day(s)')), 'overdue flag '+b.flags);
ok(b.pendingAmt===240, 'overdue pending');
// due soon, blank window defaults 7; declined counted, not pending
const c = C.planReturns(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Tiles | ORD-3 | 2026-12-01 | 2026-12-26 | changed mind | opened | credit | 60 | approved | 2027-01-03\n' +
        'Paint | ORD-4 | 2026-10-01 | 2026-12-26 | changed mind | opened, used | declined | 0 | declined | 2026-12-27' });
ok(c.dueSoon===1 && c.declined===1 && c.ready===true, 'due-soon/declined '+c.flags);
ok(c.flags.some(f=>f.includes('DUE SOON')), 'due soon flag');
ok(c.text.includes('DUE-WITHIN WINDOW: 7'), 'default window');
ok(c.pendingAmt===60, 'declined not pending');
// unknown: no promised-by blocks gate
const e2 = C.planReturns(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Pump | ORD-6 | 2026-12-01 | 2026-12-20 | noisy | used | repair |  | open | ' });
ok(e2.unknown===1 && e2.ready===false, 'unknown gate');
ok(e2.flags.some(f=>f.includes('UNKNOWN')), 'unknown flag');
// empty
const g = C.planReturns(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['shop, business or place not named','as-of date is not valid','no returns listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values
const h = C.planReturns(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Drill | ORD-7 | 2026-02-30 | 2026-01-01 | | | swap | -5 | waiting | 2026-13-01\n' +
        'Drill | ORD-7 | 2026-12-20 | 2026-12-10 | broken | used | refund | abc | declined | 2027-01-10\n' +
        ' | | 2027-06-01 | 2027-06-02 | late | new | credit |  | open | 2027-06-10' });
for (const s of ['purchased date is not valid','promised-by date is not valid',
                 'no reason written','condition not written',
                 'resolution not written','status not written',
                 'amount cannot be negative','duplicate item + ref',
                 'requested date is before the purchased date',
                 'amount is not a number','status is declined but resolution says refund',
                 'item missing','no customer or order ref written',
                 'requested date is in the future','no amount written for the credit'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// overdue sorted before completed
const i = C.planReturns(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Aaa done | ORD-A | 2026-12-01 | 2026-12-05 | faulty | used | refund | 10 | completed | 2026-12-10\n' +
        'Zzz late | ORD-Z | 2026-12-01 | 2026-12-05 | faulty | used | refund | 10 | open | 2026-12-10' });
ok(i.text.indexOf('Zzz late') < i.text.indexOf('Aaa done'), 'overdue first');
// csv escaping
const j = C.planReturns(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Drill "Big", pro | ORD-8 | 2026-12-01 | 2026-12-20 | faulty | used | refund | 10 | open | 2027-01-20' });
ok(j.csv.includes('"Drill ""Big"", pro",ORD-8'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['retBtn','planReturns','Returns, refunds &amp; exchanges'])
  ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Returns, refunds and exchanges tracker'), p+' parity');
  ok(t.includes('not consumer-law advice'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('returns, refunds &amp; exchanges tracker'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planReturns(other, full).ready===true, 'any occupation');
console.log('returns: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
