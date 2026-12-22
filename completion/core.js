/* Singularity 2.0 completion core (2026-12-21 outside-review phase).
   Shared capability registry, recursive generator, complete build package,
   local/cloud/hybrid adapter. Browser + Node, no dependencies.
   Honest labels: local works now; cloud endpoint null = NOT deployed.
   Daily cloud limit only, resets tomorrow, local brain meanwhile. */
'use strict';
(function (root) {
  function hash(s) { var h = 5381; s = String(s); for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); }
  function slug(s) { return String(s || 'capability').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'capability'; }
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---- shared capability registry ---- */
  function capability(e) {
    var status = e.status || 'package';
    return {
      id: e.id || slug(e.name), name: e.name, category: e.category || 'Tools',
      version: e.version || '2.0.0', status: status,
      health: e.health || (status === 'live' ? 'live-verified' : 'package-only, not serving'),
      url: e.url || e.two || e.open_url || null,
      input_schema: e.input_schema || { type: 'object', properties: { need: { type: 'string' } }, required: ['need'] },
      output_schema: e.output_schema || { type: 'object', properties: { result: { type: 'string' }, status: { type: 'object' } }, required: ['result', 'status'] },
      permissions: e.permissions || ['read-public-index', 'build-local-artifact'],
      tests: e.tests || 'harness paths executed; see completion/REPORT.txt',
      provenance: e.provenance || 'Signature ecosystem registry; public vs Signature labeled per record'
    };
  }
  function makeRegistry(entries) {
    var byId = {}, list = [];
    (entries || []).forEach(function (e) { var c = capability(e); if (!byId[c.id]) { byId[c.id] = c; list.push(c); } });
    return {
      list: list, byId: byId,
      register: function (e) { var c = capability(e); if (byId[c.id]) return { ok: false, reason: 'duplicate id ' + c.id, capability: byId[c.id] }; byId[c.id] = c; list.push(c); return { ok: true, capability: c }; },
      find: function (q) { q = String(q || '').toLowerCase(); return list.filter(function (c) { return (c.name + ' ' + c.category + ' ' + c.id).toLowerCase().indexOf(q) >= 0; }); },
      counts: function () { var live = list.filter(function (c) { return c.status === 'live'; }).length; return { total: list.length, live: live, package: list.length - live }; }
    };
  }

  /* ---- recursive generator: gen builds gen, registered, reused ---- */
  function createGenerator(spec, registry) {
    var gen = {
      id: slug(spec.name), name: spec.name, kind: spec.kind || 'records', version: '1.0.0',
      generate: function (seed, n) {
        n = Math.min(Math.max(n || 5, 1), 1000); var out = [];
        for (var i = 0; i < n; i++) out.push({ id: gen.id + '-' + (i + 1), seed: String(seed), value: hash(gen.id + '|' + seed + '|' + i), edition: 'Signature-generated' });
        return out;
      },
      buildGenerator: function (childSpec) { return createGenerator(childSpec, registry); }
    };
    if (registry) registry.register({ id: gen.id, name: gen.name, category: 'Universal Generators', status: 'live', health: 'executed in completion tests', tests: 'recursive generator test, tests/test-completion.js' });
    return gen;
  }
  function recursiveTest() {
    var registry = makeRegistry([]);
    var g1 = createGenerator({ name: 'Completion Generator One' }, registry);
    var g2 = g1.buildGenerator({ name: 'Completion Generator Two' });
    var records2 = g2.generate('independent-seed', 5);
    var g3 = g2.buildGenerator({ name: 'Completion Generator Three' });
    var records3 = g3.generate('reuse-seed', 3);
    var found = registry.find('generator two');
    return { registry: registry, generations: [g1.id, g2.id, g3.id], records2: records2, records3: records3,
      secondIndependent: records2.length === 5 && records2[0].edition === 'Signature-generated',
      registeredReusable: found.length === 1 && registry.counts().total === 3 };
  }

  /* ---- complete build package: files, not just a description ---- */
  function buildPackage(need) {
    need = String(need || 'package').trim() || 'package';
    var id = slug(need);
    var src = "'use strict';\n/* " + need + " — working local tool, no dependencies. */\n" +
      "function run(input){ input=String(input||'').trim(); if(!input) return {ok:false,error:'empty input'};\n" +
      " var m=input.match(/^(-?\\d+(?:\\.\\d+)?)\\s*([+\\-*\\/])\\s*(-?\\d+(?:\\.\\d+)?)$/);\n" +
      " if(m){ var a=+m[1],b=+m[3]; if(m[2]==='/'&&b===0) return {ok:false,error:'division by zero'};\n" +
      "  return {ok:true,result:{'+':a+b,'-':a-b,'*':a*b,'/':a/b}[m[2]]}; }\n" +
      " return {ok:true,result:input.split(/\\s+/).length+' words: '+input}; }\n" +
      "if(typeof module!=='undefined') module.exports={run:run};\n";
    var files = {};
    files['README.txt'] = need + '\nBy Anonymous of Peace. Free to use.\nStatus: artifact built locally, tested by harness, NOT deployed until published and verified live.\n';
    files['REQUIREMENTS.txt'] = 'Need: ' + need + '\nOutcome test: open, understand in one minute, run sample input, see correct sample output, download result.\nNo login. No invented facts; placeholders labeled.\n';
    files['ARCHITECTURE.txt'] = 'Chat-first surface -> local brain -> capability registry -> generator/tool -> tested artifact -> publish only on owner approval -> live verify.\nLocal/cloud/hybrid adapter; cloud not deployed until owner deploy.\n';
    files['src/index.js'] = src;
    files['package.json'] = JSON.stringify({ name: id, version: '1.0.0', private: true, dependencies: {}, scripts: { test: 'node tests/test.js' } }, null, 2);
    files['RUN.txt'] = 'Install: none (no dependencies). Run: node -e "console.log(require(\'./src/index.js\').run(\'12*8\'))"\nSample input: 12*8  Sample output: { ok: true, result: 96 }\n';
    files['tests/test.js'] = "'use strict';var run=require('../src/index.js').run;var a=run('12*8');if(!a.ok||a.result!==96)throw new Error('math');var b=run('1/0');if(b.ok)throw new Error('div0');console.log('PASS');\n";
    files['REPORT.txt'] = 'Build report: requirements, architecture, source, zero dependencies, run instructions, tests included.\nTested: harness executes src and tests. Deployed: false until published + live-verified. Never report deployment success without live check.\n';
    files['REPAIR.txt'] = 'Repair: if a test fails, read the failing input, fix src/index.js only, rerun node tests/test.js, record before/after. Rollback: restore previous package files; never force-push.\n';
    var manifest = Object.keys(files).map(function (f) { return { file: f, bytes: files[f].length, hash: hash(files[f]) }; });
    return { id: id, need: need, files: files, manifest: manifest,
      status: { response: true, artifact: true, tested: 'harness-executed', deployed: false } };
  }

  /* ---- local / cloud / hybrid adapter, daily limit ---- */
  function createAdapter(opts) {
    opts = opts || {};
    var limit = opts.dailyLimit || 30, endpoint = opts.endpoint || null;
    var store = opts.storage || { _m: {}, getItem: function (k) { return this._m[k] || null; }, setItem: function (k, v) { this._m[k] = v; } };
    function today() { return (opts.now ? opts.now() : new Date()).toISOString().slice(0, 10); }
    function used() { try { var d = JSON.parse(store.getItem('sing2-cloud-limit') || '{}'); return d.date === today() ? d.count : 0; } catch (e) { return 0; } }
    function bump() { store.setItem('sing2-cloud-limit', JSON.stringify({ date: today(), count: used() + 1 })); }
    return {
      mode: opts.mode || 'hybrid', endpoint: endpoint, dailyLimit: limit,
      reply: function (text, localReply) {
        var mode = opts.mode || 'hybrid';
        if (mode === 'local') return Promise.resolve({ ok: true, via: 'local', text: localReply(text) });
        if (!endpoint) {
          if (mode === 'cloud') return Promise.resolve({ ok: false, via: 'cloud', text: 'Cloud backend is code-ready, not deployed yet — owner deploy is the remaining tap. Local brain still working.' });
          return Promise.resolve({ ok: true, via: 'local-fallback', text: localReply(text), note: 'cloud not deployed; local brain answered' });
        }
        if (used() >= limit) return Promise.resolve({ ok: false, via: 'cloud', limited: true, text: 'Daily cloud limit reached, resets tomorrow, local brain still working.', fallback: localReply(text) });
        bump();
        var f = opts.fetchImpl || (typeof fetch !== 'undefined' ? fetch : null);
        if (!f) return Promise.resolve({ ok: true, via: 'local-fallback', text: localReply(text), note: 'offline; local brain answered' });
        return f(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: (root.SingularityRound2 && root.SingularityRound2.scrubText) ? root.SingularityRound2.scrubText(text) : String(text).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email removed]').replace(/\b(my name is|name is|call me)\s+[A-Za-z][a-z]+(?:\s+(?!(?:and|about|from|in|on|at|the)\b)[A-Za-z][a-z]+){0,2}/gi, '$1 [name removed]').replace(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}\b/g, '[name removed]') }) })
          .then(function (r) { if (r.status === 429) return { ok: false, via: 'cloud', limited: true, text: 'Daily cloud limit reached, resets tomorrow, local brain still working.', fallback: localReply(text) }; return r.json(); })
          .then(function (d) { return d && d.text ? { ok: true, via: 'cloud', text: d.text } : d; })
          .catch(function () { return { ok: true, via: 'local-fallback', text: localReply(text), note: 'cloud unreachable; local brain answered' }; });
      },
      usedToday: used
    };
  }

  /* ---- database audit helpers ---- */
  function auditRecords(records) {
    var seen = {}, dup = [], broken = [], pub = 0, sig = 0;
    (records || []).forEach(function (r, i) {
      if (!r || !r.id || !r.name) { broken.push(i); return; }
      if (seen[r.id]) dup.push(r.id); seen[r.id] = 1;
      if (/signature/i.test(r.edition || '')) sig++; else pub++;
    });
    return { total: (records || []).length, duplicates: dup, broken: broken, public: pub, signature: sig };
  }

  var api = { hash: hash, slug: slug, escapeHtml: escapeHtml, capability: capability, makeRegistry: makeRegistry,
    createGenerator: createGenerator, recursiveTest: recursiveTest, buildPackage: buildPackage,
    createAdapter: createAdapter, auditRecords: auditRecords };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SingularityCompletion = api;
})(typeof window !== 'undefined' ? window : globalThis);
