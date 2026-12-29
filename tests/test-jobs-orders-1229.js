/* Hourly 2026-12-29 14:12: supplier order & delivery tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planSupplierOrders === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { project:'Bathroom refit', asOf:'2026-12-29', dueWithin:'7',
  items:'Supply Co | copper pipe | PO-1 | 2026-12-20 | 2027-01-20 | 20 | 20 | 8.50 | yes\n' +
        'Tool Depot | valves | PO-2 | 2026-12-22 | 2027-01-15 | 10 | 0 | 4 | no' };
const a = C.planSupplierOrders(plumber, full);
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.received===1 && a.onOrder===1 && a.late===0 && a.unknown===0, 'counts '+a.flags);
ok(a.outstandingQty===10 && a.outstandingCost===40 && a.totalCost===210, 'costs');
ok(a.text.includes('ORDERS ON TRACK: yes'), 'ready wording');
ok(a.text.includes('not proof of delivery'), 'honesty');
ok(a.csv.startsWith('supplier,item,order_ref,ordered,expected'), 'csv header');
ok(a.csv.includes('Supply Co,copper pipe,PO-1,2026-12-20,2027-01-20,20,20,0,8.5,0,yes,received'), 'csv row '+a.csv);
// late critical blocks gate
const b = C.planSupplierOrders(plumber, { project:'Job', asOf:'2026-12-29',
  items:'Supply Co | boiler | PO-9 | 2026-12-01 | 2026-12-20 | 1 | 0 | 900 | yes\n' +
        'Depot | screws | PO-10 | 2026-12-28 | 2027-01-10 | 5 | 5 | 2 | no' });
ok(b.late===1 && b.critLate===1 && b.ready===false, 'late gate');
ok(b.flags.some(f=>f.includes('LATE (CRITICAL)') && f.includes('9 day(s) ago')), 'late flag '+b.flags);
ok(b.outstandingCost===900, 'late outstanding');
// partial + due soon, blank window defaults 7
const c = C.planSupplierOrders(plumber, { project:'Job', asOf:'2026-12-29',
  items:'Supply Co | tiles | PO-3 | 2026-12-20 | 2027-01-02 | 40 | 15 | 3 | no\n' +
        'Depot | grout | PO-4 | 2026-12-27 | 2027-01-03 | 6 | 0 | 5 | no' });
ok(c.partial===1 && c.dueSoon===1 && c.ready===true, 'partial/due-soon '+c.flags);
ok(c.flags.some(f=>f.includes('PARTIAL') && f.includes('25 still outstanding')), 'partial flag');
ok(c.flags.some(f=>f.includes('DUE SOON')), 'due soon flag');
ok(c.text.includes('DUE-WITHIN WINDOW: 7'), 'default window');
// over-received flagged, counts as received
const d = C.planSupplierOrders(plumber, { project:'Job', asOf:'2026-12-29',
  items:'Supply Co | elbows | PO-5 | 2026-12-20 | 2026-12-28 | 10 | 12 | 1 | no' });
ok(d.received===1 && d.outstandingQty===0, 'over-received counts');
ok(d.flags.some(f=>f.includes('OVER-RECEIVED')), 'over-received flag');
// unknown: no expected date blocks gate
const e2 = C.planSupplierOrders(plumber, { project:'Job', asOf:'2026-12-29',
  items:'Supply Co | pump | PO-6 | 2026-12-20 | | 2 | 0 | 50 | yes' });
ok(e2.unknown===1 && e2.ready===false, 'unknown gate');
ok(e2.flags.some(f=>f.includes('UNKNOWN')), 'unknown flag');
// empty
const g = C.planSupplierOrders(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['project or place not named','as-of date is not valid','no orders listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values
const h = C.planSupplierOrders(plumber, { project:'Job', asOf:'2026-12-29',
  items:'Supply Co | pipe | PO-7 | 2026-02-30 | 2026-01-01 | 0 | -1 | -5 | maybe\n' +
        'Supply Co | pipe | PO-7 | 2027-06-01 | 2027-05-01 | 2 | 0 | abc | yes\n' +
        ' | | | | | | | | ' });
for (const s of ['ordered date is not valid','qty ordered must be more than zero',
                 'qty received cannot be negative','unit cost cannot be negative',
                 'critical yes/no not written','duplicate supplier + item + order ref',
                 'ordered date is in the future','expected date is before the ordered date',
                 'unit cost is not a number','supplier missing','item missing',
                 'no order ref written'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// late sorted before received
const i = C.planSupplierOrders(plumber, { project:'Job', asOf:'2026-12-29',
  items:'Aaa Co | done thing | PO-A | 2026-12-01 | 2026-12-10 | 1 | 1 | 5 | no\n' +
        'Zzz Co | late thing | PO-Z | 2026-12-01 | 2026-12-10 | 1 | 0 | 5 | no' });
ok(i.text.indexOf('late thing') < i.text.indexOf('done thing'), 'late first');
// csv escaping
const j = C.planSupplierOrders(plumber, { project:'Job', asOf:'2026-12-29',
  items:'Supply "Big", Co | pipe | PO-8 | 2026-12-20 | 2027-01-20 | 2 | 0 | 10 | no' });
ok(j.csv.includes('"Supply ""Big"", Co",pipe'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['ordBtn','planSupplierOrders','Supplier orders &amp; deliveries'])
  ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Supplier order and delivery tracker'), p+' parity');
  ok(t.includes('not proof of delivery'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('supplier order &amp; delivery tracker'), 'hub mention');
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planSupplierOrders(other, full).ready===true, 'any occupation');
console.log('orders: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
