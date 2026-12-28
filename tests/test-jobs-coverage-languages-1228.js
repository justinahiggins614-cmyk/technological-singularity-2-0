/* Hourly 2026-12-28 06:12: coverage audit + website-types map +
   plain summaries fr/pt/de beside en/es. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.coverageAudit === 'function' && typeof C.jobCoverageMap === 'function' &&
   Array.isArray(C.WEBSITE_TYPES), 'exports');
const a = C.coverageAudit(D);
ok(a.counts.occupations === D.total && a.counts.fields === 18, 'occupations/fields ' + JSON.stringify(a.counts));
ok(a.counts.specialties === 10094 && a.counts.taskServices === 9290, 'specialty/task counts cross-check prior claims');
ok(a.counts.industryPages === a.counts.occupations * a.counts.industries, 'industry math');
ok(Object.values(a.byField).reduce((x, y) => x + y, 0) === a.counts.occupations, 'byField sums to occupations');
for (const s of ['COVERAGE AUDIT', 'FIELDS > FAMILIES', 'WEBSITE TYPES', 'HONEST GAPS',
                 "Justin's call", 'No fake employees', 'en/es/fr/pt/de'])
  ok(a.text.includes(s), 'audit text: ' + s);
ok(!/hire order|first hires|org chart/i.test(a.text), 'no fake-employee framing in audit');
ok(C.WEBSITE_TYPES.length >= 10 &&
   ['service','product','calculator','generator','database','ai','organization','accessible','app','speck','original','universal']
     .every(t => C.WEBSITE_TYPES.some(w => w[0] === t)), 'all website types mapped');
ok(C.coverageAudit(D).text === a.text, 'audit deterministic');

let bad = 0;
for (const j of D.jobs) {
  const e = C.expand(D, j), m = C.jobCoverageMap(D, e);
  for (const s of ['COVERAGE MAP', e.field, e.family, 'Specialties', 'Task mini-services',
                   'Industry verticals', 'WEBSITE TYPES', 'en/es/fr/pt/de'])
    if (!m.includes(s)) bad++;
  const fr = C.plainSummary(e, 'fr'), pt = C.plainSummary(e, 'pt'), de = C.plainSummary(e, 'de');
  if (!fr.includes('gratuit') || !fr.includes('faux employés') || !fr.includes('licence')) bad++;
  if (!pt.includes('gratuito') || !pt.includes('funcionários falsos') || !pt.includes('licença')) bad++;
  if (!de.includes('kostenlos') || !de.includes('falschen Mitarbeiter') || !de.includes('Lizenz')) bad++;
}
ok(bad === 0, 'all occupations coverage map + fr/pt/de valid, bad=' + bad);
ok(C.jobCoverageMap(D, C.byId(D, 'computer-chip-maker')).includes('Computer Chip Maker'), 'product coverage map');
ok(C.plainSummary(C.makeNeed(D, 'Drone Roof Inspector', '', 'roofs').job, 'fr').includes('Drone Roof Inspector'),
   'universal fr same shell');

const job = fs.readFileSync(path.join(__dirname, '..', 'jobs/job.html'), 'utf8');
ok(job.includes('plainFrBtn') && job.includes('plainPtBtn') && job.includes('plainDeBtn') &&
   job.includes('coverMapBtn') && job.includes('jobCoverageMap'), 'job page wires languages + map');
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs/index.html'), 'utf8');
ok(hub.includes('Coverage audit') && hub.includes('auditBtn') && hub.includes('C.coverageAudit'), 'hub wires audit');
const acc = fs.readFileSync(path.join(__dirname, '..', 'jobs/accessible.html'), 'utf8');
const acct = fs.readFileSync(path.join(__dirname, '..', 'jobs/accessible.txt'), 'utf8');
ok(acc.includes('Coverage audit + languages') && acct.includes('Coverage audit + languages'), 'accessible parity');
console.log('jobs-coverage-languages-1228: ' + pass + '/' + (pass + fail) +
  ' (' + a.counts.occupations + ' occupations, ' + a.counts.families + ' families, ' +
  a.counts.websiteTypes + ' website types, 5 languages)');
process.exit(fail ? 1 : 0);
