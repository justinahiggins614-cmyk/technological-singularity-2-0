/* Hourly 2026-12-28 19:12: parts & materials planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planParts === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber'));

// 1 faucet (10% waste rounds to 0 spares), 2 lines have 1, tape covered, 20 tile +2 spares
const a = C.planParts(plumber, { task: 'Replace faucet', wastePct: 10, taxPct: 7, budget: 200,
  items: 'Faucet | 1 | 0 | 89.99 | each\nSupply line | 2 | 1 | 12.50 | each\n' +
         'Plumber tape | 1 | 1 | 2.00 | roll\nTile | 20 | 0 | 3 | each' });
ok(a.items.map(i => i.buy).join() === '1,1,0,22', 'buy quantities ' + a.items.map(i => i.buy));
ok(a.buyCount === 3 && a.coveredCount === 1, 'buy/covered counts');
ok(a.subtotal === 168.49 && a.tax === 11.79 && a.total === 180.28, 'money math ' + a.total);
ok(a.haveValue === 14.5, 'have value');
ok(a.overBudget === false && a.flags.length === 0, 'clean plan no flags: ' + a.flags.join('|'));
ok(a.text.includes('Shut off the water'), 'trade safety line');
ok(a.text.includes('ONE-TRIP SHOPPING LIST') && a.text.includes('under by 19.72'), 'list + budget line');

// over budget, duplicate, unpriced, zero-qty, no waste, empty
const b = C.planParts(plumber, { task: 'x', wastePct: 0, budget: 50,
  items: 'Pipe | 2 | 0 | 40 | each\npipe | 1 | 0 | 40 | each\nValve | 1 | 0 | 0 | each\nMystery | 0 | 0 | 5 | each' });
ok(b.overBudget === true, 'over budget');
for (const s of ['over budget by', 'duplicate item', 'no unit cost', 'no needed quantity', 'no waste'])
  ok(b.flags.some(f => f.includes(s)), 'flag: ' + s);
const e = C.planParts(plumber, {});
ok(e.items.length === 0 && e.total === 0, 'empty sanitized');
for (const s of ['no task written', 'no items entered'])
  ok(e.flags.some(f => f.includes(s)), 'flag: ' + s);
const all = C.planParts(plumber, { task: 'x', wastePct: 10, items: 'Tape | 1 | 2 | 2 | roll' });
ok(all.buyCount === 0 && all.flags.some(f => f.includes('already on hand')), 'all covered flag');

// csv: header, rows, quoting
ok(a.csv.startsWith('name,needed,have,buy,unit,unit_cost,line_cost\n'), 'csv header');
ok(a.csv.includes('Tile,20,0,22,each,3,66'), 'csv row');
const q = C.planParts(plumber, { task: 'x', items: 'Pipe, copper | 1 | 0 | 9 | each' });
ok(q.csv.includes('"Pipe, copper",1,0,1,each,9,9'), 'csv quoting');

// caps / junk numbers
const j = C.planParts(plumber, { task: 'x', wastePct: 999, taxPct: 999, budget: -5,
  items: 'Thing | abc | -1 | xyz | each' });
ok(j.wastePct === 100 && j.taxPct === 50 && j.budget === 0, 'caps');
ok(j.items[0].needed === 0 && j.items[0].buy === 0, 'junk numbers sanitized');

// honesty labels
for (const s of ['PARTS & MATERIALS PLAN', 'No fake employees', 'nothing',
                 'is ordered for you', 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);

// every occupation + product + universal
let badCount = 0;
for (const job of D.jobs) {
  const r = C.planParts(C.expand(D, job), { task: 'Job', wastePct: 10,
    items: 'Part | 2 | 1 | 10 | each' });
  if (!r.text.includes(job.title) || r.total !== 10 || r.buyCount !== 1) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations parts capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.planParts(C.expand(D, prod), { task: 'Make it', items: 'Chip | 1 | 0 | 5 | each' })
  .text.includes('PARTS'), 'product parts');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.planParts(need, { task: 'Weave', items: 'Reed | 10 | 0 | 1 | bundle' })
  .text.includes(need.title), 'universal new-need parts');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Parts &amp; materials — one-trip buy list', 'prtBtn', 'planParts',
                 'prtCsv', 'nothing is ordered for you', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('parts &amp; materials planner'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Parts and materials planner') && tx.includes('one-trip shopping list'), f + ' parity');
}
console.log('parts: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
