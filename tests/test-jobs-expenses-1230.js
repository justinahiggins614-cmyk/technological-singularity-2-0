/* Hourly 2026-12-30 02:12: expenses & receipts tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planExpenses === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
// happy path
const a = C.planExpenses(plumber, { project:'Corner plumbing', asOf:'2026-12-30', receiptOver:'25', windowDays:'30',
  items:'2026-12-20 | City Supply | pipe and fittings | materials | 84.50 | card | yes | Lopez kitchen | yes | paid | \n' +
        '2026-12-21 | Fuel Stop | diesel | fuel | 60 | card | yes |  | na | paid | \n' +
        '2026-12-22 | Tool World | wrench set | tools | 120 | bank | yes |  | na | due | 2027-01-05\n' +
        '2026-11-15 | Old Vendor | cancelled order | materials | 40 | check | yes |  | na | void | ' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.total===264.5 && a.paidTotal===144.5 && a.dueTotal===120 && a.voidTotal===40, 'totals '+a.total);
ok(a.byCategory.materials===84.5 && a.byCategory.fuel===60 && a.byCategory.tools===120, 'category');
ok(a.byMethod.card===144.5 && a.byMethod.bank===120, 'method');
ok(a.byMonth['2026-12']===264.5 && !a.byMonth['2026-11'], 'month void excluded');
ok(a.unreimbursedTotal===0 && a.missingReceipt===0, 'clean');
ok(a.text.includes('EXPENSES-CURRENT: yes'), 'ready wording');
ok(a.text.includes('pays, files and claims nothing'), 'honesty');
ok(a.text.includes('not tax advice'), 'tax honesty');
ok(a.text.includes('Never type full card'), 'card honesty');
ok(a.csv.startsWith('date,vendor,what_for,category,amount'), 'csv header');
ok(a.csv.includes('2026-12-20,City Supply,pipe and fittings,materials,84.5,card,yes,Lopez kitchen,yes,paid,,paid'), 'csv row '+a.csv);
// problems: unknown, due overdue, missing receipt over, unreimbursed overdue; ordering; blanks=25/30
const b = C.planExpenses(plumber, { project:'Shop', asOf:'2026-12-30', receiptOver:'', windowDays:'',
  items:'2026-12-01 | Ada Parts | valves | materials | 90 | card | no |  | na | paid | \n' +
        '2026-11-01 | Ben Supply | heater | materials | 400 | bank | yes | Park job | no | paid | \n' +
        '2026-12-10 | Cid Rentals | lift hire | equipment | 300 | bank | yes |  | na | due | 2026-12-20\n' +
        '2026-12-28 | Dee Fuel | petrol | fuel | 50 | cash | yes |  | na | paid | \n' +
        '2026-13-40 | Eve |  |  | lots | barter | maybe |  | perhaps | pending | ' });
ok(b.ready===false && b.receiptOver===25 && b.windowDays===30, 'gate closed, blanks 25/30');
ok(b.unknown===1 && b.dueOverdue===1 && b.missingOver===1 && b.unreimbursedOverdue===1, 'counts '+b.flags);
ok(b.unreimbursedTotal===400 && b.dueTotal===300, 'money');
for (const s of ['DUE OVERDUE','RECEIPT MISSING OVER YOUR','BILLABLE BUT UNREIMBURSED OVERDUE',
                 'UNKNOWN','date is not a real YYYY-MM-DD',
                 'amount is not a usable amount',
                 'method not written as cash/card/bank/check/other',
                 'receipt not written as yes/no',
                 'reimbursed not written as yes/no/na',
                 'status not written as paid/due/void'])
  ok(b.flags.some(x=>x.includes(s)), 'flag: '+s);
const bl=b.text.slice(b.text.indexOf('EXPENSES, PROBLEMS'));
ok(bl.indexOf('Eve') < bl.indexOf('Cid Rentals'), 'unknown first');
ok(bl.indexOf('Cid Rentals') < bl.indexOf('Ada Parts'), 'due before missing receipt');
ok(bl.indexOf('Ada Parts') < bl.indexOf('Ben Supply'), 'missing before unreimbursed');
ok(bl.indexOf('Ben Supply') < bl.indexOf('Dee Fuel'), 'unreimbursed before paid');
// boundaries: receipt exactly at threshold ok, age 30 ok, due today ok
const c = C.planExpenses(plumber, { project:'Shop', asOf:'2026-12-30', receiptOver:'25', windowDays:'30',
  items:'2026-11-30 | Kim | parts | materials | 25 | cash | no | Job A | no | paid | \n' +
        '2026-12-29 | Lee | hire | equipment | 80 | bank | yes |  | na | due | 2026-12-30' });
ok(c.ready===true && c.missingOver===0 && c.unreimbursedOverdue===0 && c.dueOverdue===0, 'boundaries '+c.flags);
ok(c.missingReceipt===1, 'under-threshold missing counted');
// unreimbursed overdue alone does not close gate; age 31
const d = C.planExpenses(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'2026-11-29 | Kim | parts | materials | 90 | card | yes | Job A | no | paid | ' });
ok(d.ready===true && d.unreimbursedOverdue===1, 'unreimbursed flagged not gating '+d.flags);
// empty
const g = C.planExpenses(plumber, {});
ok(g.ready===false && g.score===0 && g.total===0, 'empty '+g.score);
for (const s of ['business, shop or practice not named','no usable as-of date','no expenses listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad combos: billable+na, reimbursed without billable, due without date, duplicate, future, due before date, zero amount
const h = C.planExpenses(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'2026-12-20 | Lee | x | materials | 100 | card | yes | Job A | na | paid | \n' +
        '2026-12-20 | Lee | x | materials | 100 | card | yes | Job A | na | paid | \n' +
        '2026-12-21 | Mia | y | fuel | 50 | cash | yes |  | yes | due | \n' +
        '2027-01-05 | Ned | z | tools | 0 | bank | yes |  | na | due | 2027-01-01' });
for (const s of ['billable to Job A but reimbursed is na',
                 'reimbursed is yes but nobody is written as billable-to',
                 'status is due but no due date',
                 'same date, vendor, what-for and amount listed twice',
                 'expense date is after the as-of date',
                 'due date is before the expense date',
                 'amount is not a usable amount above zero'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
// csv escaping
const j = C.planExpenses(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'2026-12-29 | "Fix, fast" Co | parts | materials | 100 | card | yes |  | na | paid | ' });
ok(j.ready===true && j.csv.includes('"Fix, fast"'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['expBtn','planExpenses','Expenses &amp; receipts tracker','aria-live'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('expenses &amp; receipts tracker'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Expenses and receipts tracker'), p+' parity');
  ok(t.includes('not tax advice'), p+' honesty');
}
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planExpenses(C.expand(D, C.byId(D,id)), { project:'X', asOf:'2026-12-30',
    items:'2026-12-29 | A | parts | materials | 100 | card | yes |  | na | paid | ' });
  ok(r.ready===true, id+' ready');
}
console.log('expenses: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
