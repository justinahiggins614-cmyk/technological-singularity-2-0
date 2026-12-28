/* Hourly queue #7/#8/#9 (2026-12-28): depth profile per occupation,
   emerging-jobs watch, plain-language/Spanish, screen-reader pass. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.depthProfile === 'function' && typeof C.plainSummary === 'function' && Array.isArray(C.EMERGING), 'exports');
let bad = 0, total = 0;
for (const j of D.jobs) {
  const e = C.expand(D, j), t = C.depthProfile(D, e); total++;
  for (const s of ['DEPTH PROFILE', 'A WORKING DAY', 'QUALITY CHECKS', 'FAILURE MODES', 'ENTRY PATH',
                   'RESEARCH CHECKLIST', 'No fake employees', 'No salary', 'official'])
    if (!t.includes(s)) bad++;
  if (/hire order|first hires|org chart/i.test(t)) bad++;
  const en = C.plainSummary(e, 'en'), es = C.plainSummary(e, 'es');
  if (!en.includes('plain-language') || !en.includes('stays on your phone')) bad++;
  if (!es.includes('lenguaje sencillo') || !es.includes('gratis') || !es.includes('licencia')) bad++;
}
ok(bad === 0, 'all occupations depth+plain valid, bad=' + bad);
ok(total === D.total, 'depth for every occupation: ' + total);
ok(C.depthProfile(D, C.byId(D, 'plumber')) === C.depthProfile(D, C.byId(D, 'plumber')), 'deterministic');
ok(C.depthProfile(D, C.byId(D, 'computer-chip-maker')).includes('Computer Chip Maker'), 'product depth');
ok(C.depthProfile(D, C.makeNeed(D, 'Drone Roof Inspector', '', 'roofs').job).includes('Drone Roof Inspector'), 'universal depth same shell');

ok(C.EMERGING.length >= 30, 'emerging watch size ' + C.EMERGING.length);
const titles = new Set(D.jobs.map(j => j.title.toLowerCase()));
let ebad = 0; const seen = new Set();
for (const e of C.EMERGING) {
  if (seen.has(e.title) || titles.has(e.title.toLowerCase())) ebad++;
  seen.add(e.title);
  if (!e.href.startsWith('job.html?need=') || !e.generated || !e.about) ebad++;
  const gen = C.makeNeed(D, e.title, e.field, e.about);
  if (!gen.job || !C.depthProfile(D, gen.job).includes(e.title)) ebad++;
}
ok(ebad === 0, 'emerging all new, generated same shell, ebad=' + ebad);
for (const f of ['Creator, Gig & AI-Era', 'Energy, Environment & Utilities', 'Science & Research', 'Healthcare'])
  ok(C.EMERGING.some(e => e.field === f), 'emerging covers ' + f);

const job = fs.readFileSync(path.join(__dirname, '..', 'jobs/job.html'), 'utf8');
ok(job.includes('depthBtn') && job.includes('plainEsBtn') && job.includes('depthProfile') && job.includes('plainSummary'), 'job page wires depth/plain');
ok(job.includes('class="skip"') && job.includes('aria-live="polite"') && job.includes(':focus-visible'), 'job screen-reader pass');
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs/index.html'), 'utf8');
ok(hub.includes('Emerging-jobs watch') && hub.includes('emergingList') && hub.includes('C.EMERGING'), 'hub wires emerging');
ok(hub.includes('class="skip"') && hub.includes('id="main"'), 'hub screen-reader pass');
const acc = fs.readFileSync(path.join(__dirname, '..', 'jobs/accessible.html'), 'utf8');
const acct = fs.readFileSync(path.join(__dirname, '..', 'jobs/accessible.txt'), 'utf8');
ok(acc.includes('Depth + emerging') && acct.includes('Depth + emerging'), 'accessible parity');
console.log('jobs-depth-emerging-plain-1228: ' + pass + '/' + (pass + fail) +
  ' (' + total + ' depth profiles, ' + C.EMERGING.length + ' emerging)');
process.exit(fail ? 1 : 0);
