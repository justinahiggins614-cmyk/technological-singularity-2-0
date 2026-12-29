/* Hourly 2026-12-29 09:12: inventory, stock & reorder planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planInventory === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { place:'Truck 1', asOf:'2026-12-29',
  items:'Pipe tape | 10 | 4 | 12 | 0.5 | 1.25 |  | yes\n' +
        'Gloves | 20 | 5 | 20 | 2 | 0.40 | 2027-06-01 | no' };
const a = C.planInventory(plumber, full);
ok(a.stocked===true && a.score===100, 'full stocked '+a.score+' '+a.flags);
ok(a.out===0 && a.low===0 && a.ok===2 && a.unknown===0, 'counts');
ok(a.stockValue===20.5, 'stock value '+a.stockValue);
ok(a.orderUnits===0 && a.reorderCost===0, 'no reorder');
ok(a.text.includes('STOCKED: yes'), 'stocked wording');
ok(a.text.includes('nothing is ordered for you'), 'honesty');
ok(a.text.includes('about 20 day(s) of stock left'), 'days left');
ok(a.csv.startsWith('item,on_hand,reorder_at,target_stock'), 'csv header');
ok(a.csv.includes('Pipe tape,10,4,12,0.5,1.25,,yes,ok,20,0'), 'csv row '+a.csv);
// out critical first, order qty to target, gate closed
const b = C.planInventory(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Gloves | 20 | 5 | 20 | 2 | 0.40 |  | no\n' +
        'Flux | 0 | 2 | 6 | 0.25 | 3.00 |  | yes\n' +
        'Tape | 3 | 4 | 12 | 1 | 1.00 |  | no' });
ok(b.out===1 && b.low===1 && b.stocked===false, 'out/low gate');
ok(b.orderUnits===15, 'order units '+b.orderUnits); // 6 + 9
ok(b.reorderCost===27, 'reorder cost '+b.reorderCost); // 6*3 + 9*1
ok(b.flags.some(f=>f.includes('CRITICAL item OUT of stock')), 'critical out flag');
ok(b.text.indexOf('Flux') < b.text.indexOf('Tape') &&
   b.text.indexOf('Tape') < b.text.indexOf('Gloves'), 'out, low, ok order');
// expired blocks gate even when counts ok
const c = C.planInventory(plumber, Object.assign({}, full,
  { items:'Sealant | 8 | 2 | 8 | 0.1 | 5 | 2026-12-01 | no' }));
ok(c.expired===1 && c.stocked===false, 'expired gate');
ok(c.flags.some(f=>f.includes('EXPIRED 28 day(s) ago')), 'expired flag '+c.flags);
// empty
const e = C.planInventory(plumber, {});
ok(e.stocked===false && e.score===0, 'empty '+e.score);
for (const s of ['stock place not named','no as-of date','no items listed'])
  ok(e.flags.some(f=>f.includes(s)), 'flag: '+s);
// bad numbers, duplicates, target<reorder, bad expiry, bad critical, negative
const f = C.planInventory(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Tape | x | 4 | 2 | -1 | -5 | 2026-13-01 | maybe\n' +
        'Tape | -2 | 4 | 12 | 1 | 1 |  | no' });
for (const s of ['duplicate item','on-hand count missing','target stock is below reorder-at',
                 'use per day is negative','unit cost is negative',
                 'expiry date is not valid','critical must be yes or no',
                 'on-hand count is negative'])
  ok(f.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(f.stocked===false && f.unknown===1, 'unknown blocks');
// invalid calendar as-of rejected
const g = C.planInventory(plumber, Object.assign({}, full, { asOf:'2026-02-30' }));
ok(g.stocked===false && g.flags.some(x=>x.includes('not a valid')), 'invalid calendar date');
// low without target: no order qty, flag
const h = C.planInventory(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Tape | 1 | 4 |  | 1 | 1 |  | no' });
ok(h.low===1 && h.orderUnits===0 &&
   h.flags.some(x=>x.includes('no target stock written')), 'low no target');
// csv escaping
const i = C.planInventory(plumber, { place:'Shop', asOf:'2026-12-29',
  items:'Tape "pro", wide | 5 | 2 | 5 | 1 | 1 |  | no' });
ok(i.csv.includes('"Tape ""pro"", wide",5,2,5'), 'csv escaping '+i.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['invBtn','planInventory','Inventory, stock &amp; reorder'])
  ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Inventory, stock and reorder planner'), p+' parity');
  ok(t.includes('nothing is ordered for you'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('inventory, stock &amp; reorder planner'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planInventory(other, full).stocked===true, 'any occupation');
console.log('inventory: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
