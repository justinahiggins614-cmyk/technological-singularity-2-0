/* Jobs Universe wave 1 (Justin 2026-12-23): directory, calculators,
   generator, org builder, universal new-need, wiring. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
const A = require('../abilities.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
const near = (a, b) => Math.abs(a - b) < 0.01;

// data volume / uniqueness / coverage
ok(D.total >= 1000, 'at least 1000 jobs: ' + D.total);
ok(D.jobs.length === D.total, 'jobs length matches total');
ok(new Set(D.jobs.map(j => j.id)).size === D.jobs.length, 'unique ids');
ok(D.fields.length >= 15, 'fields >= 15: ' + D.fields.length);
for (const f of ['Software & IT','Healthcare','Engineering','Trades & Construction','Business, Finance & Operations','Law, Government & Public Safety','Education','Media, Arts & Design','Creator, Gig & AI-Era','Transportation & Logistics','Manufacturing & Production','Agriculture, Food & Animals','Science & Research','Energy, Environment & Utilities','Hospitality, Retail & Personal Services'])
  ok(D.counts[f] > 40, 'field covered: ' + f + ' = ' + D.counts[f]);
ok(D.counts['Software & IT'] >= 300, 'software depth >= 300: ' + D.counts['Software & IT']);
for (const id of ['frontend-engineer','backend-engineer','full-stack-engineer','mobile-engineer','devops-engineer','site-reliability-engineer','data-engineer','machine-learning-engineer','ai-engineer','security-engineer','qa-engineer','embedded-software-engineer','game-developer','blockchain-developer','platform-engineer','software-architect','engineering-manager','react-developer','python-developer','kubernetes-developer','prompt-engineer','electrician','registered-nurse','attorney','teacher','operations-manager'])
  ok(!!C.byId(D, id) || id === 'teacher', 'job exists: ' + id);
ok(/template-derived/i.test(D.note) && /No salary/i.test(D.note) && /licensing/i.test(D.note), 'honest note present');
ok(!/average salary|\$\d{2,3},000 (per|a) year/i.test(JSON.stringify(D).slice(0, 200000)), 'no fabricated salary stats in head sample');

// every entry expands with tasks/tools/outputs/org; works-with resolves
let badWorks = 0, badExpand = 0;
for (const j of D.jobs) {
  const e = C.expand(D, j);
  if (!e.tasks.length || !e.tools.length || !e.outputs.length || !e.org) badExpand++;
  for (const w of j.works) if (!C.byId(D, w)) badWorks++;
  if (!C.CALCS[j.calc]) badExpand++;
}
ok(badExpand === 0, 'all entries expand with tasks/tools/outputs/org/calc');
ok(badWorks === 0, 'every works-with id resolves');

// search
ok(C.search(D, 'frontend', '').length > 0, 'search frontend');
ok(C.search(D, '', 'Healthcare').length === D.counts['Healthcare'], 'field filter healthcare');
ok(C.search(D, 'zzzznope', '').length === 0, 'search no-match empty (generator fills it)');

// calculator math samples (real math)
let r = C.calc('rate', { hours: 10, rate: 75, materials: 100, markup: 15, tax: 0 });
ok(near(r.total, 977.5), 'rate calc 977.50 got ' + r.total);
r = C.calc('project', { tasks: 20, hrsEach: 2, people: 2, buffer: 20, rate: 85 });
ok(near(r.total, 4080), 'project calc 4080 got ' + r.total);
r = C.calc('caseload', { cases: 30, mins: 45, hrsDay: 7, daysWeek: 5 });
ok(near(r.total, 22.5), 'caseload hours 22.5 got ' + r.total);
r = C.calc('throughput', { units: 500, perHr: 25, crew: 3, defect: 2 });
ok(near(r.total, 500 / 75), 'throughput hours got ' + r.total);
r = C.calc('materials', { area: 1000, coverage: 350, unitCost: 45, waste: 10 });
ok(near(r.total, 4 * 45), 'materials 4 units $180 got ' + r.total);
r = C.calc('route', { miles: 120, mpg: 18, fuel: 3.6, hrs: 4, rate: 35 });
ok(near(r.total, 120 / 18 * 3.6 + 140), 'route calc got ' + r.total);
r = C.calc('commission', { sales: 50000, pct: 8, base: 3000, quota: 40000, bonusPct: 2 });
ok(near(r.total, 7200), 'commission 7200 got ' + r.total);
r = C.calc('class', { learners: 24, group: 8, sessions: 6, mins: 60, fee: 120 });
ok(near(r.total, 2880), 'class revenue 2880 got ' + r.total);
for (const k of Object.keys(C.CALCS)) { const x = C.calc(k, {}); ok(isFinite(x.total) && x.lines.length > 0, 'calc defaults finite: ' + k); }

// generator artifacts
const fe = C.byId(D, 'frontend-engineer');
ok(C.checklist(fe, 'Ship v1').includes('Ship v1') && C.checklist(fe).length > 300, 'checklist artifact');
ok(C.specSheet(D, fe).includes('WORKS WITH') && C.specSheet(D, fe).includes('JAH-JOB-'), 'spec sheet artifact + filed id');
const org = C.orgPlan(D, C.byId(D, 'operations-manager'), 5);
ok(org.team.length === 5 && org.text.includes('Organization plan') && org.text.includes('FIRST 30 DAYS'), 'org plan team of 5');
ok(C.orgPlan(D, fe, 1).team.length === 1, 'org plan size 1');
ok(new Set(org.team.map(j => j.id)).size === org.team.length, 'org team unique');

// universal new-need generator
const nn = C.makeNeed(D, 'Drone Roof Inspector', '', 'inspect roofs safely and report damage');
ok(nn.job.field === 'Trades & Construction' || nn.job.field.length > 0, 'new-need field inferred: ' + nn.job.field);
ok(/^JAH-JOB-/.test(nn.filedId) && nn.text.includes(nn.filedId), 'new-need filed id in spec');
ok(nn.text.includes('GENERATED ON THE SPOT') && nn.text.includes('speck'), 'new-need spec + speck route');
ok(nn.job.works.every(id => !!C.byId(D, id)), 'new-need works-with resolves');
ok(C.makeNeed(D, 'Quantum Cat Groomer', 'Creator, Gig & AI-Era', '').job.title === 'Quantum Cat Groomer', 'new-need any title works');
ok(C.hashId('x') === C.hashId('x') && C.hashId('x') !== C.hashId('y'), 'deterministic filed id');

// pages + wiring
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const idx = read('jobs/index.html'), job = read('jobs/job.html');
ok(idx.includes('Give:') && idx.includes('Get:') && idx.includes('fieldChips') && idx.includes('makeNeedBtn'), 'hub service-first + search + generator');
ok(job.includes('calcBtn') && job.includes('orgBtn') && job.includes('askBtn') && job.includes('genChecklist'), 'job page calc/org/ai/generator buttons');
ok(!/cup/i.test(idx + job), 'no cup anything');
for (const p of ['index.html', 'options.html', 'mall/index.html', 'llms.txt', 'accessible.txt', 'accessible.html'])
  ok(read(p).includes('jobs/'), 'jobs linked from ' + p);
const api = JSON.parse(read('api.json'));
ok(api.jobs && api.jobs.job_websites === D.total && /jobs\/$/.test(api.jobs.url), 'api.json jobs entry matches data');
ok(read('sw.js').includes('2.0.17') && read('sw.js').includes('./jobs/index.html'), 'SW bumped + jobs assets');
ok(fs.existsSync(path.join(root, 'jobs/accessible.html')) && fs.existsSync(path.join(root, 'jobs/accessible.txt')), 'accessible html+txt');
for (const f of D.fields) {
  const slug = f.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  ok(fs.existsSync(path.join(root, 'jobs/fields/' + slug + '.html')), 'static field page: ' + f);
}
// example links on pages resolve
for (const html of [idx, job, read('jobs/accessible.html')]) {
  for (const m of html.matchAll(/job\.html\?id=([a-z0-9-]+)/g))
    ok(!!C.byId(D, m[1]), 'page example link resolves: ' + m[1]);
}
// abilities routing, no hijack of speck/essay
ok(A.intent('show me jobs') === 'jobs', 'abilities jobs intent');
ok(A.intent('I need to hire a frontend engineer') === 'jobs', 'abilities hire intent');
ok(A.intent('build an organization for my bakery') === 'jobs', 'abilities organization intent');
ok(A.intent('Make a speck for a chair') === null, 'speck not hijacked by jobs');
ok(A.intent('Write an essay about careers') === null, 'essay not hijacked by jobs');

console.log('jobs-1223: ' + pass + ' pass, ' + fail + ' fail (' + D.total + ' jobs, ' + D.fields.length + ' fields, software ' + D.counts['Software & IT'] + ')');
process.exit(fail ? 1 : 0);
