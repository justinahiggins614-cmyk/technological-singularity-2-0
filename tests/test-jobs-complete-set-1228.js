/* Hourly queue #6 (2026-12-28): complete-set package per occupation.
   Live in-page generator; catalog merge package-only, Justin's call. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.completeSet === 'function', 'completeSet exported');
let bad = 0, total = 0;
for (const j of D.jobs) {
  const e = C.expand(D, j), r = C.completeSet(D, e); total++;
  if (r.components.length < 10) bad++;
  if (!r.text.includes('COMPLETE-SET PACKAGE') || !r.text.includes('No fake employees')) bad++;
  if (!r.text.includes('package-only') || !r.text.includes('not filed')) bad++;
  if (!r.text.includes('DATABASE PAIR') || !r.text.includes('SIG-' + j.id)) bad++;
  const m = JSON.parse(r.json);
  if (m.job !== j.id || m.checksum !== r.checksum || !m.publicRecord || !m.signatureRecord) bad++;
  if (m.publicRecord.tasks.length !== e.tasks.length) bad++;
  if (/hire order|first hires|org chart/i.test(r.text)) bad++;
}
ok(bad === 0, 'all occupations complete-set valid, bad=' + bad);
ok(total === D.total, 'complete-set for every occupation: ' + total);

const a = C.completeSet(D, C.byId(D, 'plumber'));
const b = C.completeSet(D, C.byId(D, 'plumber'));
ok(a.checksum === b.checksum && a.text === b.text, 'deterministic checksum + text');
ok(a.manifest.catalogMerge.includes("Justin's call"), 'catalog merge stays Justin call');
ok(a.text.includes('cloud vision') || a.json.includes('cloudVision'), 'no fake vision label');
const prod = C.completeSet(D, C.byId(D, 'computer-chip-maker'));
ok(prod && prod.text.includes('Computer Chip Maker'), 'product website complete set');
const gen = C.completeSet(D, C.makeNeed(D, 'Drone Roof Inspector', '', 'roofs').job);
ok(gen.text.includes('Drone Roof Inspector'), 'universal new-need complete set same shell');
const sw = C.completeSet(D, C.byId(D, 'frontend-engineer'));
ok(sw.manifest.components.some(c => c.name === 'calculator') &&
   sw.manifest.components.some(c => c.name === 'ai-context'), 'software-first components present');

const job = fs.readFileSync(path.join(__dirname, '..', 'jobs/job.html'), 'utf8');
ok(job.includes('setBtn') && job.includes('completeSet') && job.includes('complete-set.json'), 'job page wires complete set');
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs/index.html'), 'utf8');
ok(hub.includes('Complete-set package for every job'), 'hub wires complete set');
const acc = fs.readFileSync(path.join(__dirname, '..', 'jobs/accessible.html'), 'utf8');
const acct = fs.readFileSync(path.join(__dirname, '..', 'jobs/accessible.txt'), 'utf8');
ok(acc.includes('Complete-set package') && acct.includes('Complete-set package'), 'accessible parity');
console.log('jobs-complete-set-1228: ' + pass + '/' + (pass + fail) + ' (' + total + ' complete-set packages)');
process.exit(fail ? 1 : 0);
