/* Hourly 2026-12-28 09:12: written-quote comparator, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.normalizeQuote === 'function' && typeof C.compareQuotes === 'function', 'exports');
const plumber = C.expand(D, C.byId(D, 'plumber'));

// math: subtotal, tax, total, deposit, balance
const q = C.normalizeQuote({ name: 'A', parts: 200, labor: 300, permitFees: 50, other: 0,
  taxPct: 10, depositPct: 25, warrantyDays: 365, licensed: 'yes', permit: 'included', written: true });
ok(q.subtotal === 550 && q.tax === 55 && q.total === 605, 'total math');
ok(q.depositDue === 151.25 && q.balance === 453.75, 'deposit/balance math');
ok(q.complete === true && q.flags.length === 0, 'complete quote, no flags');

// sanitizing: negatives/NaN/over-100% clamped, enums defaulted, name defaulted
const bad = C.normalizeQuote({ parts: -5, labor: 'x', taxPct: 500, depositPct: -1,
  licensed: 'maybe', permit: '???' }, 1);
ok(bad.parts === 0 && bad.labor === 0 && bad.taxPct === 100 && bad.depositPct === 0, 'numbers clamped');
ok(bad.licensed === 'unknown' && bad.permit === 'unknown' && bad.name === 'Quote 2', 'enums/name defaulted');

// flags name every gap honestly
const gaps = C.normalizeQuote({ name: 'B', labor: 100, depositPct: 80, licensed: 'no',
  permit: 'not-included', written: false });
for (const s of ['not a written estimate', 'not licensed', 'permit fees not included',
                 'no warranty', 'deposit over half'])
  ok(gaps.flags.some(f => f.includes(s)), 'flag: ' + s);
ok(gaps.complete === false, 'gappy quote not complete');
const unk = C.normalizeQuote({ name: 'C', labor: 100, warrantyDays: 30, written: true });
ok(unk.flags.some(f => f.includes('license/insurance not confirmed')) &&
   unk.flags.some(f => f.includes('permit need unknown')), 'unknown flags');

// comparison: cheapest vs lowest complete, median, spread, wide-spread caution
const cmp = C.compareQuotes(plumber, [
  { name: 'Cheap', labor: 400, written: false },
  { name: 'Complete Co', parts: 200, labor: 500, taxPct: 0, warrantyDays: 730,
    licensed: 'yes', permit: 'not-needed', written: true },
  { name: 'Pricey', labor: 2000, warrantyDays: 365, licensed: 'yes', permit: 'included', written: true },
]);
ok(cmp.cheapest.name === 'Cheap' && cmp.bestComplete.name === 'Complete Co', 'cheapest vs best complete');
ok(cmp.median === 700 && cmp.spread === 1600, 'median/spread math');
for (const s of ['QUOTE COMPARISON', 'No fake employees', 'Nothing sent or booked',
                 'no market price', 'lowest entered', 'lowest complete quote',
                 'Median entered total', 'SAME scope', 'BEFORE YOU SIGN OR PAY',
                 'official source', 'emergency services', 'Anonymous of Peace'])
  ok(cmp.text.includes(s), 'text: ' + s);
ok(!/we recommend|best deal is|market rate/i.test(cmp.text), 'no recommendation/market claim');

// empty + single quote honest states
ok(C.compareQuotes(plumber, []).text.includes('No quotes entered yet'), 'empty state');
const one = C.compareQuotes(plumber, [{ name: 'Solo', labor: 900, written: true,
  licensed: 'yes', permit: 'included', warrantyDays: 90 }]);
ok(one.text.includes('Only one priced quote') && one.median === 900 && one.spread === 0, 'single quote state');
ok(C.compareQuotes(plumber, null).rows.length === 0, 'null tolerated');
ok(C.compareQuotes(plumber, Array(20).fill({ labor: 1 })).rows.length === 8, 'cap 8 quotes');

// every occupation + product + universal same shell
let badCount = 0;
for (const j of D.jobs) {
  const r = C.compareQuotes(C.expand(D, j), [{ name: 'X', labor: 100, written: true,
    licensed: 'yes', permit: 'not-needed', warrantyDays: 30 }]);
  if (!r.text.includes(j.title) || r.cheapest.total !== 100) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations quote-compare capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.compareQuotes(C.expand(D, prod), [{ labor: 5 }]).rows.length === 1, 'product compare');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.compareQuotes(need, [{ labor: 5 }]).text.includes(need.title), 'universal new-need compare');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Compare written quotes', 'quoteBtn', 'compareQuotes', 'quoteDownload',
                 'no market price is claimed', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('written-quote comparator'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(t.includes('Quote comparator') && t.includes('no market price claimed'), 'accessible parity ' + f);
}

console.log('jobs-quote-compare: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
