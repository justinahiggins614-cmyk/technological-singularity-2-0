/* LLM engine tests: mock models only — no fake live claim. */
const assert = require('assert'), fs = require('fs'), crypto = require('crypto');
const LLM = require('../llm-engine.js');
let pass = 0, fail = 0;
async function t(name, fn) { try { await fn(); pass++; console.log('PASS', name); }
  catch (e) { fail++; console.log('FAIL', name, e.message); } }
function streamRes(chunks) {
  let i = 0;
  return { ok: true, status: 200, body: { getReader: () => ({ read: async () =>
    i < chunks.length ? { done: false, value: new TextEncoder().encode(chunks[i++]) }
                      : { done: true } }) },
    text: async () => chunks.join(''), json: async () => ({}) };
}
(async () => {
  await t('route: speck/math/build solver, essay llm, research', () => {
    assert.strictEqual(LLM.routeKind('Make cup speck'), 'solver');
    assert.strictEqual(LLM.routeKind('12*8'), 'solver');
    assert.strictEqual(LLM.routeKind('build me a tip calculator app'), 'solver');
    assert.strictEqual(LLM.routeKind('write an essay about oceans'), 'llm');
    assert.strictEqual(LLM.routeKind('research semiconductors sources'), 'research');
  });
  await t('scrub ssn/card/password', () => {
    const s = LLM.scrub('ssn 123-45-6789 card 4111 1111 1111 1111 password: hunter2');
    assert.ok(!s.includes('123-45-6789') && !s.includes('4111') && !s.includes('hunter2'));
  });
  await t('context capped + system first', () => {
    const h = Array.from({length: 30}, (_, i) => ({ role: 'user', content: 'm' + i }));
    const m = LLM.buildMessages(h, 'now');
    assert.strictEqual(m[0].role, 'system'); assert.strictEqual(m.length, 14);
    assert.strictEqual(m[m.length - 1].content, 'now');
  });
  await t('SSE + NDJSON parsers', () => {
    assert.deepStrictEqual(LLM.parseSSEChunk('data: {"choices":[{"delta":{"content":"Hi"}}]}\n\ndata: [DONE]\n\n').events, ['Hi']);
    assert.deepStrictEqual(LLM.parseNDJSONChunk('{"message":{"content":"Yo"}}\n{"message":{"content":"!"}}\n').events, ['Yo', '!']);
  });
  await t('no backend: honest solver fallback, llm=false', async () => {
    const e = LLM.createEngine({ backendUrl: null }, { fetch: async () => { throw new Error('down'); } }); /* explicit null: default is deployed backend since 2026-12-29 */
    assert.strictEqual(e.status().cloud, 'not-deployed');
    assert.strictEqual(e.status().llmLive, false);
    const r = await e.answer('write an essay about oceans',
      { fallback: async () => ({ text: 'solver essay' }) });
    assert.strictEqual(r.llm, false); assert.ok(r.llmNote.includes('No live LLM'));
  });
  await t('cloud streaming mock -> llm=true only after response', async () => {
    const fetch = async (url) => url.endsWith('/api/health')
      ? { ok: true, status: 200, json: async () => ({ ok: true }) }
      : streamRes(['data: {"choices":[{"delta":{"content":"Polished "}}]}\n\n',
                   'data: {"choices":[{"delta":{"content":"answer."}}]}\n\n']);
    const e = LLM.createEngine({ backendUrl: 'https://example.invalid' }, { fetch });
    assert.strictEqual((await e.probeCloud()).cloud, 'live');
    let streamed = '';
    const r = await e.answer('explain gravity', { onToken: (d, full) => streamed = full,
      fallback: async () => ({ text: 'fb' }) });
    assert.strictEqual(r.llm, true); assert.strictEqual(r.layer, 'cloud-llm');
    assert.strictEqual(r.text, 'Polished answer.'); assert.strictEqual(streamed, r.text);
  });
  await t('cloud 429 daily limit falls back, no money text', async () => {
    const fetch = async () => ({ ok: false, status: 429, text: async () => '', json: async () => ({}) });
    const e = LLM.createEngine({ backendUrl: 'https://example.invalid' }, { fetch });
    const r = await e.answer('explain gravity', { mode: 'cloud', fallback: async () => ({ text: 'local' }) });
    assert.strictEqual(r.llm, false); assert.ok(r.llmNote.includes('Daily cloud limit'));
    assert.ok(!/\$|pay|card/i.test(r.llmNote));
  });
  await t('ollama probe + NDJSON stream mock', async () => {
    const fetch = async (url) => url.endsWith('/api/tags')
      ? { ok: true, status: 200, json: async () => ({ models: [{ name: 'llama3.1:latest' }] }) }
      : streamRes(['{"message":{"content":"Local "}}\n', '{"message":{"content":"LLM."}}\n']);
    const e = LLM.createEngine({}, { fetch });
    assert.strictEqual((await e.probeOllama()).ollama, 'live');
    const r = await e.answer('explain tides', { fallback: async () => ({ text: 'fb' }) });
    assert.strictEqual(r.layer, 'ollama-local-llm'); assert.strictEqual(r.text, 'Local LLM.');
  });
  await t('webllm unsupported without WebGPU, honest', async () => {
    const e = LLM.createEngine({}, { navigator: {}, fetch: async () => { throw new Error('x'); } });
    assert.strictEqual(await e.webgpuSupported(), false);
    assert.strictEqual((await e.enableWebLLM()).webllm, 'unsupported-no-webgpu');
  });
  await t('webllm mock engine streams', async () => {
    const engine = { chat: { completions: { create: async () => (async function* () {
      yield { choices: [{ delta: { content: 'On-device ' } }] };
      yield { choices: [{ delta: { content: 'LLM.' } }] };
    })() } } };
    const e = LLM.createEngine({}, { webllmEngine: engine, fetch: async () => { throw new Error('x'); } });
    await e.enableWebLLM();
    const r = await e.answer('write a poem', { fallback: async () => ({ text: 'fb' }) });
    assert.strictEqual(r.layer, 'webllm-browser-llm'); assert.strictEqual(r.text, 'On-device LLM.');
  });
  await t('solver route never calls LLM', async () => {
    let called = false;
    const e = LLM.createEngine({ backendUrl: 'https://example.invalid' },
      { fetch: async () => { called = true; throw new Error('x'); } });
    const r = await e.answer('Make cup speck', { fallback: async () => ({ text: 'FULL SPEC' }) });
    assert.strictEqual(r.text, 'FULL SPEC'); assert.strictEqual(called, false);
  });
  await t('signature backup byte-identical', () => {
    const h = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
    assert.strictEqual(h('llm-engine.js'), h('llm-engine-signature-backup.js'));
  });
  console.log(`llm-engine: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
