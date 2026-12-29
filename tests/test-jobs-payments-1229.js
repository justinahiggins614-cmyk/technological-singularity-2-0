/* Hourly 2026-12-29 16:12: bills & payments-due tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planPaymentsDue === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { project:'Corner shop', asOf:'2026-12-29', dueWithin:'7',
  items:'in | Smith kitchen | INV-1 | 2026-12-15 | 2027-01-20 | 1200 | 400 | open\n' +
        'out | Pipe supplier | BILL-2 | 2026-12-01 | 2026-12-28 | 300 | 300 | paid' };
const a = C.planPaymentsDue(plumber, full);
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.open===1 && a.paid===1 && a.overdue===0 && a.unknown===0, 'counts '+a.flags);
ok(a.owedToYou===800 && a.youOwe===0 && a.net===800, 'totals '+a.owedToYou+'/'+a.youOwe);
ok(a.paidTotal===700, 'paid total');
ok(a.text.includes('PAYMENTS ON TRACK: yes'), 'ready wording');
ok(a.text.includes('not accounting, tax or legal advice'), 'honesty');
ok(a.text.includes('part-paid'), 'partial label');
ok(a.csv.startsWith('direction,who,ref,issued,due,amount,paid_so_far,remaining'), 'csv header');
ok(a.csv.includes('out,Pipe supplier,BILL-2,2026-12-01,2026-12-28,300,300,0,paid,paid'), 'csv row '+a.csv);
// overdue both ways + aging buckets block gate
const b = C.planPaymentsDue(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'in | Late client | INV-9 | 2026-11-01 | 2026-12-09 | 500 | 100 | open\n' +
        'out | Old supplier | BILL-9 | 2026-08-01 | 2026-09-01 | 200 | 0 | open' });
ok(b.overdue===2 && b.ready===false, 'overdue gate');
ok(b.overdueIn===400 && b.overdueOut===200, 'overdue split');
ok(b.buckets['1-30']===400 && b.buckets['90+']===200, 'aging '+JSON.stringify(b.buckets));
ok(b.flags.some(f=>f.includes('OVERDUE') && f.includes('20 day(s) ago')), 'overdue flag '+b.flags);
// due soon (blank window = 7), disputed not due, written-off excluded
const c = C.planPaymentsDue(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'out | Rent | R-1 | 2026-12-01 | 2027-01-03 | 900 | 0 | open\n' +
        'in | Argued bill | INV-3 | 2026-12-01 | 2027-02-01 | 150 | 0 | disputed\n' +
        'in | Gone bust | INV-4 | 2026-01-01 | 2026-02-01 | 75 | 0 | written-off' });
ok(c.dueSoon===1 && c.disputed===1 && c.writtenOff===1 && c.ready===true, 'due-soon/disputed '+c.flags);
ok(c.text.includes('DUE-WITHIN WINDOW: 7'), 'default window');
ok(c.owedToYou===150 && c.youOwe===900 && c.net===-750, 'net excludes written-off');
// unknown: no due date blocks gate
const e2 = C.planPaymentsDue(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'in | No date | INV-6 | 2026-12-01 |  | 100 | 0 | open' });
ok(e2.unknown===1 && e2.ready===false, 'unknown gate');
ok(e2.flags.some(f=>f.includes('UNKNOWN')), 'unknown flag');
// empty
const g = C.planPaymentsDue(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['business, shop or place not named','as-of date is not valid','no payments listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values
const h = C.planPaymentsDue(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'sideways | |  | 2026-02-30 | 2026-01-01 | -5 | -1 | waiting\n' +
        'in | Dup | INV-7 | 2026-12-20 | 2026-12-10 | 100 | 150 | paid\n' +
        'in | Dup | INV-7 | 2027-06-01 | 2027-06-10 | abc | xyz | open\n' +
        'out | Settled | B-8 | 2026-12-01 | 2027-01-20 | 50 | 50 | open\n' +
        'in | NoAmt | INV-8 | 2026-12-01 | 2027-01-20 |  | 0 | open' });
for (const s of ['direction not written','who is missing','no ref written',
                 'issued date is not valid','amount cannot be negative',
                 'paid so far cannot be negative','status not written',
                 'due date is before the issued date','more than the amount',
                 'duplicate direction + who + ref','issued date is in the future',
                 'amount is not a number','paid so far is not a number',
                 'nothing remaining but status still says open',
                 'no amount written'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// paid status with remaining flagged
const p2 = C.planPaymentsDue(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'in | Half | INV-5 | 2026-12-01 | 2027-01-20 | 100 | 40 | paid' });
ok(p2.flags.some(f=>f.includes('status says paid but $60.00')), 'paid mismatch '+p2.flags);
// overdue sorted before paid
const i = C.planPaymentsDue(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'in | Aaa done | INV-A | 2026-12-01 | 2026-12-10 | 10 | 10 | paid\n' +
        'in | Zzz late | INV-Z | 2026-12-01 | 2026-12-10 | 10 | 0 | open' });
ok(i.text.indexOf('Zzz late') < i.text.indexOf('Aaa done'), 'overdue first');
// csv escaping
const j = C.planPaymentsDue(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'in | Smith "Big", pro | INV-8 | 2026-12-01 | 2027-01-20 | 10 | 0 | open' });
ok(j.csv.includes('"Smith ""Big"", pro",INV-8'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['payBtn','planPaymentsDue','Bills &amp; payments due'])
  ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Bills and payments-due tracker'), p+' parity');
  ok(t.includes('not accounting, tax or legal advice'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('bills &amp; payments-due tracker'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planPaymentsDue(other, full).ready===true, 'any occupation');
console.log('payments: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
