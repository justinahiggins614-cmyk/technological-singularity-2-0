/* Hourly 2026-12-29 00:12: estimate & invoice builder, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planEstimate === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const base = { kind: 'estimate', docNo: 'EST-001', fromName: 'A. Plumber',
  clientName: 'Client', issueDate: '2026-12-29', dueDate: '2027-01-28' };

// labor 285 + materials 685 taxable, permit 75 not; tax 10% on 970 = 97
const a = C.planEstimate(plumber, Object.assign({}, base, { taxPct: 10, lines:
  'Labor | labor | 3 | 95 | yes\nHeater | materials | 1 | 685 | yes\nPermit | other | 1 | 75 | no' }));
ok(a.subtotal === 1045 && a.taxable === 970, 'subtotal/taxable ' + a.subtotal + '/' + a.taxable);
ok(a.tax === 97 && a.total === 1142, 'tax/total ' + a.tax + '/' + a.total);
ok(a.byKind.labor === 285 && a.byKind.materials === 685 && a.byKind.other === 75, 'byKind');
ok(a.ready === true && a.balance === 1142, 'ready/balance');
ok(a.text.includes('VALID UNTIL: 2027-01-28'), 'estimate wording');
ok(a.text.includes('An estimate is not a final bill'), 'estimate honesty');

// discount proportional taxable, deposit, paid, invoice wording
const b = C.planEstimate(plumber, Object.assign({}, base,
  { kind: 'invoice', docNo: 'INV-9', taxPct: 10, discountPct: 10,
    depositPct: 25, paid: 100, lines:
    'Work | labor | 10 | 100 | yes\nFee | other | 1 | 100 | no' }));
// subtotal 1100, discount 110, taxableAfter 900, tax 90, total 1080,
// deposit 270, balance 1080-270-100=710
ok(b.subtotal === 1100 && b.discount === 110 && b.tax === 90 && b.total === 1080,
   'discount math ' + b.discount + '/' + b.tax + '/' + b.total);
ok(b.deposit === 270 && b.balance === 710 && b.ready === true, 'deposit/balance');
ok(b.text.includes('DUE: 2027-01-28') && b.text.includes('BALANCE DUE 710.00'), 'invoice wording');

// flags: unknown kind/taxable, zero qty/price, duplicate, overpaid,
// high tax/discount/deposit, reversed dates, missing fields
const c = C.planEstimate(plumber, { kind: 'invoice', taxPct: 45,
  discountPct: 60, depositPct: 80, paid: 99999,
  issueDate: '2027-02-01', dueDate: '2027-01-01', lines:
  'Thing | mystery | 0 | 0 | maybe\nthing | labor | 1 | 10 | yes' });
ok(c.ready === false, 'not ready');
for (const s of ['kind "mystery" not known', 'taxable value "maybe" not known',
                 'quantity is 0', 'unit price is 0', 'duplicate line',
                 'exceeds the total', 'tax percent 45 looks high',
                 'discount is 60%', 'deposit is 80%',
                 'due date is before the issue date',
                 'no "from" name', 'no client name', 'no document number'])
  ok(c.flags.some(f => f.includes(s)), 'flag: ' + s);

// empty seeds lines, missing dates
const e = C.planEstimate(plumber, {});
ok(e.items.length === 0 && e.total === 0 && e.ready === false, 'empty sanitized');
for (const s of ['no lines entered', 'no valid issue date', 'no valid-until date'])
  ok(e.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(e.text.includes('LINES (add one per line'), 'seed heading');
const e2 = C.planEstimate(plumber, { kind: 'invoice', issueDate: 'not-a-date' });
ok(e2.flags.some(f => f.includes('no valid due date')), 'invoice due flag');
ok(e2.issueDate === '', 'bad date rejected');

// csv + honesty + escaping
const f = C.planEstimate(plumber, Object.assign({}, base, { lines:
  '"Quoted, job" | labor | 2 | 50 | yes' }));
ok(f.csv.startsWith('name,kind,qty,unit_price,amount,taxable'), 'csv header');
ok(f.csv.includes('"""Quoted, job"""'), 'csv escaping ' + f.csv);
ok(f.text.includes('Nothing is sent, filed,'), 'honest nothing sent');
ok(f.text.includes('no rate'), 'no invented rate');
ok(!/fake employees/i.test(f.text.replace('No fake employees', '')), 'no fake employees claim');

// every occupation + product + universal via same shell
let all = 0;
for (const j of D.jobs) {
  const r = C.planEstimate(C.expand(D, j), Object.assign({}, base,
    { lines: 'Work | labor | 1 | 100 | yes' }));
  if (r.total === 100 && r.ready) all++;
}
ok(all === D.jobs.length, 'all occupations ' + all + '/' + D.jobs.length);
const page = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
ok(page.includes('Estimate &amp; invoice') && page.includes('estBtn') &&
   page.includes('planEstimate'), 'page wiring');
const idx = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(idx.includes('estimate &amp; invoice builder'), 'hub mention');
for (const p of ['accessible.txt', 'accessible.html']) {
  const s = fs.readFileSync(path.join(__dirname, '..', 'jobs', p), 'utf8');
  ok(s.includes('Estimate and invoice builder'), p + ' parity');
}
console.log('estimate ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
