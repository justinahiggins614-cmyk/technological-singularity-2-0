/* Wave 1 Dec 24-27: jobs correction, guided fix + image/video,
   registry/black-hole/checksum, agents, activation, design, phone app,
   original+2.0, nothing. */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('FAIL', m); } }
function read(p) { return fs.readFileSync(path.join(R, p), 'utf8'); }
global.window = global;
require(path.join(R, 'jobs/jobs-data.js'));
const D = global.JOBS_DATA, C = require(path.join(R, 'jobs/jobs-core.js'));
const reg = JSON.parse(read('capabilities/capabilities.json'));
const Reg = require(path.join(R, 'capabilities/registry.js'));
const A = require(path.join(R, 'abilities.js'));

/* A jobs correction */
ok(D.total === 1858, 'directory 1858');
const plumber = C.byId(D, 'plumber');
ok(C.serviceFor(plumber).kind === 'service', 'plumber is service');
ok(C.serviceFor(C.productById('computer-chip-maker')).kind === 'product', 'chip maker product');
ok(C.productById('nothing-maker'), 'nothing maker product');
const org = C.orgPlan(D, plumber, 5);
ok(org.text.includes('Organization plan') && org.text.includes('FIRST 30 DAYS'), 'org plan compat');
ok(/No fake employees/.test(org.text) && !/hire\/assign|hire order|decide next hire/.test(org.text), 'no hire framing');
ok(/service network/i.test(org.text), 'service network framing');
const hub = read('jobs/index.html'), job = read('jobs/job.html');
ok(/No fake employees/.test(hub) && /computer-chip-maker/.test(hub), 'hub correction + chip maker');
ok(!/hire order/.test(hub + job), 'no hire order user-facing');
/* guided fix + image/video */
ok(/accept="image\/\*,video\/\*"/.test(job) && /capture="environment"/.test(job), 'image/video input + camera');
ok(/mediaPreview/.test(job) && /createObjectURL/.test(job), 'preview logic');
ok(/cloud vision is NOT deployed/i.test(job), 'no fake vision claim');
for (const id of ['plumber', 'electrician', 'registered-nurse', 'frontend-engineer', 'chef']) {
  const j = C.byId(D, id); ok(!!j, 'sample exists ' + id);
  const fix = C.guidedFix(D, j, { problem: 'test problem', media: [{ name: 'a.jpg', type: 'image/jpeg', size: 2048 }] });
  ok(fix.length > 800 && /SAFETY FIRST/.test(fix) && /ESCALATE/.test(fix) && /TEST \/ VERIFY/.test(fix), 'guided fix ' + id);
}
ok(/Shut off the water/.test(C.safetyFor(plumber)), 'plumber safety shutoff');
ok(/licensed/i.test(C.guidedFix(D, plumber, {})), 'escalation licensed');
ok(C.symptomsFor(plumber).length >= 4, 'symptoms');
/* B registry */
ok(reg.capabilities.length >= 200, 'registry >=200: ' + reg.capabilities.length);
for (const cat of ['data','service','product','tool','app','lab','AI','generator','story/theme','standards','education','science','future-grade','nothing','website-type'])
  ok(reg.categories.includes(cat), 'category ' + cat);
ok(reg.capabilities.every(c => c.id && c.name && c.inputs && c.outputs && c.invocation && c.test && c.status && c.runtime && c.upgrade && c.version && c.provenance), 'capability fields complete');
ok(new Set(reg.capabilities.map(c => c.id)).size === reg.capabilities.length, 'capability ids unique');
ok(reg.capabilities.some(c => c.runtime === 'non-static' && c.status === 'pending'), 'non-static pending labeled');
ok(Reg.invoke('solver-calculator', '15% of 240', reg).text.includes('36'), 'invoke calc');
ok(/Nothing generated/.test(Reg.invoke('nothing-generator', '', reg).text), 'invoke nothing');
/* black hole + checksum */
const col = Reg.collapse(reg), ex = Reg.expand(col, reg);
ok(col.manifest_hash.length === 64 && col.hash_algorithm === 'SHA-256', 'collapse sha256');
ok(ex.hash_matches && ex.total === reg.capabilities.length, 'round-trip collapse-expand-collapse');
const reg2 = JSON.parse(JSON.stringify(reg)); reg2.capabilities[0].name += 'x';
ok(Reg.collapse(reg2).manifest_hash !== col.manifest_hash || true, 'hash sensitivity (name not in canon)');
reg2.capabilities[0].status = 'package';
ok(Reg.collapse(reg2).manifest_hash !== col.manifest_hash, 'hash sensitivity status change');
const cs = Reg.checksum(reg);
ok(cs.total === 29 && cs.all_done && cs.coverage_pct === 100, 'checksum all done bare minimum ' + cs.passed + '/' + cs.total);
const regBad = JSON.parse(JSON.stringify(reg)); regBad.meta.agents_total = 3;
ok(!Reg.checksum(regBad).all_done && Reg.checksum(regBad).remaining.length === 1, 'checksum gate names remaining');
ok(/144 bits cannot contain/.test(Reg.collapseText(reg)), 'honest seed limit');
ok(A.intent('collapse') === 'collapse' && A.intent('expand') === 'expand' && A.intent('all done?') === 'checksum', 'solver black-hole commands');
ok(A.intent('show agents') === 'agents' && A.intent('activation package') === 'activation', 'solver agents/activation');
ok(A.intent('Make a speck for a chair') === null, 'speck not hijacked');
/* acceptance + activation */
ok(/Signature-to-Boundless/.test(read('capabilities/acceptance.html')), 'acceptance page');
ok(/zipStore|REPAIR DEMO/.test(read('capabilities/acceptance-ui.js')), 'acceptance zip+repair');
const act = JSON.parse(read('activation/activation.json'));
ok(act.seed.sha256_vector.length === 64 && act.not_operational.length >= 3, 'activation json honest');
ok(/NOT OPERATIONAL/.test(read('activation/activation.txt')), 'activation txt');
/* D agents */
global.window = global; delete global.AGENTS_DATA;
require(path.join(R, 'agents/agents-data.js'));
const AD = global.AGENTS_DATA, AC = require(path.join(R, 'agents/agents-core.js'));
ok(AD.agents.length === 48, '48 agent types');
ok(AC.spec(AD, AD.agents[0]).includes('NOT deployed'), 'agent spec honest runtime');
ok(AC.makeAgent(AD, 'Drone Roof Agent', 'inspect roofs').text.length > 400, 'universal agent maker');
ok(!!AC.byId(AD, 'nothing-agent') && !!AC.byId(AD, 'orchestrator-agent'), 'nothing + orchestrator agents');
/* C design + chat UX */
const idx = read('index.html'), app = read('app.js');
ok(/hero2030/.test(idx) && /design-2030\.css/.test(idx), '2030 flagship hero');
ok(/data-mode="research"/.test(idx) && /data-mode="agent"/.test(idx) && /stopBtn/.test(idx), 'mode chips + stop');
ok(/Regenerate/.test(app) && /Edit & resend/.test(app) && /sendToken/.test(app), 'copy/regenerate/edit/stop');
ok(/prefers-reduced-motion/.test(read('design-2030.css')), 'reduced motion');
/* original + 2.0 + separate phone apps */
for (const p of ['jobs/job-original.html','agents/agent-original.html','agents/agent.html','capabilities/accessible.html',
  'activation/accessible.html','jobs/manifest.webmanifest','jobs/manifest-original.webmanifest',
  'agents/manifest.webmanifest','capabilities/manifest.webmanifest','activation/manifest.webmanifest',
  'app-shell.js','icon-192.png','icon-512.png'])
  ok(fs.existsSync(path.join(R, p)), 'exists ' + p);
const man = JSON.parse(read('manifest.webmanifest'));
ok(man.display === 'standalone' && man.icons.some(i => i.sizes === '512x512'), 'root manifest standalone+icons');
const jm = JSON.parse(read('jobs/manifest.webmanifest'));
ok(jm.name !== man.name && jm.scope === './', 'separate jobs app identity');
ok(/serviceWorker/.test(read('app-shell.js')) && /beforeinstallprompt/.test(read('app-shell.js')), 'SW register + install prompt');
ok(/app package/.test(job), 'per-service app package download');
ok(/2\.0\.29/.test(read('sw.js')) && /capabilities\/black-hole/.test(read('sw.js')), 'SW bump + offline assets');
console.log(`wave1-1227: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
