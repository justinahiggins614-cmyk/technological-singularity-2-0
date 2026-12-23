// 2026-12-23 Justin-approved fix: artifact Download/Copy/Zip must work
// after any artifact (speck/build/package), and secret-shaped values
// must be redacted BEFORE history storage/display, with key-safety
// guidance routing. Fake secrets invented here; asserted absent, never
// printed. Normal math/code/prompts must pass through intact.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const brain = require(path.join(root, 'brain.js'));
const R2 = require(path.join(root, 'completion', 'round2.js'));
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }
const noFetch = () => Promise.reject(new Error('offline'));

(async () => {
  /* ---- 1. Artifact end-to-end (speck) ---- */
  const r = brain.createBrain().reply('Make a speck for a solar water pump');
  ok('speck reply has artifact', !!r.artifact);
  ok('artifact text non-empty (download payload)', !!(r.artifact && r.artifact.text && r.artifact.text.length > 500));
  ok('artifact text is the spec', /FULL SPECIFICATION/i.test(r.artifact.text) && /solar water pump/i.test(r.artifact.text));
  const pkg = R2.buildSubjectPackage(r.artifact.need || r.artifact.title, { runTests: false });
  const report = R2.runArtifactTests(pkg);
  ok('artifact purpose tests run', report.total > 0 && report.passed === report.total);
  const zip = R2.packageZip(pkg);
  ok('package zip valid header', zip.bytes[0] === 0x50 && zip.bytes[1] === 0x4b && zip.size > 100);
  const unzipped = R2.unzipStore(zip.bytes);
  ok('package zip roundtrip files', Object.keys(unzipped).length > 0 &&
     Object.values(unzipped).every(f => f.crcOk));
  // fallback ZIP (package builder failure path in app.js)
  const fb = R2.zipStore({ 'artifact.txt': r.artifact.text, 'README.txt': 'local, not deployed' });
  const fbOut = R2.unzipStore(fb);
  ok('fallback zip artifact.txt exact roundtrip', fbOut['artifact.txt'] && fbOut['artifact.txt'].text === r.artifact.text && fbOut['artifact.txt'].crcOk);
  // general speck, another subject (no cup-specific anything)
  const r2 = brain.createBrain().reply('Make a speck for a folding camp chair');
  ok('general speck artifact works', !!(r2.artifact && r2.artifact.text.length > 500));
  ok('no cup chip/section in app.js', !/cup speck|data-demo-ask="[^"]*cup/i.test(appSrc));

  /* ---- app.js wiring: enable-first, normalize, preview, fallbacks ---- */
  ok('app synthesizes artifact from artifact-claiming text', /res\.artifact = \{ title: 'Singularity artifact'/.test(appSrc));
  ok('app fills missing artifact text from answer', /if \(res\.artifact && !res\.artifact\.text\) res\.artifact\.text = res\.text/.test(appSrc));
  const enableIdx = appSrc.indexOf("setDisabled('downloadArtifactBtn', false); setDisabled('copyArtifactBtn', false);\n      showArtifactText(res.artifact.text);");
  const pkgIdx = appSrc.indexOf('lastPackage = R2.buildSubjectPackage');
  ok('buttons enabled + preview shown before package builder', enableIdx !== -1 && pkgIdx !== -1 && enableIdx < pkgIdx);
  ok('package failure caught, zip fallback present', /catch \(pkgErr\)/.test(appSrc) && /R2\.zipStore\(fbFiles\)/.test(appSrc));
  ok('zip button enabled when zip exists', /if \(lastZip\) setDisabled\('downloadZipBtn', false\)/.test(appSrc));
  ok('download/copy fall back to preview text', /function currentArtifactText\(\)/.test(appSrc));
  ok('copy has clipboard + fallback', /navigator\.clipboard\.writeText/.test(appSrc) && /execCommand\('copy'\)/.test(appSrc));
  ok('download is real Blob', /new Blob\(\[text\], \{ type: 'text\/plain' \}\)/.test(appSrc));

  /* ---- 2. Secret scrub: shapes redacted, normal text intact ---- */
  const fakes = [
    'sk-' + 'FAKEfake1234567890abcd',
    'ghp_' + 'FAKEfake1234567890abcdWXYZ',
    'AKIA' + 'FAKEFAKE12345678',
    'eyJ' + 'FAKEfake123' + '.' + 'FAKEfake456' + '.' + 'FAKEfake789',
    'a1b2c3d4'.repeat(8), // 64-char hex
    'Zx9!qwerty77'
  ];
  const secretPrompts = [
    'here is my key ' + fakes[0] + ' keep it safe',
    'my api key is ' + fakes[1] + ' what do I do',
    'token: ' + fakes[2],
    'Authorization: Bearer ' + fakes[3],
    'my secret is ' + fakes[4],
    'my password is ' + fakes[5] + ' do not repeat it'
  ];
  secretPrompts.forEach((q, i) => {
    const scrubbed = brain.scrubSecrets(q, q);
    ok('scrub removes fake ' + i, !fakes.some(f => scrubbed.includes(f)) && /\[redacted\]/.test(scrubbed));
    ok('hasSecret detects fake ' + i, brain.hasSecret(q) === true);
  });
  const normals = [
    'What is 17% of 240? Show work.',
    'const total = items.reduce((a, b) => a + b.price, 0); // sum the cart',
    'the key is practice and repetition',
    'How do I rotate an API key safely?',
    'What is an API key?',
    'Make a speck for a solar water pump',
    'function sortNumbers(list) { return list.slice().sort((a, b) => a - b); }'
  ];
  normals.forEach((q, i) => {
    ok('normal prompt intact ' + i, brain.scrubSecrets(q, q) === q);
    ok('normal prompt not flagged secret ' + i, brain.hasSecret(q) === false);
  });

  /* ---- guidance routing: reply + replyAsync, no echo, state clean ---- */
  for (let i = 0; i < secretPrompts.length; i++) {
    const br = brain.createBrain();
    const res = br.reply(secretPrompts[i]);
    ok('guidance kind privacy ' + i, res.kind === 'privacy');
    ok('guidance says redacted from history ' + i, /redacted it from this chat's history/i.test(res.text));
    ok('guidance says rotate/revoke ' + i, /rotate\/revoke/i.test(res.text));
    ok('guidance never echoes fake ' + i, !fakes.some(f => res.text.includes(f)));
    ok('brain state/serialize clean ' + i, !fakes.some(f => JSON.stringify(res.state).includes(f) || br.serialize().includes(f)));
  }
  const brA = brain.createBrain();
  const resA = await brA.replyAsync(secretPrompts[1], { fetchFn: noFetch });
  ok('replyAsync guidance, no echo', resA.kind === 'privacy' && !fakes.some(f => resA.text.includes(f)));
  // question ABOUT keys (no value) still gets normal help, not the stop lane
  const about = brain.createBrain().reply('How do I store passwords safely?');
  ok('key-safety question answered normally', /password manager/i.test(about.text) && about.kind !== 'privacy');

  /* ---- history storage simulation (app scrubEntries contract) ---- */
  const entries = [
    { role: 'user', text: secretPrompts[0] },
    { role: 'user', text: normals[0] },
    { role: 'bot', text: '17 percent of 240 = 40.8.' }
  ];
  const stored = JSON.stringify(entries.map(x => ({ role: x.role, text: brain.scrubSecrets(x.text, x.text) })));
  ok('stored history contains no fake', !fakes.some(f => stored.includes(f)));
  ok('stored history keeps normal prompt exact', stored.includes(normals[0]));

  /* ---- app.js wiring: scrub before storage/display, intercept first ---- */
  ok('app scrubs in saveHistory', /function saveHistory\(h\) \{ try \{ localStorage\.setItem\(HIST_KEY, JSON\.stringify\(scrubEntries\(h\)/.test(appSrc));
  ok('app scrubs + rewrites on loadHistory', /var clean = scrubEntries\(h\)/.test(appSrc) && /raw !== JSON\.stringify\(clean/.test(appSrc));
  ok('app scrubs renderHistory display', /li\.textContent = x\.role \+ ': ' \+ scrubHist\(x\.text\)/.test(appSrc));
  ok('app scrubs user bubble before display', /if \(role === 'user'\) text = scrubHist\(text\);/.test(appSrc));
  ok('app scrubs LLM history', /content: scrubHist\(x\.text\)/.test(appSrc));
  const interceptIdx = appSrc.indexOf('SingularityBrain.hasSecret(v)');
  const abilityIdx = appSrc.indexOf('var abilityPromise');
  ok('secret intercept before ability/LLM routing', interceptIdx !== -1 && abilityIdx !== -1 && interceptIdx < abilityIdx);
  ok('intercept gives guidance, no routing', /secretSafetyAnswer\(\)/.test(appSrc) && /no routing\/outbound/.test(appSrc));

  console.log('artifact-history-scrub-1223: ' + pass + ' pass, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e.message); process.exit(1); });
