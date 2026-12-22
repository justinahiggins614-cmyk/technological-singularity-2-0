'use strict';
/* Checker Round 2 regressions (2026-12-21 independent checker):
   1 name scrubbing in the REAL outbound pipeline, 2 Q&A ordering,
   3 clear-all scope, + secondary (ELF disclaimer/sources, generator on
   unknown + accessible patch, dispatcher UI permissions/allowPackage,
   SW error caching + qa-generator precache, metrics success-only).
   Run: node tests/test-checker-round2.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const Brain = require(path.join(root, 'brain.js'));
const R = require(path.join(root, 'completion/round2.js'));
const Core = require(path.join(root, 'completion/core.js'));
const Lookup = require(path.join(root, 'qa/qa-lookup.js'));
const Gen = require(path.join(root, 'qa/qa-generator.js'));
let pass = 0, fail = 0; const fails = [];
function ok(n, c, x) { if (c) pass++; else { fail++; fails.push(n); } console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && x ? ' :: ' + x : '')); }
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

/* ---- 1. name scrubbing: helpers ---- */
const nameProbes = [
  'My name is John Smith, what does he grow in his garden',
  'my name is john smith and I grow tomatoes',
  'what does John Smith grow in his garden',
  'draft a letter to Sam about the schedule',
  'Dear Mary Ann Lee, about the garden',
  'I am John Smith and I like tomatoes',
  "I'm john, tell me about tomatoes",
  'ask Dr. Jane Doe about roses'
];
nameProbes.forEach(p => {
  const t = R.scrubText(p), k = R.scrubKeywords(p).join(' '), b = Brain.keywordsOf(p).join(' ');
  ok('scrubText removes names: ' + p.slice(0, 38),
    !/\b(john|smith|sam|mary|jane|doe)\b|ann lee/i.test(t), t);
  ok('scrubKeywords+keywordsOf send no names: ' + p.slice(0, 38),
    !/john|smith|sam|mary|jane|doe/.test(k + ' ' + b), k + ' | ' + b);
});
ok('lowercase name pair dropped from keywords',
  JSON.stringify(R.scrubKeywords('john smith garden tomatoes')) === JSON.stringify(['garden', 'tomato']));
ok('place/product phrases kept', /New York/.test(R.scrubText('New York garden')) &&
  /North Carolina/.test(R.scrubText('North Carolina laws')));
ok('keywordsOf still exact on old probes',
  JSON.stringify(Brain.keywordsOf('database of cats')) === JSON.stringify(['cat']) &&
  !Brain.keywordsOf('how do I bake sourdough bread').includes('how'));

/* ---- 2. Q&A ordering: all 31 own questions ---- */
const sing = JSON.parse(read('qa/singularity.json')).entries;
let qaCount = 0, directCount = 0;
sing.forEach(e => {
  const route = Lookup.lookupBeforeFallback(sing, e.question);
  if (route.hit) { qaCount++; ok('own question reaches Q&A: ' + e.id, route.hit.entry.id === e.id, route.hit.entry.id); }
  else {
    const r = Brain.createBrain().reply(e.question);
    directCount++;
    const better = (r.kind === 'artifact' && !!r.artifact) ||
      (r.kind === 'math' && /= 96/.test(r.text)) ||
      (r.kind === 'draft' && /Dear Sam/.test(r.text));
    ok('own question direct-better (math/build/draft): ' + e.id + ' ' + r.kind, route.direct && better, r.kind);
  }
});
ok('all 31 own questions reach Q&A or better direct', qaCount + directCount === 31, qaCount + '+' + directCount);
ok('Q&A reach improved from 16/31', qaCount >= 22, String(qaCount));
let route = Lookup.lookupBeforeFallback(sing, 'is my chat privcy here');
ok('typo privcy hits privacy Q&A', !!route.hit && route.hit.entry.id === 'qa-singularity-005');
route = Lookup.lookupBeforeFallback(sing, 'privcy');
ok('bare privcy hits privacy Q&A', !!route.hit && route.hit.entry.id === 'qa-singularity-005');
route = Lookup.lookupBeforeFallback(sing, 'bild a gardn planer');
const bildReply = Brain.createBrain().reply('bild a gardn planer');
ok('typo bild gardn planer = direct build order, builds', route.direct && bildReply.kind === 'artifact', bildReply.kind);
ok('direct math still first', Lookup.isDirectMathOrBuild('12*8') && Lookup.isDirectMathOrBuild('15% of 80'));
ok('honest Q&A miss stays miss', Lookup.lookup(sing, 'zorblaxian flux capacitor warranty') === null);
const app = read('app.js');
ok('app: Q&A lookup before generic fallback in send()',
  app.indexOf('lookupBeforeFallback') > 0 &&
  app.indexOf('lookupBeforeFallback') < app.indexOf('adapter.reply(v, localPath)'));
ok('app: Q&A pre-hit skips pending/awaiting thread state', /!bst\.pendingBuild && !bst\.awaiting/.test(app));
const acc = read('accessible.html');
ok('accessible: Q&A lookup before brain generic reply',
  acc.indexOf('lookupBeforeFallback') > 0 && acc.indexOf('lookupBeforeFallback') < acc.indexOf('brain.reply(q)'));
/* compartments: QA before generic what/about/who/help in all 41 */
const compDirs = fs.readdirSync(path.join(root, 'ecosystem'))
  .filter(d => fs.existsSync(path.join(root, 'ecosystem', d, 'index.html')));
ok('41 compartments present', compDirs.length === 41, String(compDirs.length));
compDirs.forEach(d => {
  const html = read('ecosystem/' + d + '/index.html');
  const qaAt = html.indexOf('lookupBeforeFallback');
  const genericAt = html.indexOf("has(q,'what','about','who','help')");
  const buildAt = html.indexOf("^(make|build|create|generate|add|bild");
  ok('compartment Q&A before generic catch-all: ' + d,
    qaAt > 0 && genericAt > qaAt && buildAt > 0 && buildAt < qaAt);
  ok('compartment clear memory also clears its Q&A patch: ' + d,
    /sing2-qa-patch-v1-/.test(html) && /clearMemory/.test(html));
});

/* ---- 3. clear-all scope ---- */
const st = R.memStorage();
['singularity-v2-history', 'sing2-brain-state-v2', 'sing2-first-task-metrics-v1',
 'sing2-capabilities-v2', 'sing2-cloud-limit', 'sing2-qa-patch-v1-singularity',
 'sing2-qa-patch-v1-elf', 'sing2-qa-patch-v1-signature-math', 'cmp-signature-math',
 'cmp-jah-wiki', 'singularity-v2-theme', 'other-site-key'].forEach(k => st.setItem(k, 'x'));
const cleared = R.clearAllLocalData(st);
ok('clear-all removes QA patches + capabilities + cloud counter + compartments',
  ['sing2-qa-patch-v1-singularity', 'sing2-qa-patch-v1-elf', 'sing2-capabilities-v2',
   'sing2-cloud-limit', 'cmp-signature-math'].every(k => cleared.removed.includes(k)),
  cleared.removed.join(','));
ok('clear-all leaves other sites keys untouched',
  st.getItem('other-site-key') === 'x' && cleared.count === 11, String(cleared.count));
const idx = read('index.html');
ok('clear-all control present + session scope labeled honestly',
  /id="clearAllBtn"/.test(idx) && /Clear ALL Singularity data/.test(idx) &&
  /thread and metrics only/.test(idx) && /clearAllLocalData\(localStorage\)/.test(app));
ok('accessible clear-all control present', /id="clearAllBtn"/.test(acc) && /clearAllLocalData/.test(acc));

/* ---- secondary: ELF disclaimer + sources on all 34 ---- */
const elf = JSON.parse(read('qa/elf.json')).entries;
ok('ELF all 34 carry general-information disclaimer',
  elf.length === 34 && elf.every(e => /general legal information only/i.test(e.answer) &&
    /not a licensed lawyer/i.test(e.answer)));
ok('ELF all 34 cite Law Library + official source (govinfo)',
  elf.every(e => e.sources.some(s => /signature-law-library/.test(s.url)) &&
    e.sources.some(s => /govinfo\.gov/.test(s.url))));
const elfTxt = read('qa/elf.txt');
ok('ELF plain-text edition synced (34 disclaimers)',
  (elfTxt.match(/general legal information only/g) || []).length >= 34 &&
  /govinfo/.test(elfTxt));

/* ---- secondary: generator on unknown + accessible generator/patch ---- */
ok('app generator fires on engage AND unknown',
  /res\.kind === 'engage' \|\| res\.kind === 'unknown'/.test(app));
ok('accessible generator + patch load/export wired',
  /answerWithGenerator/.test(acc) && /loadPatch\(localStorage,'singularity'\)/.test(acc) &&
  /exportPatchBtn/.test(acc) && /exportPatch\('singularity'/.test(acc));
const genEntries = sing.slice(), genStorage = R.memStorage();
const genProfile = { slug: 'singularity', name: 'Singularity 2.0', subject: 'general builder',
  description: 'Chat-first secretary.', tool: 'local rule brain', examples: ['12*8'],
  sources: [{ label: 'Singularity 2.0', url: 'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/' }],
  allowedUrls: ['https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/'] };
const genRes = Gen.answerWithGenerator(genProfile, genEntries,
  'How do I organize a seed library inventory?', Lookup.lookup, genStorage);
ok('on-miss generator still patches+persists', genRes.generated && genRes.patched && genRes.persisted);

/* ---- secondary: dispatcher UI permissions / allowPackage ---- */
const ui = read('completion/ui.js');
ok('dispatcher UI does not overwrite registry permissions',
  !/permissions: \['execute-local'\]/.test(ui) && /registry permissions are preserved/.test(ui));
ok('allowPackage only behind explicit labeled second button',
  (ui.match(/allowPackage: true/g) || []).length === 1 &&
  /Run package locally \(explicit\)/.test(ui) &&
  /dispatcher\.dispatch\(c\.id, \{ need: '12\*8', seed: 'dispatch-test', count: 3 \}\)/.test(ui));
const reg = JSON.parse(read('completion/capabilities.json'));
const disp = R.createDispatcher({ storage: R.memStorage(),
  permissions: ['read-public-index', 'build-local-artifact', 'execute-local'],
  entries: reg.capabilities });
const pkgCap = reg.capabilities.find(c => c.status === 'package');
ok('package capability dispatch distinguished without allowPackage',
  disp.dispatch(pkgCap.id, { need: '12*8' }).state === 'package');
ok('registry permissions preserved in dispatcher',
  JSON.stringify(disp.byId[pkgCap.id].permissions) === JSON.stringify(pkgCap.permissions));

/* ---- secondary: SW ---- */
const sw = read('sw.js');
ok('SW precaches qa-generator', /qa\/qa-generator\.js/.test(sw));
ok('SW never caches errors (200-only put)', /res\.ok && res\.status === 200/.test(sw));
ok('SW cache version bumped', /singularity-v2-2\.0\.\d+/.test(sw));

/* ---- secondary: metrics success-only ---- */
['engage', 'unknown', 'clarify', 'help', 'greeting', 'refused', 'cancelled'].forEach(k =>
  ok('metrics: ' + k + ' is not task success', R.isTaskSuccess({ kind: k }) === false));
['math', 'qa', 'qa-generated', 'draft', 'answer'].forEach(k =>
  ok('metrics: ' + k + ' is task success', R.isTaskSuccess({ kind: k }) === true));
ok('metrics: artifact counts only when tested',
  R.isTaskSuccess({ kind: 'artifact', artifact: { status: { tested: true } } }) === true &&
  R.isTaskSuccess({ kind: 'artifact', artifact: { status: { tested: false } } }) === false);
ok('app metrics gated by isTaskSuccess', /isTaskSuccess\(res\)/.test(app));

/* ---- 1b. real outbound pipeline capture (async) ---- */
(async () => {
  const calls = [];
  const mockFetch = url => {
    calls.push(String(url));
    const u = String(url);
    let body = {};
    if (/api\.json/.test(u)) body = { database_count: 88336, generated: '2026-12-21' };
    else if (/ecosystem\.json/.test(u)) body = { members: [1, 2, 3] };
    else if (/search-db-index/.test(u)) body = { total_databases: 88336, databases: [['garden-planner', 'Garden Planner Database', 'garden planner', 10, 'AI']] };
    else if (/wikipedia/.test(u)) body = { title: 'Garden', extract: 'A garden is a planned space.', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Garden' } } };
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
  };
  const brain = Brain.createBrain();
  const r = await brain.replyAsync('how does John Smith grow garden tomatoes', { fetchFn: mockFetch });
  ok('async pipeline ran (work order)', !!r.text && calls.length >= 3, calls.join(' '));
  ok('no name in any outbound URL (Wikipedia/index pipeline)',
    !/john|smith/i.test(calls.join(' ')), calls.join(' '));
  ok('scrubbed topic keywords still sent', /garden/i.test(calls.join(' ')), calls.join(' '));

  let sent = null;
  const adapter = R.createAdapter2({ mode: 'cloud', endpoint: 'https://example.invalid/chat',
    fetchImpl: (u, opts) => { sent = opts.body; return Promise.resolve({ status: 200, json: () => Promise.resolve({ text: 'ok' }) }); } });
  await adapter.reply('My name is John Smith, email john' + '@' + 'example.com about garden tomatoes', x => 'local:' + x);
  ok('cloud outbound body has no name/email', !/john|smith|example\.com/i.test(sent), sent);

  let sentCore = null;
  const coreAdapter = Core.createAdapter({ mode: 'cloud', endpoint: 'https://example.invalid/chat',
    fetchImpl: (u, opts) => { sentCore = opts.body; return Promise.resolve({ status: 200, json: () => Promise.resolve({ text: 'ok' }) }); } });
  await coreAdapter.reply('My name is John Smith about garden tomatoes', x => 'local:' + x);
  ok('core adapter outbound body has no name', !/john|smith/i.test(sentCore), sentCore);

  console.log('\n' + pass + ' pass, ' + fail + ' fail' + (fails.length ? ' :: ' + fails.join(' | ') : ''));
  process.exit(fail ? 1 : 0);
})();
