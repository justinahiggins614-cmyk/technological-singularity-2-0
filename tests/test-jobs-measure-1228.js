/* Hourly 2026-12-28 20:12: measurement & quantity worksheet, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.measureJob === 'function', 'export');
const painter = C.expand(D, C.byId(D, 'painter') || D.jobs[0]);

const a = C.measureJob(painter, { task: 'Paint bedroom', unit: 'ft', wastePct: 10,
  lines: 'Bedroom walls | wall | 12 | 8 | 0 | 21 | 350 | 32.99\n' +
         'Floor | rect | 12 | 10 | 0 | 0 | 20 | 45.00\n' +
         'Trim run | linear | 44 | 1 | 0 | 0 | 0 | 0' });
ok(a.items[0].gross === 96 && a.items[0].net === 75, 'wall gross/net ' + a.items[0].net);
ok(a.items.map(i => i.units).join() === '1,7,0', 'units ' + a.items.map(i => i.units));
ok(a.totalArea === 195 && a.totalLinear === 44, 'totals ' + a.totalArea + '/' + a.totalLinear);
ok(a.totalCost === 347.99, 'cost ' + a.totalCost);
ok(a.text.includes('195 sq ft = 18.12 sq m'), 'metric area conversion');
ok(a.text.includes('Bedroom walls material | 1 | 0 | 32.99 | unit'), 'paste-ready parts line');
ok(a.flags.some(f => f.includes('no coverage-per-unit')), 'trim no-coverage flag');
ok(!a.flags.some(f => f.includes('duplicate')), 'no false duplicate');

// circle + volume + metric units
const b = C.measureJob(painter, { task: 'x', unit: 'm', wastePct: 0,
  lines: 'Round patio | circle | 10 | 0 | 0 | 0 | 40 | 10\n' +
         'Concrete pad | volume | 2 | 3 | 4 | 0 | 0 | 0' });
ok(b.items[0].net === 78.54 && b.items[0].units === 2, 'circle area/units ' + b.items[0].net);
ok(b.text.includes('circumference 31.42 m'), 'circumference');
ok(b.totalVolume === 24 && b.text.includes('24000 litres'), 'volume litres ' + b.text.match(/Volume:[^\n]*/));
ok(b.flags.some(f => f.includes('no waste')), 'no-waste flag');

// flags: openings exceed, missing dim, duplicate, unknown shape, unpriced, empty
const c = C.measureJob(painter, { task: 'x', unit: 'ft', wastePct: 10,
  lines: 'Wall | wall | 4 | 4 | 0 | 20 | 100 | 0\nwall | blob | 0 | 5 | 0 | 0 | 10 | 5\nDoor | rect | 3 | 7 | 0 | 0 | 100 | 0' });
for (const s of ['openings', 'missing a dimension', 'duplicate line', 'not known', 'no unit cost'])
  ok(c.flags.some(f => f.includes(s)), 'flag: ' + s);
const e = C.measureJob(painter, {});
ok(e.items.length === 0 && e.totalCost === 0 && e.unit === 'ft', 'empty sanitized');
for (const s of ['no task written', 'no lines entered'])
  ok(e.flags.some(f => f.includes(s)), 'flag: ' + s);

// caps / junk
const j = C.measureJob(painter, { task: 'x', unit: 'yards', wastePct: 999,
  lines: 'Thing | rect | abc | -1 | 0 | 0 | xyz | nope' });
ok(j.unit === 'ft' && j.wastePct === 100, 'caps');
ok(j.items[0].gross === 0 && j.items[0].units === 0, 'junk numbers sanitized');

// csv
ok(a.csv.startsWith('name,shape,kind,gross,openings,net,unit,coverage_per_unit,units_to_buy,unit_cost,cost\n'), 'csv header');
ok(a.csv.includes('Floor,rect,area,120,0,120,ft,20,7,45,315'), 'csv row');
const q = C.measureJob(painter, { task: 'x', lines: 'Wall, north | wall | 10 | 8 | 0 | 0 | 100 | 5' });
ok(q.csv.includes('"Wall, north",wall,area,80,0,80,ft,100,1,5,5'), 'csv quoting');

// honesty labels
for (const s of ['MEASUREMENT & QUANTITY WORKSHEET', 'No fake employees',
                 'none are invented here', 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);

// every occupation + product + universal
let badCount = 0;
for (const job of D.jobs) {
  const r = C.measureJob(C.expand(D, job), { task: 'Job', unit: 'ft', wastePct: 10,
    lines: 'Surface | rect | 10 | 10 | 0 | 0 | 50 | 10' });
  if (!r.text.includes(job.title) || r.items[0].units !== 3 || r.totalCost !== 30) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations measure capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.measureJob(C.expand(D, prod), { task: 'Make it', lines: 'Board | rect | 2 | 2 | 0 | 0 | 4 | 5' })
  .text.includes('MEASUREMENT'), 'product measure');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.measureJob(need, { task: 'Weave', lines: 'Mat | rect | 3 | 2 | 0 | 0 | 6 | 4' })
  .text.includes(need.title), 'universal new-need measure');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Measure &amp; quantity — dimensions to buy amounts', 'msrBtn', 'measureJob',
                 'msrCsv', 'none is invented here', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
ok(jobHtml.indexOf('msrBtn') < jobHtml.indexOf('prtBtn'), 'measure before parts on page');
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('measurement &amp; quantity worksheet'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Measurement and quantity worksheet') && tx.includes('paste-ready lines for the parts planner'), f + ' parity');
}
console.log('measure: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
