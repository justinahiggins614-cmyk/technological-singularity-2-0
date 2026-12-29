/* Hourly 2026-12-28 21:12: tool & safety-gear readiness / rental-vs-buy planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planTools === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);

const a = C.planTools(plumber, { task: 'Replace faucet', contingencyPct: 10, budget: 100,
  lines: 'Basin wrench | tool | rent | 2 | 8.00 | 24.99 | 20.00 | ok\n' +
         'Safety glasses | safety | own | 0 | 0 | 0 | 0 | ok\n' +
         'Work gloves | safety | buy | 0 | 0 | 9.99 | 0 | ok\n' +
         'Pipe cutter | tool | missing | 2 | 12.00 | 39.99 | 30.00 | ok' });
ok(a.readyNow === 1 && a.planned === 2 && a.blocked === 1, 'states ' + [a.readyNow, a.planned, a.blocked]);
ok(a.readinessPct === 75 && a.canStart === false, 'readiness gate');
ok(a.items[0].rentTotal === 16 && a.items[0].breakEvenDays === 3.1 && a.items[0].cheaper === 'rent', 'rent math');
ok(a.items[3].cost === 24 && a.items[3].depositDue === 30, 'missing uses cheaper option');
ok(a.chosenCost === 49.99 && a.contingency === 5 && a.grandTotal === 54.99, 'totals ' + a.grandTotal);
ok(a.deposits === 50 && a.cashUpFront === 104.99, 'deposits separate from cost');
ok(a.overBudget === false && a.text.includes('within budget'), 'budget ok');
ok(a.flags.some(f => f.includes('Pipe cutter') && f.includes('missing')), 'missing flag');
ok(!a.flags.some(f => f.includes('SAFETY GATE')), 'no false safety gate');

// ready to start + break-even advice both ways
const b = C.planTools(plumber, { task: 'x', contingencyPct: 0, budget: 10,
  lines: 'Ladder | tool | rent | 10 | 15 | 90 | 50 | ok\n' +
         'Drill | tool | buy | 1 | 5 | 200 | 0 | ok\n' +
         'Goggles | safety | borrow | 0 | 0 | 0 | 0 | ok' });
ok(b.canStart === true && b.readinessPct === 100, 'can start when all ready/planned');
ok(b.flags.some(f => f.includes('buying is cheaper')), 'rent-past-break-even flag');
ok(b.flags.some(f => f.includes('renting is cheaper')), 'buy-when-rent-cheaper flag');
ok(b.overBudget === true && b.flags.some(f => f.includes('over budget')), 'over budget flag');

// safety gate: missing + expired safety gear blocks start
const c = C.planTools(plumber, { task: 'x',
  lines: 'Respirator | safety | missing | 1 | 0 | 0 | 0 | ok\n' +
         'Harness | safety | own | 0 | 0 | 0 | 0 | expired\n' +
         'Wrench | tool | own | 0 | 0 | 0 | 0 | check' });
ok(c.blocked === 3 && c.canStart === false, 'safety problems block');
ok(c.flags.filter(f => f.includes('SAFETY GATE')).length >= 1, 'safety gate flag');
ok(c.flags.some(f => f.includes('do not start')), 'do-not-start wording');
ok(c.flags.some(f => f.includes('never improvise safety gear')), 'no-improvise wording');

// no safety gear listed, unknown kind/status/condition, duplicate, unpriced rent/buy
const d = C.planTools(plumber, { task: 'x',
  lines: 'Saw | gadget | rent | 0 | 0 | 0 | 0 | worn\nsaw | tool | buy | 0 | 0 | 0 | 0 | ok\n' +
         'Level | tool | teleport | 1 | 0 | 0 | 0 | ok' });
for (const s of ['no safety gear listed', 'kind "gadget" not known', 'status "teleport" not known',
                 'condition "worn" not known', 'duplicate line', 'no days needed',
                 'no rent-per-day', 'no buy price'])
  ok(d.flags.some(f => f.includes(s)), 'flag: ' + s);

// empty: seeds from the job's own tool list
const e = C.planTools(plumber, {});
ok(e.items.length === 0 && e.grandTotal === 0 && e.canStart === false, 'empty sanitized');
for (const s of ['no task written', 'no lines entered'])
  ok(e.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(e.text.includes("START FROM THIS JOB'S TOOL LIST"), 'seed list heading');
if ((plumber.tools || []).length)
  ok(e.text.includes(plumber.tools[0] + ' | tool | missing'), 'seeded from job tools');

// caps / junk
const j = C.planTools(plumber, { task: 'x', contingencyPct: 999, budget: -5,
  lines: 'Thing | tool | rent | abc | -1 | xyz | nope | ok' });
ok(j.contingencyPct === 100 && j.budget === 0, 'caps');
ok(j.items[0].rentTotal === 0 && j.items[0].cost === 0, 'junk numbers sanitized');

// csv
ok(a.csv.startsWith('name,kind,status,condition,days,rent_per_day,rent_total,buy_price,break_even_days,cheaper,planned_cost,deposit_due,state\n'), 'csv header');
ok(a.csv.includes('Basin wrench,tool,rent,ok,2,8,16,24.99,3.1,rent,16,20,planned'), 'csv row');
const q = C.planTools(plumber, { task: 'x', lines: 'Wrench, adjustable | tool | own | 0 | 0 | 0 | 0 | ok' });
ok(q.csv.includes('"Wrench, adjustable",tool,own,ok,0,0,0,0,,,0,0,ready'), 'csv quoting');

// honesty labels
for (const s of ['TOOL & SAFETY-GEAR PLANNER', 'No fake employees',
                 'Nothing is rented, bought,', 'no shop availability or price',
                 'refundable cash held, kept separate from cost', 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);

// every occupation + product + universal
let badCount = 0;
for (const job of D.jobs) {
  const r = C.planTools(C.expand(D, job), { task: 'Job', contingencyPct: 10,
    lines: 'Main tool | tool | rent | 2 | 10 | 50 | 25 | ok\nSafety gear | safety | own | 0 | 0 | 0 | 0 | ok' });
  if (!r.text.includes(job.title) || r.grandTotal !== 22 || r.deposits !== 25 || !r.canStart) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations tool-plan capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.planTools(C.expand(D, prod), { task: 'Make it', lines: 'Saw | tool | own | 0 | 0 | 0 | 0 | ok\nGlasses | safety | own | 0 | 0 | 0 | 0 | ok' })
  .text.includes('TOOL & SAFETY-GEAR'), 'product tool plan');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.planTools(need, { task: 'Weave', lines: 'Knife | tool | own | 0 | 0 | 0 | 0 | ok\nGloves | safety | own | 0 | 0 | 0 | 0 | ok' })
  .text.includes(need.title), 'universal new-need tool plan');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Tools &amp; safety gear — rent vs buy, ready to start?', 'tolBtn', 'planTools',
                 'tolCsv', 'nothing is rented, bought, reserved, or booked for you', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
ok(jobHtml.indexOf('prtBtn') < jobHtml.indexOf('tolBtn'), 'tools after parts on page');
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('tool &amp; safety-gear planner'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Tool and safety-gear planner') && tx.includes('rent-vs-buy break-even'), f + ' parity');
}
console.log('tools: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
