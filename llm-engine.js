/* Signature LLM Engine — identical core in Singularity 2.0 and Signature AI.
   By Anonymous of Peace. Free to use.
   LLM-ABLE, HONEST: three real model routes + deterministic solver fallback.
   1) Cloud backend (Workers AI) — DEPLOYED 2026-12-29 at
      signature-singularity-ai.justinahiggins614.workers.dev (free plan,
      daily limit, local fallback). No key ever in this page.
   2) WebLLM on-device — real LLM in browser via WebGPU, loaded ONLY after
      the user explicitly enables it (model download is large). CDN module
      import; nothing downloads on page load.
   3) Ollama local — real LLM on the user's own machine (localhost:11434),
      probed only on explicit enable/check.
   4) Deterministic solver fallback — existing brain/tools/Q&A/research.
   No fake LLM claim: a layer is labelled LLM only after that model actually
   returns text. Questions never rewrite Singularity (answers-only rule).
   Privacy: context sent to a model is scrubbed (SSN/card/password patterns
   removed); cloud sends the scrubbed question in auto/cloud/hybrid mode
   (local mode never sends); WebLLM and
   Ollama never leave the device/machine. */
(function (root) {
  'use strict';
  var SYSTEM = 'You are the Singularity secretary by Anonymous of Peace. ' +
    'Answer first, clear and polished, in plain words then exact detail. ' +
    'One chat solves anything: spec, calculation, essay, research, build. ' +
    'Never invent facts, citations, or capabilities; say what is verified, ' +
    'what is proposed, and what you do not know. No claim of consciousness ' +
    'or self-awareness. Signature Math — deterministic, proven by executed ' +
    'tests. It either works or it doesn\'t. Test it.';
  var DEFAULTS = {
    backendUrl: 'https://signature-singularity-ai.justinahiggins614.workers.dev', /* deployed 2026-12-29, health-verified */
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3.1',
    webllmModel: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    webllmCdn: 'https://esm.run/@mlc-ai/web-llm',
    maxContextTurns: 12,
    timeoutMs: 60000,
    probeTimeoutMs: 2500
  };
  function scrub(s) {
    return String(s == null ? '' : s)
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[ssn removed]')
      .replace(/\b(?:\d[ -]?){13,19}\b/g, '[card removed]')
      .replace(/\b(password|passwd|pin|api[- ]?key|secret|token)\s*[:=]\s*\S+/gi, '$1: [removed]');
  }
  function buildMessages(history, prompt, system) {
    var turns = (history || []).filter(function (t) {
      return t && (t.role === 'user' || t.role === 'assistant') && t.content;
    }).slice(-DEFAULTS.maxContextTurns)
      .map(function (t) { return { role: t.role, content: scrub(t.content) }; });
    return [{ role: 'system', content: system || SYSTEM }]
      .concat(turns)
      .concat([{ role: 'user', content: scrub(prompt) }]);
  }
  /* Deterministic-first routing: exact work stays exact; open-ended
     language work goes to a real LLM when one is actually available. */
  function routeKind(prompt) {
    var t = String(prompt || '').toLowerCase();
    if (/\b(speck|spec|specs|specification)\b/.test(t)) return 'solver'; /* full spec */
    if (/semiconductor/.test(t) && /substitut|alternative|replac/.test(t)) return 'solver';
    if (/\b(build|make|create|generate|design)\b[^.]*\b(website|app|package|zip|calculator|tool|database|generator)\b/.test(t)) return 'solver';
    if (/^\s*-?\d+(?:\.\d+)?\s*[-+*/x×]\s*-?\d/.test(t) || /\d+(?:\.\d+)?\s*%\s*of\s*\d/.test(t) ||
        /\b(convert|calculate|how much is|tip|split)\b[^.]*\d/.test(t) ||
        /triangles?\s*(times|x|×)\s*circle/.test(t)) return 'solver';
    if (/\b(research|investigate|sources?|cite|evidence|look it up)\b/.test(t)) return 'research';
    if (/\b(essay|write|draft|explain|describe|summar|story|poem|letter|compare|why|how does|what is|who was|translate|rewrite|polish)\b/.test(t)) return 'llm';
    return 'llm';
  }
  function parseSSEChunk(buffer) {
    var events = [], rest = buffer, idx;
    while ((idx = rest.indexOf('\n\n')) >= 0) {
      var block = rest.slice(0, idx); rest = rest.slice(idx + 2);
      block.split('\n').forEach(function (line) {
        if (line.indexOf('data:') !== 0) return;
        var data = line.slice(5).trim();
        if (!data || data === '[DONE]') return;
        try {
          var j = JSON.parse(data);
          var text = (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content) ||
            j.text || j.response || (j.message && j.message.content) || '';
          if (text) events.push(text);
        } catch (e) { events.push(data); }
      });
    }
    return { events: events, rest: rest };
  }
  function parseNDJSONChunk(buffer) {
    var events = [], lines = buffer.split('\n'), rest = lines.pop();
    lines.forEach(function (line) {
      line = line.trim(); if (!line) return;
      try {
        var j = JSON.parse(line);
        var text = (j.message && j.message.content) || j.response || j.text || '';
        if (text) events.push(text);
      } catch (e) {}
    });
    return { events: events, rest: rest };
  }
  function withTimeout(promise, ms) {
    return Promise.race([promise, new Promise(function (_, rej) {
      setTimeout(function () { rej(new Error('timeout after ' + ms + 'ms')); }, ms);
    })]);
  }
  function createEngine(cfg, deps) {
    cfg = Object.assign({}, DEFAULTS, cfg || {});
    deps = deps || {};
    var fetchFn = deps.fetch || (typeof fetch !== 'undefined' ? fetch : null);
    var nav = deps.navigator || (typeof navigator !== 'undefined' ? navigator : null);
    var importFn = deps.importModule || function (url) { return import(url); };
    var webllmEngine = deps.webllmEngine || null;
    var state = { cloud: cfg.backendUrl ? 'configured-unverified' : 'not-deployed',
      webllm: 'not-enabled', ollama: 'not-checked', lastLayer: null };
    function status() {
      return { cloud: state.cloud, webllm: state.webllm, ollama: state.ollama,
        lastLayer: state.lastLayer,
        llmLive: state.cloud === 'live' || state.webllm === 'live' || state.ollama === 'live',
        honest: 'LLM only where a model actually responded; otherwise deterministic solver fallback, labelled.' };
    }
    async function probeCloud() {
      if (!cfg.backendUrl) { state.cloud = 'not-deployed'; return status(); }
      if (!fetchFn) { state.cloud = 'unavailable-no-fetch'; return status(); }
      try {
        var r = await withTimeout(fetchFn(cfg.backendUrl.replace(/\/$/, '') + '/api/health'), cfg.probeTimeoutMs);
        state.cloud = r && r.ok ? 'live' : 'configured-unhealthy-' + (r && r.status);
      } catch (e) { state.cloud = 'configured-unreachable'; }
      return status();
    }
    async function probeOllama() {
      if (!fetchFn) { state.ollama = 'unavailable-no-fetch'; return status(); }
      try {
        var r = await withTimeout(fetchFn(cfg.ollamaUrl.replace(/\/$/, '') + '/api/tags'), cfg.probeTimeoutMs);
        if (r && r.ok) {
          var d = await r.json().catch(function () { return {}; });
          var models = (d.models || []).map(function (m) { return m.name; });
          state.ollama = models.length ? 'live' : 'reachable-no-models';
          state.ollamaModels = models;
          if (models.length && models.indexOf(cfg.ollamaModel) < 0 &&
              !models.some(function (m) { return m.indexOf(cfg.ollamaModel) === 0; })) {
            cfg.ollamaModel = models[0];
          }
        } else state.ollama = 'unreachable-' + (r && r.status);
      } catch (e) { state.ollama = 'unreachable'; }
      return status();
    }
    async function webgpuSupported() {
      try {
        if (!nav || !nav.gpu || !nav.gpu.requestAdapter) return false;
        var adapter = await nav.gpu.requestAdapter();
        return !!adapter;
      } catch (e) { return false; }
    }
    /* Explicit user enable only: downloads the model (large) into browser
       cache. onProgress receives WebLLM init progress reports. */
    async function enableWebLLM(onProgress) {
      if (webllmEngine) { state.webllm = 'live'; return status(); }
      if (!(await webgpuSupported())) { state.webllm = 'unsupported-no-webgpu'; return status(); }
      state.webllm = 'loading';
      try {
        var mod = await importFn(cfg.webllmCdn);
        var Create = mod.CreateMLCEngine || (mod.default && mod.default.CreateMLCEngine);
        if (!Create) throw new Error('WebLLM module has no CreateMLCEngine');
        webllmEngine = await Create(cfg.webllmModel, { initProgressCallback: onProgress || function () {} });
        state.webllm = 'live';
      } catch (e) { state.webllm = 'failed: ' + (e.message || e); webllmEngine = null; }
      return status();
    }
    async function streamBody(res, parser, onToken) {
      var text = '';
      if (res.body && res.body.getReader) {
        var reader = res.body.getReader(), decoder = new TextDecoder(), buf = '';
        for (;;) {
          var chunk = await reader.read();
          if (chunk.done) break;
          buf += decoder.decode(chunk.value, { stream: true });
          var parsed = parser(buf); buf = parsed.rest;
          parsed.events.forEach(function (ev) { text += ev; if (onToken) onToken(ev, text); });
        }
        if (buf) parser(buf + '\n\n').events.forEach(function (ev) { text += ev; if (onToken) onToken(ev, text); });
        return text;
      }
      var raw = await res.text();
      parser(raw + '\n\n').events.forEach(function (ev) { text += ev; if (onToken) onToken(ev, text); });
      if (!text) { try { var j = JSON.parse(raw); text = j.text || j.response || (j.message && j.message.content) || ''; } catch (e) {} }
      return text;
    }
    async function cloudChat(messages, onToken) {
      if (!cfg.backendUrl) return null;
      var r = await withTimeout(fetchFn(cfg.backendUrl.replace(/\/$/, '') + '/api/chat', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: messages, stream: true })
      }), cfg.timeoutMs);
      if (r.status === 429) return { text: 'Daily cloud limit reached, resets tomorrow, local brain still working.', layer: 'cloud-daily-limit', llm: false };
      if (!r.ok) throw new Error('cloud ' + r.status);
      var text = await streamBody(r, parseSSEChunk, onToken);
      if (!text) throw new Error('cloud returned no text');
      state.cloud = 'live'; state.lastLayer = 'cloud-llm';
      return { text: text, layer: 'cloud-llm', llm: true, model: '@cf/meta/llama-3.1-8b-instruct (Workers AI cloud)' };
    }
    async function ollamaChat(messages, onToken) {
      var r = await withTimeout(fetchFn(cfg.ollamaUrl.replace(/\/$/, '') + '/api/chat', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model: cfg.ollamaModel, stream: true, messages: messages })
      }), cfg.timeoutMs);
      if (!r.ok) throw new Error('ollama ' + r.status);
      var text = await streamBody(r, parseNDJSONChunk, onToken);
      if (!text) throw new Error('ollama returned no text');
      state.ollama = 'live'; state.lastLayer = 'ollama-local-llm';
      return { text: text, layer: 'ollama-local-llm', llm: true, model: cfg.ollamaModel };
    }
    async function webllmChat(messages, onToken) {
      if (!webllmEngine) return null;
      var stream = await webllmEngine.chat.completions.create({ messages: messages, stream: true });
      var text = '';
      if (stream && stream[Symbol.asyncIterator]) {
        for await (var part of stream) {
          var delta = part.choices && part.choices[0] && part.choices[0].delta && part.choices[0].delta.content;
          if (delta) { text += delta; if (onToken) onToken(delta, text); }
        }
      } else {
        text = (stream.choices && stream.choices[0] && stream.choices[0].message.content) || '';
        if (text && onToken) onToken(text, text);
      }
      if (!text) throw new Error('webllm returned no text');
      state.webllm = 'live'; state.lastLayer = 'webllm-browser-llm';
      return { text: text, layer: 'webllm-browser-llm', llm: true, model: cfg.webllmModel };
    }
    /* mode: auto|cloud|webllm|ollama|solver. fallback(prompt) must return
       {text,...} deterministic solver/research result. LLM routes are tried
       only when configured/enabled; every failure falls back honestly. */
    async function answer(prompt, opts) {
      opts = opts || {};
      var mode = opts.mode || 'auto';
      var kind = routeKind(prompt);
      var fallback = opts.fallback;
      if (mode === 'solver' || (mode === 'auto' && kind !== 'llm')) {
        var fb = fallback ? await fallback(prompt, kind) : null;
        state.lastLayer = 'deterministic-solver';
        return Object.assign({}, fb, { layer: (fb && fb.layer) || 'deterministic-solver', llm: false, route: kind });
      }
      var messages = buildMessages(opts.history, prompt, opts.system);
      var order = mode === 'cloud' ? ['cloud'] : mode === 'webllm' ? ['webllm']
        : mode === 'ollama' ? ['ollama'] : ['cloud', 'webllm', 'ollama'];
      var errors = [], cloudLimit = null;
      for (var i = 0; i < order.length; i++) {
        try {
          var res = order[i] === 'cloud' ? await cloudChat(messages, opts.onToken)
            : order[i] === 'webllm' ? await webllmChat(messages, opts.onToken)
            : (state.ollama === 'live' || mode === 'ollama') ? await ollamaChat(messages, opts.onToken) : null;
          if (res && res.llm) return Object.assign({}, res, { route: kind });
          if (res && res.layer === 'cloud-daily-limit') { cloudLimit = res.text; errors.push(res.text); }
        } catch (e) { errors.push(order[i] + ': ' + (e.message || e)); }
      }
      var fb2 = fallback ? await fallback(prompt, kind) : { text: 'No LLM route is live yet and no solver fallback was supplied.' };
      state.lastLayer = 'deterministic-solver';
      return Object.assign({}, fb2, {
        layer: (fb2 && fb2.layer) || 'deterministic-solver', llm: false, route: kind,
        cloudLimit: cloudLimit,
        llmNote: 'No live LLM answered (' + (errors.length ? errors.join('; ') :
          'cloud unreachable, WebLLM not enabled, Ollama not checked/live') +
          ') — deterministic solver answered, labelled honestly.'
      });
    }
    return { status: status, probeCloud: probeCloud, probeOllama: probeOllama,
      webgpuSupported: webgpuSupported, enableWebLLM: enableWebLLM, answer: answer,
      config: function () { return Object.assign({}, cfg); } };
  }
  var api = { createEngine: createEngine, routeKind: routeKind, scrub: scrub,
    buildMessages: buildMessages, parseSSEChunk: parseSSEChunk,
    parseNDJSONChunk: parseNDJSONChunk, SYSTEM: SYSTEM, DEFAULTS: DEFAULTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SignatureLLM = api;
})(typeof window !== 'undefined' ? window : globalThis);
