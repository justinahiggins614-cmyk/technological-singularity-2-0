/* Cloud wiring 2026-12-29: deployed backend, mock fetch only (no live POST).
   By Anonymous of Peace. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const LLM = require(path.join(root, 'llm-engine.js'));
let pass = 0, fail = 0;
const ok = (c, n) => { c ? pass++ : (fail++, console.log('FAIL', n)); };
const W = 'https://signature-singularity-ai.justinahiggins614.workers.dev';
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
ok(LLM.DEFAULTS.backendUrl === W, 'default backendUrl is deployed worker');
ok(app.includes(W), 'app.js wires worker URL');
ok(!/not deployed|NOT deployed/.test(idx), 'index no stale not-deployed');
ok(fs.readFileSync(path.join(root, 'llm-engine.js')).equals(
   fs.readFileSync(path.join(root, 'llm-engine-signature-backup.js'))), 'signature backup identical');
ok(!/(api[_-]?key|secret|token)\s*[:=]\s*['"][A-Za-z0-9_-]{16,}/i.test(app), 'no key in app.js');
ok(LLM.routeKind('what is 17% of 240') === 'solver', 'percent stays deterministic local');
(async () => {
  const fb = async () => ({ text: 'local answer' });
  // cloud success (SSE mock)
  let eng = LLM.createEngine({}, { fetch: async (url) => {
    ok(url === W + '/api/chat', 'posts to worker chat');
    return { ok: true, status: 200, text: async () => 'data: {"response":"cloud hi"}\n\n' };
  }});
  let r = await eng.answer('explain gravity simply', { mode: 'auto', fallback: fb });
  ok(r.llm && r.text === 'cloud hi' && /llama-3.1-8b/.test(r.model), 'cloud answer labelled');
  // 429 daily limit -> local fallback + plain message carried
  eng = LLM.createEngine({}, { fetch: async () => ({ ok: false, status: 429 }) });
  r = await eng.answer('explain gravity simply', { mode: 'auto', fallback: fb });
  ok(!r.llm && r.text === 'local answer', '429 falls back local');
  ok(r.cloudLimit === 'Daily cloud limit reached, resets tomorrow, local brain still working.', '429 plain message');
  // cloud error -> local fallback
  eng = LLM.createEngine({}, { fetch: async () => { throw new Error('down'); } });
  r = await eng.answer('explain gravity simply', { mode: 'cloud', fallback: fb });
  ok(!r.llm && r.text === 'local answer', 'error falls back local');
  // health probe
  eng = LLM.createEngine({}, { fetch: async () => ({ ok: true, status: 200 }) });
  const st = await eng.probeCloud();
  ok(st.cloud === 'live', 'probe live');
  console.log(`cloud-wiring: ${pass}/${pass + fail} pass`);
  process.exit(fail ? 1 : 0);
})();
