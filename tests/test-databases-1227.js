/* Databases wave: every website own database + own database AI +
   database 2.0/original + networked + phone-app linked.
   Justin order 2026-12-27 23:18 EST. */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('FAIL', m); } }
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
const jread = f => JSON.parse(read(f));

const man = jread('databases/databases.json');
ok(man.databases.length === 23, '22 section databases');
ok(man.per_service.jobs.count === 1860 && man.per_service.agents.count === 48, 'per-service counts 1860+48');
for (const d of man.databases) {
  const data = jread('databases/' + d.records_file);
  ok(data.records.length === d.records_count && d.records_count > 0, d.id + ' records file matches manifest');
  ok(d.ai && d.ai.name && d.explorer_2_0.includes('database.html?db=' + d.id) && d.explorer_original.includes('database-original'), d.id + ' AI + original/2.0');
  ok(d.network.registry_capability === 'database-' + d.id && d.network.singularity_solver, d.id + ' networked to Singularity AI');
  const m2 = jread('databases/manifest-' + d.id + '.webmanifest'), mo = jread('databases/manifest-' + d.id + '-original.webmanifest');
  ok(m2.name !== mo.name && m2.start_url !== mo.start_url && m2.display === 'standalone' && m2.icons.length === 2, d.id + ' separate phone apps original/2.0');
}
const jobFiles = fs.readdirSync(path.join(R, 'databases/data/jobs'));
const agentFiles = fs.readdirSync(path.join(R, 'databases/data/agents'));
ok(jobFiles.length === 1860, '1860 per-occupation/product database files: ' + jobFiles.length);
ok(agentFiles.length === 48, '48 per-agent database files');
for (const id of ['plumber', 'computer-chip-maker', 'nothing-maker']) {
  const d = jread('databases/data/jobs/' + id + '.json');
  ok(d.records.length >= 5 && d.ai.name && d.phone_app.name, id + ' own database + AI + phone app');
  ok(JSON.stringify(d).includes('guided'), id + ' guided-fix record');
}
const na = jread('databases/data/agents/nothing-agent.json');
ok(na.records.length >= 4 && na.ai.name, 'nothing agent own database');

const C = require(path.join(R, 'databases/db-core.js'));
ok(C.recordsPath('job:plumber') === 'data/jobs/plumber.json' && C.recordsPath('jobs') === 'data/jobs.json', 'recordsPath');
const jobsDb = jread('databases/data/jobs.json');
const ans = C.answerQuery(jobsDb, jobsDb.records, 'find plumber');
ok(ans.includes('checked 1860 records') && /Plumber/.test(ans) && ans.includes('NOT deployed'), 'database AI checks/pulls, honest cloud label');
const cnt = C.answerQuery(jobsDb, jobsDb.records, 'how many');
ok(cnt.includes('1860 records') && cnt.includes('Reorganized'), 'database AI count + reorganize');
const miss = C.answerQuery(jobsDb, jobsDb.records, 'find zzzqqqnomatch');
ok(miss.includes('named gap') && miss.includes('Solver'), 'database AI miss = named gap + route, no dead end');
const pkg = C.appPackage(jobsDb, '2.0'), pkgo = C.appPackage(jobsDb, 'original');
ok(pkg.name !== pkgo.name && pkg.start_url !== pkgo.start_url, 'separate app package original vs 2.0');

for (const f of ['databases/index.html', 'databases/index-original.html', 'databases/database.html', 'databases/database-original.html', 'databases/accessible.html', 'databases/accessible.txt']) {
  ok(fs.existsSync(path.join(R, f)), f + ' exists');
}
ok(read('databases/index.html').includes('own database AI') && read('databases/database.html').includes('Ask database AI'), 'hub + explorer AI UI');
ok(!/cloud database AI is deployed|vision is deployed/.test(read('databases/index.html') + read('databases/db-core.js')), 'no fake cloud claim');

/* networked: links from sections + templates + solver + registry */
for (const [f, db] of [['jobs/index.html', 'jobs'], ['agents/index.html', 'agents'], ['capabilities/index.html', 'capabilities'], ['activation/index.html', 'activation'], ['ecosystem/index.html', 'ecosystem'], ['container/index.html', 'container'], ['qa/index.html', 'qa'], ['mall/index.html', 'mall'], ['completion/index.html', 'completion'], ['construction-engine/index.html', 'construction-engine']]) {
  ok(read(f).includes('databases/database.html?db=' + db), f + ' links own database');
}
ok(read('jobs/job.html').includes('databases/database.html?db=job:'), 'every job page links own database');
ok(read('agents/agent.html').includes('databases/database.html?db=agent:'), 'every agent page links own database');
ok(read('index.html').includes('databases/') && read('options.html').includes('databases/'), 'homepage + options link databases');
ok(read('abilities.js').includes("'owndb'") && read('abilities.js').includes('databases/databases.json'), 'solver databases route');
const reg = jread('capabilities/capabilities.json');
ok(reg.capabilities.length === 872, 'registry 856 capabilities');
for (const id of ['databases-hub', 'database-ai', 'database-2-0-explorer', 'database-jobs', 'database-nothing']) {
  ok(reg.capabilities.some(c => c.id === id && c.runtime === 'static' && /NOT deployed/.test(c.upgrade)), 'registry ' + id);
}
const Rg = require(path.join(R, 'capabilities/registry.js'));
const cs = Rg.checksum(reg);
ok(cs.total === 24 && cs.all_done && cs.coverage_pct === 100, 'checksum 23/21 bare minimum ' + cs.passed + '/' + cs.total);
for (const id of ['own-database', 'database-ai', 'database-2-0', 'networked', 'phone-app-linked']) {
  ok(cs.rows.some(r => r.id === id && r.pass), 'checksum category ' + id);
}
const bad = JSON.parse(JSON.stringify(reg)); bad.meta.database_ai = false;
ok(!Rg.checksum(bad).all_done, 'checksum fails honestly when database AI missing');
ok(read('sw.js').includes('2.0.23') && read('sw.js').includes('./databases/database.html'), 'SW 2.0.19 + databases assets');
ok(jread('api.json').databases_hub.total === 1931, 'api.json databases hub');
console.log('databases-1227: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
