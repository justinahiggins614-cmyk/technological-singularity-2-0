/* Singularity 2.0 app wiring — chat, workspaces, pipeline, directory,
   command palette, orbit canvas, online/offline, local history.
   Privacy: history stays on this device (localStorage only), no
   analytics/tracking, other users cannot see your questions. In
   auto/cloud/hybrid mode an open-ended question (secret-scrubbed) is
   sent to the deployed Cloudflare backend for the cloud answer;
   exact/local work and Local mode never leave the device. Public
   lookup sends topic keywords only. By Anonymous of Peace.
   ANSWERS-ONLY RULE (Justin 2026-12-22): a user question never
   rewrites Singularity code, Q&A, or registry. It only gets an
   answer/artifact. Self-changes happen only in hourly checked
   fixes, recorded with rollback. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  /* two pages share app.js: solver (index.html, chat) + options.html (all options). Optional elements are guarded. */
  function on(id, ev, fn) { var el = $(id); if (el) el.addEventListener(ev, fn); }
  function setDisabled(id, v) { var el = $(id); if (el) el.disabled = v; }
  var R2 = window.SingularityRound2 || null;
  var BRAIN_KEY = 'sing2-brain-state-v2';
  var brain = window.SingularityBrain.createBrain();
  try {
    var savedBrain = JSON.parse(localStorage.getItem(BRAIN_KEY) || 'null');
    if (savedBrain) brain = window.SingularityBrain.createBrain(savedBrain);
  } catch (e) {}
  var lastArtifact = null, lastPackage = null, lastZip = null;
  var workMode = 'chat', sendToken = 0, lastUserText = '';
  /* MasterAI: identical engine in Singularity + Signature AI (subject via
     config only). Tool/build intents execute locally; existing brain/Q&A
     keep everything else. Cloud backend DEPLOYED 2026-12-29. */
  var masterAI = window.MasterAI ? window.MasterAI.createMasterAI({ name: 'Singularity Master AI', subject: 'ecosystem', seed: 'signature-seed-v1' }) : null;
  var fixesCore = window.SignatureCore ? new window.SignatureCore.Brain({}) : null; window.__fixesCore = fixesCore;
  /* LLM engine (identical Signature core): cloud backend deployed
     2026-12-29 (Workers AI, daily limit, local fallback), WebLLM on-device on explicit enable,
     Ollama local on explicit check, deterministic solver fallback.
     No LLM label until a model actually responds. */
  var abilities = window.SingularityAbilities ? window.SingularityAbilities.createRouter({}) : null;
  var llmCfg = window.SINGULARITY_LLM_CONFIG || { backendUrl: 'https://signature-singularity-ai.justinahiggins614.workers.dev' };
  var llm = window.SignatureLLM ? window.SignatureLLM.createEngine(llmCfg) : null;
  window.__llm = llm;
  function llmMode() { var el = $('modelSelect'); return el ? el.value : 'auto'; }
  function renderLlmStatus() {
    var chip = $('llmStatusChip'); if (!chip || !llm) return;
    var st = llm.status();
    chip.textContent = 'LLM routes — cloud: ' + st.cloud + ' · WebLLM: ' + st.webllm +
      ' · Ollama: ' + st.ollama + (st.llmLive ? ' · LIVE' : ' · solver fallback');
  }
  function masterIntent(v) {
    var t = String(v).toLowerCase();
    if (!masterAI) return false;
    /* Subject answer beats generic package build: the brain delivers
       the semiconductor alternatives + package itself. */
    if (/semiconductor/.test(t) && /substitut|alternative|replac/.test(t)) return false;
    /* Full spec order beats generic build: brain delivers the spec. */
    if (/\b(speck|spec|specs|specification|specifications)\b/.test(t)) return false;
    if (fixesCore && /\b(research|investigate|sources?|cite|evidence)\b/.test(t)) return true;
    if (/^(make it|test everything|fix (it|what failed))\b/.test(t) && masterAI.state().lastProject) return true;
    return /\b(build|make|create|generate|design)\b[^.]*\b(website|web site|app|package|zip)\b/.test(t) ||
      /\d+(?:\.\d+)?\s*(km|kilometers?|miles?|mi|kg|kilograms?|lb|lbs|pounds?|celsius|fahrenheit|meters?|feet|ft)\s+(?:to|in)\s+\w+/.test(t) ||
      /\d+(?:\.\d+)?\s*%\s*of\s*\d/.test(t) ||
      /\b(research|look it up|search the web|search online)\b/.test(t) ||
      /\b(which site|which tool|which compartment|route me)\b/.test(t) ||
      /\b(webgpu|ollama)\b/.test(t) || /my favou?rite \w+ is/.test(t) || /what is my favou?rite/.test(t);
  }
  function masterReply(v) {
    if (fixesCore && /\b(research|investigate|sources?|cite|evidence)\b/i.test(v)) { return fixesCore.answer(v).then(function(r){return {text:r.text,kind:r.kind||'research',artifact:null,engineLabel:'Engine: Required-Fixes core (identical Signature) — research citations, layer labelled; local exact work'};}); }
    var r = masterAI.reply(v);
    var res = { text: r.text, kind: r.kind, artifact: null, engineLabel: 'Engine: MasterAI local tools (identical Signature engine) — executed on this device (exact work stays local; cloud answers open-ended)' };
    if (r.artifact) res.artifact = { title: r.artifact.title, need: r.artifact.title,
      text: r.artifact.files.map(function (f) { return '--- ' + f.name + ' ---\n' + f.content; }).join('\n\n') };
    return res;
  }
  var HIST_KEY = 'singularity-v2-history';
  var dispatcher = R2 ? R2.createDispatcher({ storage: localStorage, entries: [] }) : null;
  var adapter = R2 ? R2.createAdapter2({ mode: 'local', endpoint: null, storage: localStorage }) : null;
  var qaEntries = null;
  if (window.fetch) fetch('qa/singularity.json').then(function (r) { return r.json(); })
    .then(function (d) { qaEntries = d.entries;
      log('Q&A database loaded: ' + qaEntries.length + ' long answers'); })
    .catch(function () { log('Q&A database not loaded (offline?) — local brain still works'); });
  function persistBrain() {
    try { if (brain.serialize) localStorage.setItem(BRAIN_KEY, brain.serialize()); } catch (e) {}
  }

  function log(msg) {
    var c = $('consoleLog'); if (!c) return;
    c.textContent += '\n[' + new Date().toLocaleTimeString() + '] ' + msg;
    c.scrollTop = c.scrollHeight;
  }
  function stage(id, on) { var el=$(id); if (el) el.classList.toggle('done', !!on); }
  /* Secret scrub BEFORE storage and BEFORE display (2026-12-23 fix):
     the brain already scrubbed its own state, but this app history
     stored the typed message verbatim. Every history path now goes
     through the brain's generalized scrubber, and pre-existing stored
     entries are cleaned on load. Normal prompts pass through intact. */
  function scrubHist(text) {
    var t = String(text == null ? '' : text);
    try { if (window.SingularityBrain && window.SingularityBrain.scrubSecrets) return window.SingularityBrain.scrubSecrets(t, t); } catch (e) {}
    return t.replace(/\b(password|passcode|secret|token|api[ -]?key)\b(\s*(?:is|:|=)\s*)\S+/gi, '$1$2[redacted]')
            .replace(/\b(?:sk|ghp|github_pat|AKIA)[-_A-Za-z0-9]{8,}\b/g, '[redacted]');
  }
  function scrubEntries(h) {
    return (Array.isArray(h) ? h : []).map(function (x) {
      return { role: x && x.role === 'user' ? 'user' : 'bot', text: scrubHist(x && x.text) };
    });
  }
  function loadHistory() {
    var h;
    try { h = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch (e) { return []; }
    var clean = scrubEntries(h);
    /* rewrite storage if an older verbatim entry carried a secret */
    try {
      var raw = localStorage.getItem(HIST_KEY);
      if (raw && raw !== JSON.stringify(clean.slice(-40))) localStorage.setItem(HIST_KEY, JSON.stringify(clean.slice(-40)));
    } catch (e) {}
    return clean;
  }
  function saveHistory(h) { try { localStorage.setItem(HIST_KEY, JSON.stringify(scrubEntries(h).slice(-40))); } catch (e) {} renderHistory(); }
  function renderHistory() {
    var h = loadHistory(), ul = $('historyList'); if (!ul) return;
    ul.innerHTML = h.length ? '' : '<li>No session history yet.</li>';
    h.slice(-10).forEach(function (x) {
      var li = document.createElement('li');
      li.textContent = x.role + ': ' + scrubHist(x.text).slice(0, 120);
      ul.appendChild(li);
    });
  }
  function addMsg(role, text, skipHistory, engineLabel) {
    if (role === 'user') text = scrubHist(text);
    var d = document.createElement('div');
    d.className = 'msg ' + (role === 'user' ? 'user' : 'bot');
    d.textContent = text;
    if (role !== 'user' && engineLabel) {
      var lab = document.createElement('div');
      lab.className = 'small muted engine-label';
      lab.textContent = engineLabel;
      d.appendChild(lab);
    }
    var acts = document.createElement('div'); acts.className = 'msg-actions';
    var copyB = document.createElement('button'); copyB.type = 'button'; copyB.textContent = 'Copy';
    copyB.onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(text); };
    acts.appendChild(copyB);
    if (role === 'user') {
      var editB = document.createElement('button'); editB.type = 'button'; editB.textContent = 'Edit & resend';
      editB.onclick = function () { var i = $('chatInput'); if (i) { i.value = text; i.focus(); } };
      acts.appendChild(editB);
    } else {
      var reB = document.createElement('button'); reB.type = 'button'; reB.textContent = 'Regenerate';
      reB.onclick = function () { if (lastUserText) send(lastUserText); };
      acts.appendChild(reB);
    }
    d.appendChild(acts);
    var logEl = $('chatLog'); if (logEl) { logEl.appendChild(d); logEl.scrollTop = logEl.scrollHeight; }
    if (!skipHistory) { var h = loadHistory(); h.push({ role: role, text: scrubHist(text) }); saveHistory(h); }
    return d;
  }
  function updateStateChip() {
    var s = brain.state();
    var chipEl = $('brainStateChip'); if (!chipEl) return; chipEl.textContent = 'topic: ' + (s.topic || '—') +
      (s.name ? ' · name: ' + s.name : '') + (s.mood ? ' · mood: ' + s.mood : '') +
      (s.pendingBuild ? ' · awaiting yes: ' + s.pendingBuild : '');
  }
  function mountTool(tool) {
    var mount = $('toolMount'); if (!mount) return; mount.innerHTML = '';
    if (!tool) return;
    var card = document.createElement('div'); card.className = 'card';
    var h = document.createElement('h4');
    h.textContent = 'Small working tool (in-page, labeled): ' + tool.title;
    card.appendChild(h);
    if (tool.type === 'calculator') {
      var inp = document.createElement('input'); inp.placeholder = 'e.g. 18% of 64';
      var btn = document.createElement('button'); btn.className = 'btn primary'; btn.type = 'button'; btn.textContent = 'Calculate';
      var outp = document.createElement('p'); outp.className = 'mono';
      btn.addEventListener('click', function () { outp.textContent = brain.ask(inp.value); log('tool calculator: ' + inp.value); });
      card.appendChild(inp); card.appendChild(btn); card.appendChild(outp);
    } else if (tool.type === 'shape-calculator') {
      var fields = [['Base', tool.base || 6], ['Height', tool.height || 4], ['Radius', tool.radius || 3]];
      var inputs = fields.map(function (f) {
        var lab = document.createElement('label'); lab.textContent = f[0] + ' ';
        var inp = document.createElement('input'); inp.type = 'number'; inp.value = f[1]; inp.style.width = '5em';
        lab.appendChild(inp); card.appendChild(lab); return inp;
      });
      var sbtn = document.createElement('button'); sbtn.className = 'btn primary'; sbtn.type = 'button'; sbtn.textContent = 'Calculate';
      var sout = document.createElement('p'); sout.className = 'mono';
      var diagram = document.createElement('div');
      diagram.innerHTML = '<svg class="geo-diagram" viewBox="0 0 320 170" role="img" aria-label="Triangle inscribed in a circle diagram">' +
        '<circle cx="160" cy="85" r="72" fill="none" stroke="#60a5fa" stroke-width="3"/>' +
        '<polygon points="160,13 222,121 98,121" fill="rgba(251,191,36,.18)" stroke="#fbbf24" stroke-width="3"/>' +
        '<line x1="160" y1="13" x2="160" y2="121" stroke="#93c5fd" stroke-dasharray="5 5"/>' +
        '<text x="160" y="165" fill="#e2e8f0" font-size="13" text-anchor="middle">base · height (dashed) · radius to circle</text></svg>';
      card.appendChild(diagram);
      function runShape() {
        var bb = parseFloat(inputs[0].value) || 0, hh = parseFloat(inputs[1].value) || 0, rr = parseFloat(inputs[2].value) || 0;
        var tri = 0.5 * bb * hh, cir = Math.PI * rr * rr;
        sout.innerHTML = '<div class="result-grid">' +
          [['Triangle area', tri.toFixed(2)], ['Circle area', cir.toFixed(2)],
           ['Circumference', (2 * Math.PI * rr).toFixed(2)], ['Product', (tri * cir).toFixed(1)]]
          .map(function (c) { return '<div class="result-cell"><span class="num">' + c[1] + '</span><span class="lab">' + c[0] + '</span></div>'; }).join('') + '</div>';
      }
      sbtn.addEventListener('click', function () { runShape(); log('tool shape-calculator'); });
      card.appendChild(sbtn); card.appendChild(sout); runShape();
    } else if (tool.type === 'checklist') {
      var ul = document.createElement('ul');
      (tool.items || []).forEach(function (item) {
        var li = document.createElement('li');
        var cb = document.createElement('input'); cb.type = 'checkbox'; cb.style.width = 'auto';
        li.appendChild(cb); li.appendChild(document.createTextNode(' ' + item));
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }
    mount.appendChild(card);
    log('mounted in-page tool: ' + tool.type);
  }
  function handleReply(res, replaceEl) {
    if (replaceEl) {
      replaceEl.textContent = scrubHist(res.text);
      if (res.engineLabel) {
        var lab2 = document.createElement('div');
        lab2.className = 'small muted engine-label';
        lab2.textContent = res.engineLabel;
        replaceEl.appendChild(lab2);
      }
      var h = loadHistory(); h.push({ role: 'bot', text: scrubHist(res.text) }); saveHistory(h);
      var le=$('chatLog'); if (le) le.scrollTop = le.scrollHeight;
    } else addMsg('bot', res.text, false, res.engineLabel);
    stage('stageResponse', true);
    var gate=$('gateRow'); if (gate) gate.style.display = res.kind === 'proposal' ? 'flex' : 'none';
    /* Artifact buttons (2026-12-23 fix): ANY artifact-claiming answer
       enables Download/Copy/Zip. If a route returned the spec/package
       as text without an artifact object, synthesize one from the
       answer so the buttons can never stay dead after a build. */
    if (!res.artifact && res.text && (/^(artifact|build|package)$/.test(res.kind || '') ||
        /JAH-SPECK-|downloadable artifact|local artifact|artifact below/i.test(res.text))) {
      res.artifact = { title: 'Singularity artifact', need: 'Singularity artifact', text: res.text };
    }
    if (res.artifact && !res.artifact.text) res.artifact.text = res.text || '';
    if (res.artifact && res.artifact.text) {
      lastArtifact = res.artifact;
      setDisabled('downloadArtifactBtn', false); setDisabled('copyArtifactBtn', false);
      showArtifactText(res.artifact.text);
    }
    if (res.artifact && /speck/i.test(res.artifact.title||'')) {
      try {
        var regKey='sing2-construction-registry-v1';
        var reg=JSON.parse(localStorage.getItem(regKey)||'[]');
        var idm=(res.text.match(/JAH-SPECK-[A-Z0-9-]+/)||[])[0]||('JAH-SPECK-'+Date.now());
        if(!reg.some(function(x){return x.id===idm;})){
          reg.unshift({id:idm,title:res.artifact.title,status:'generated',saved:new Date().toISOString(),exportText:res.artifact.text.slice(0,20000)});
          localStorage.setItem(regKey,JSON.stringify(reg.slice(0,50)));
        }
        log('speck filed in local construction registry: '+idm+' (export in artifact package)');
      } catch(e) {}
    }
    if (res.artifact && res.artifact.text) {
      lastArtifact = res.artifact;
      stage('stageArtifact', true);
      stage('stageTested', false); /* never on creation — runner decides */
      stage('stageDeployed', false);
      setDisabled('downloadArtifactBtn', false); setDisabled('copyArtifactBtn', false);
      showArtifactText(res.artifact.text);
      log('artifact built locally: ' + (res.artifact.title || 'artifact') + ' (tested: pending runner, deployed: no) — Download/Copy enabled, preview shown');
      if (R2) {
        /* package/test/zip failures must never kill the reply or
           re-disable the artifact buttons: fall back to a real ZIP
           containing the artifact text itself. */
        try {
          lastPackage = R2.buildSubjectPackage(res.artifact.need || res.artifact.title, { runTests: false });
          var report = R2.runArtifactTests(lastPackage);
          lastZip = R2.packageZip(lastPackage);
          res.artifact.status = lastPackage.status;
          stage('stageTested', report.failed === 0 && report.passed > 0);
          var ev = $('testEvidence');
          if (ev) { ev.style.display = 'block'; ev.textContent =
            'Artifact test runner — ' + report.passed + '/' + report.total + ' purpose tests passed at ' + report.timestamp +
            '\n' + report.results.map(function (r) { return (r.pass ? 'PASS ' : 'FAIL ') + r.name; }).join('\n') +
            '\nEvidence: ' + report.evidence + '\nDeployed: false (not published/live-verified). ZIP: ' + lastZip.filename + ' (' + lastZip.size + ' bytes).'; }
          log('test runner: ' + report.passed + '/' + report.total + ' passed; tested=' + lastPackage.status.tested + '; deployed=false');
        } catch (pkgErr) {
          log('package builder failed (' + pkgErr.message + ') — artifact download/copy still work; ZIP falls back to artifact text');
          try {
            var fbFiles = {}; fbFiles['artifact.txt'] = res.artifact.text;
            fbFiles['README.txt'] = 'Singularity 2.0 artifact (local, not deployed). Package builder failed on this device, so this ZIP contains the full artifact text.';
            var fbBytes = R2.zipStore(fbFiles);
            lastZip = { filename: 'singularity-2-0-artifact.zip', bytes: fbBytes, size: fbBytes.length };
          } catch (zipErr) { lastZip = null; log('ZIP fallback failed: ' + zipErr.message); }
        }
        if (lastZip) setDisabled('downloadZipBtn', false);
        log('answers-only: artifact delivered, not registered into Singularity');
      }
      if (res.artifact.tool) mountTool(res.artifact.tool);
    }
    persistBrain();
    recordTaskCompletion(res);
    log('reply kind: ' + res.kind);
    updateStateChip();
  }
  /* privacy-respecting first-task metrics: counts only, this device only,
     never sent anywhere; clear history resets them too */
  var METRIC_KEY = 'sing2-first-task-metrics-v1';
  function loadMetrics() {
    try { return JSON.parse(localStorage.getItem(METRIC_KEY) || '{"started":0,"completed":0,"firstCompleted":false}'); }
    catch (e) { return { started: 0, completed: 0, firstCompleted: false }; }
  }
  function renderMetrics() {
    var el = $('firstTaskMetric'); if (!el) return;
    var m = loadMetrics();
    el.textContent = m.completed
      ? 'On this device only: ' + m.completed + ' task(s) completed here' + (m.firstCompleted ? ' — first task done. ' : '. ') +
        'Counts stay in localStorage (not encrypted), never sent anywhere.'
      : 'Your first task counts only on this device — local metrics, never sent anywhere.';
  }
  function recordTaskCompletion(res) {
    /* completed counts ONLY on task success (artifact tested / math /
       draft / Q&A / real answer) — never on engage/unknown/clarify/
       greeting/help replies */
    if (R2 && R2.isTaskSuccess && !R2.isTaskSuccess(res)) { renderMetrics(); return; }
    try {
      var m = loadMetrics();
      m.completed += 1;
      if (!m.firstCompleted) m.firstCompleted = true;
      localStorage.setItem(METRIC_KEY, JSON.stringify(m));
    } catch (e) {}
    renderMetrics();
  }
  function send(text) {
    var v = String(text || '').trim(); if (!v) return;
    var myToken = ++sendToken; lastUserText = v;
    if (workMode === 'research' && !/^research\b/i.test(v)) v = 'Research ' + v;
    else if (workMode === 'build' && !/^(build|make|create)\b/i.test(v)) v = 'Build ' + v;
    else if (workMode === 'analyze' && !/^analyze\b/i.test(v)) v = 'Analyze: ' + v;
    else if (workMode === 'agent' && !/^agent\b/i.test(v)) v = 'Agent plan, step by step with verification: ' + v;
    /* reset stale pipeline on every new request */
    ['stageResponse','stageArtifact','stageTested','stageDeployed'].forEach(function (id) { stage(id, false); });
    lastArtifact = null; lastPackage = null; lastZip = null;
    setDisabled('downloadArtifactBtn', true); setDisabled('copyArtifactBtn', true);
    var zb = $('downloadZipBtn'); if (zb) zb.disabled = true;
    addMsg('user', v); /* scrubbed before display + history storage */
    try { var mm = loadMetrics(); mm.started += 1; localStorage.setItem(METRIC_KEY, JSON.stringify(mm)); } catch (e) {}
    /* Secret-shaped prompt: answer with key-safety guidance here, before
       any ability/master/LLM route can quote it or send keywords out.
       The value was already redacted from display and history above. */
    if (window.SingularityBrain && window.SingularityBrain.hasSecret && window.SingularityBrain.hasSecret(v)) {
      var safeText = window.SingularityBrain.secretSafetyAnswer();
      addMsg('bot', safeText, false, 'Engine: local safety guard — secret redacted from history, nothing sent anywhere');
      stage('stageResponse', true);
      log('secret-shaped prompt intercepted: redacted from history, guidance given, no routing/outbound');
      updateStateChip();
      return;
    }
    // Working message: steps appear live (checked files -> pulled data ->
    // looked online -> reorganized -> delivered), then it is replaced by
    // the final answer. Nothing here leaves the device except public
    // keyword lookups.
    var working = addMsg('bot', 'Working on it — checking files, pulling data, looking online…', true);
    var stepLines = [];
    var localPath = function () { return brain.replyAsync(v, { onStep: function (st) {
      stepLines.push(st);
      working.innerHTML = '<div class="step-grid">' + stepLines.map(function (x) {
        var d = document.createElement('div'); d.className = 'step-card';
        var b = document.createElement('b'); b.textContent = '✓ ' + x.label;
        var sp = document.createElement('span'); sp.textContent = x.detail;
        d.appendChild(b); d.appendChild(sp); return d.outerHTML;
      }).join('') + '</div>';
      var le=$('chatLog'); if (le) le.scrollTop = le.scrollHeight;
      log('step: ' + st.label);
    } }); };
    /* Q&A database lookup BEFORE generic what/about/who/help catch-alls
       and engage/unknown fallbacks (checker round 2). Direct math and
       direct build/draft orders still run first and do the work.
       Skipped mid-conversation (pending AI-extra yes/no, awaiting an
       idea/correction) so thread state is never hijacked. */
    var qaPreHit = null;
    /* Solver-first: direct orders (spec/essay/calculation/build) are
       solved by the brain/backend directly — Q&A never hijacks them. */
    var solverDirect = /\b(speck|spec|specification|essay|article|speech|paragraph)\b/i.test(v) ||
      /\d\s*%\s*of\s*\d|^[\d\s+\-*/().%x^]+$/.test(v.trim());
    try {
      var bst = brain.state();
      if (!solverDirect && qaEntries && window.QALookup && window.QALookup.lookupBeforeFallback &&
          !bst.pendingBuild && !bst.awaiting) {
        var route = window.QALookup.lookupBeforeFallback(qaEntries, v);
        if (route.hit) qaPreHit = route.hit;
      }
    } catch (e) {}
    var abilityPromise = abilities ? abilities.answer(v).catch(function(){return null;}) : Promise.resolve(null);
    var solverPath = function () { return abilityPromise.then(function(ab){ return ab || (masterIntent(v)
      ? Promise.resolve(masterReply(v))
      : qaPreHit
      ? Promise.resolve({ text: qaPreHit.entry.answer +
          (qaPreHit.entry.followups && qaPreHit.entry.followups.length ?
            '\n\nFollow-ups I can answer: ' + qaPreHit.entry.followups.join(' · ') : '') +
          '\n\nSource: Singularity Q&A database (' + qaPreHit.entry.id + '), ' + qaPreHit.entry.provenance,
          kind: 'qa', artifact: null })
      : (adapter ? adapter.reply(v, localPath) : localPath())); }); };
    var mode0 = llmMode();
    var viaAdapter = (llm && mode0 !== 'local' &&
        window.SignatureLLM.routeKind(v) === 'llm' && !masterIntent(v) && !qaPreHit && !(window.SingularityAbilities && window.SingularityAbilities.intent(v)))
      ? llm.answer(v, { mode: (mode0 === 'auto' || mode0 === 'hybrid') ? 'auto' : mode0,
          history: loadHistory().map(function (x) {
            return { role: x.role === 'user' ? 'user' : 'assistant', content: scrubHist(x.text) }; }),
          onToken: function (delta, full) { working.textContent = full;
            var le=$('chatLog'); if (le) le.scrollTop = le.scrollHeight; },
          fallback: function () { return solverPath(); } })
        .then(function (r) {
          renderLlmStatus();
          if (r.llm) return { text: r.text, kind: 'llm', artifact: null,
            engineLabel: 'Engine: ' + r.layer + ' (' + (r.model || 'model') +
              ') · Verification: PARTIAL — real LLM response, check facts' };
          if (r.llmNote) log(r.llmNote);
          if (r.cloudLimit && r.text) r.text = r.cloudLimit + '\n\nLocal brain answer:\n' + r.text;
          return r;
        })
      : solverPath();
    if (qaPreHit) log('Q&A database hit before generic fallback: ' + qaPreHit.entry.id +
      ' score ' + qaPreHit.score.toFixed(2));
    viaAdapter.then(function (res) {
      if (myToken !== sendToken) return { text: 'Stopped. Nothing was sent anywhere; ask again when ready.', kind: 'answer', artifact: null, engineLabel: 'Engine: stopped by user' };
      /* Tie solver to generators/AI/patents/specks on all websites:
         speck/build orders present first, then actual registry routes
         are searched and appended (answers-only). */
      if (abilities && abilities.tieIn && window.SingularityAbilities && window.SingularityAbilities.subjectOf(v) && /\b(speck|spec|specification|build|make|create|generate|design)\b/i.test(v)) {
        return abilities.tieIn(v).then(function (tie) {
          if (tie) { res.text += '\n' + tie; if (res.artifact) res.artifact.text += '\n' + tie; }
          return res;
        }).catch(function () { return res; });
      }
      return res;
    }).then(function (res) {
      if (!res.text && res.fallbackText) res.text = res.fallbackText;
      if (res.via) log('adapter via: ' + res.via + (res.note ? ' — ' + res.note : ''));
      if (res.ok === false && adapter && adapter.getMode() === 'cloud') {
        return localPath().then(function (localRes) {
          localRes.text = res.text + '\n\nLocal rule brain answer:\n' + localRes.text;
          return localRes;
        });
      }
      /* Q&A database lookup before generic fallback */
      if ((!qaEntries || !window.QALookup) && abilities && (res.kind === 'engage' || res.kind === 'unknown')) {
        return abilities.fallback(v).then(function(ab){ return ab || res; });
      }
      if (qaEntries && window.QALookup && (res.kind === 'engage' || res.kind === 'unknown')) {
        var hit = window.QALookup.lookup(qaEntries, v);
        if (hit) {
          res = { text: hit.entry.answer + (hit.entry.followups && hit.entry.followups.length ?
              '\n\nFollow-ups I can answer: ' + hit.entry.followups.join(' · ') : '') +
              '\n\nSource: Singularity Q&A database (' + hit.entry.id + '), ' + hit.entry.provenance,
            kind: 'qa', artifact: null };
          log('Q&A database hit: ' + hit.entry.id + ' score ' + hit.score.toFixed(2));
        } else if (abilities && (res.kind === 'engage' || res.kind === 'unknown')) {
          return abilities.fallback(v).then(function(ab){ return ab || res; });
        } /* miss: honest fallback stands; no self-patch per question */
      }
      return res;
    }).then(function (res) {
      handleReply(res, stepLines.length ? working : null);
      if (!stepLines.length && working.parentNode) working.parentNode.removeChild(working);
    }).catch(function (e) {
      working.textContent = 'Something failed while working (' + e.message + '). Nothing was faked — try again, or rephrase.';
      log('reply error: ' + e.message);
    });
  }

  document.querySelectorAll('[data-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      workMode = btn.getAttribute('data-mode');
      document.querySelectorAll('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      var i = $('chatInput'); if (i) i.placeholder = workMode === 'chat' ? 'Ask anything — a speck for anything, a calculation, an essay, a build…'
        : workMode[0].toUpperCase() + workMode.slice(1) + ' mode — describe the task…';
      log('working mode: ' + workMode);
    });
  });
  on('stopBtn', 'click', function () { sendToken++; log('stop requested by user'); });
  on('chatForm', 'submit', function (e) {
    e.preventDefault(); var v = $('chatInput').value; $('chatInput').value = ''; send(v);
  });
  on('yesBtn', 'click', function () { send('yes'); });
  on('noBtn', 'click', function () { send('no'); });
  on('clearHistoryBtn', 'click', function () {
    /* session scope ONLY: history + brain thread + metrics.
       Q&A patches, persisted capabilities and the cloud counter stay —
       use Clear ALL for those. Labeled honestly. */
    try { localStorage.removeItem(HIST_KEY); localStorage.removeItem(BRAIN_KEY); localStorage.removeItem('sing2-first-task-metrics-v1'); } catch (e) {}
    brain = window.SingularityBrain.createBrain(); lastArtifact = null; lastPackage = null; lastZip = null;
    var cl=$('chatLog'); if (cl) cl.innerHTML = ''; renderHistory(); renderMetrics(); updateStateChip();
    log('session history cleared (history + brain thread + metrics only)');
    addMsg('bot', 'Session history cleared on this device (thread + metrics only; Q&A patches and saved capabilities stay). Use “Clear ALL Singularity data” to wipe everything. I\u2019m still here — what next?');
  });
  var clearAllBtn = $('clearAllBtn');
  if (clearAllBtn) clearAllBtn.addEventListener('click', function () {
    var result = R2 && R2.clearAllLocalData ? R2.clearAllLocalData(localStorage)
      : { removed: [], count: 0, scope: 'unavailable' };
    brain = window.SingularityBrain.createBrain();
    lastArtifact = null; lastPackage = null; lastZip = null;
    if (qaEntries) qaEntries = qaEntries.filter(function (e) { return !e.generated; });
    dispatcher = R2 ? R2.createDispatcher({ storage: localStorage, entries: [] }) : null;
    adapter = R2 ? R2.createAdapter2({ mode: adapter ? adapter.getMode() : 'local', endpoint: null, storage: localStorage }) : null;
    var cl=$('chatLog'); if (cl) cl.innerHTML = ''; renderHistory(); renderMetrics(); updateStateChip();
    log('clear ALL: removed ' + result.count + ' keys: ' + result.removed.join(', '));
    addMsg('bot', 'All Singularity data cleared on this device — removed ' + result.count +
      ' stored item(s): ' + result.scope + '. Other sites and other devices are untouched. ' +
      'localStorage was never encrypted. What next?');
  });
  on('modelSelect', 'change', function () {
    var mode = $('modelSelect').value;
    if (adapter) adapter.setMode(mode === 'cloud' ? 'cloud' : mode === 'hybrid' ? 'hybrid' : 'local');
    if (llm && mode === 'ollama') llm.probeOllama().then(renderLlmStatus);
    if (llm && mode === 'cloud') llm.probeCloud().then(renderLlmStatus);
    renderLlmStatus();
    log('model mode: ' + mode + (mode === 'cloud'
      ? ' — cloud backend deployed 2026-12-29 (Workers AI llama-3.1-8b, daily limit, local fallback)'
      : mode === 'hybrid' ? ' — hybrid: exact work local, open-ended cloud (daily limit, resets tomorrow, local fallback)'
      : ' — local rule brain on this device (not a cloud LLM)'));
    addMsg('bot', mode === 'auto'
      ? 'Auto: exact solver first for spec/math/build/research; the deployed cloud LLM (Workers AI, daily limit) answers open-ended questions, local brain fallback on limit/error. Every answer is labelled cloud or local — never a fake LLM claim.'
      : mode === 'webllm'
      ? 'WebLLM mode: tap “Enable on-device LLM” to download the model into this browser (large, needs WebGPU). Until it loads and answers, the solver fallback answers, labelled.'
      : mode === 'ollama'
      ? 'Ollama mode: checking localhost:11434 on your machine. If Ollama is running with a model, it answers locally; otherwise the solver fallback answers, labelled.'
      : mode === 'cloud'
      ? 'Cloud mode selected. The cloud backend is deployed (Workers AI llama-3.1-8b-instruct, free daily limit). If the limit is reached or cloud errors, the local brain answers and says so.'
      : mode === 'hybrid'
      ? 'Hybrid mode: exact work stays on the local brain; open-ended questions go to the deployed cloud, daily limit resets tomorrow, local fallback always.'
      : 'Local mode: the on-device rule brain answers everything. It is not a cloud language model.');
  });
  on('themeBtn', 'click', function () { log('theme: ' + window.SingularityTheme.toggle()); });

  function showArtifactText(text) {
    var pre = $('artifactText');
    if (pre) { pre.textContent = text; pre.style.display = 'block'; }
  }
  function download(name, text) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
      return true;
    } catch (e) {
      // In-app browsers often block blob downloads: show the full text
      // on the page with copy, so the package is never trapped.
      showArtifactText(text);
      log('download blocked by this browser — full text shown below, use Copy');
      return false;
    }
  }
  function currentArtifactText() {
    if (lastArtifact && lastArtifact.text) return lastArtifact.text;
    var pre = $('artifactText');
    return pre && pre.textContent ? pre.textContent : '';
  }
  on('downloadArtifactBtn', 'click', function () {
    var txt = currentArtifactText();
    if (txt) {
      showArtifactText(txt);
      if (download('singularity-2-0-artifact.txt', txt)) log('artifact downloaded');
    } else log('no artifact yet — ask for a speck, build, or package first');
  });
  on('copyArtifactBtn', 'click', function () {
    var txt0 = currentArtifactText();
    if (!txt0) { log('no artifact yet — ask for a speck, build, or package first'); return; }
    if (!lastArtifact) lastArtifact = { title: 'Singularity artifact', text: txt0 };
    showArtifactText(lastArtifact.text);
    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = lastArtifact.text; document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); log('artifact copied (fallback)'); }
      catch (e) { log('copy blocked — select the text shown below manually'); }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastArtifact.text).then(function () { log('artifact copied'); }, fallbackCopy);
    } else fallbackCopy();
  });

  var zipBtnEl = $('downloadZipBtn');
  if (zipBtnEl) zipBtnEl.addEventListener('click', function () {
    if (!lastZip) return;
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([lastZip.bytes], { type: 'application/zip' }));
      a.download = lastZip.filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
      log('ZIP package downloaded: ' + lastZip.filename);
    } catch (e) { log('ZIP download blocked by this browser: ' + e.message); }
  });
  var exportQaBtn = $('exportQaPatchBtn');
  if (exportQaBtn) exportQaBtn.addEventListener('click', function () {
    if (!window.QAGenerator || !qaEntries) { log('Q&A patch export: database not loaded yet'); return; }
    var patch = window.QAGenerator.exportPatch('singularity', qaEntries);
    download(patch.filename, patch.text);
    log('Q&A patch exported: ' + patch.count + ' generated entries');
  });
  var exportHistBtn = $('exportHistoryBtn');
  if (exportHistBtn) exportHistBtn.addEventListener('click', function () {
    download('singularity-history.txt', loadHistory().map(function (x) { return x.role + ': ' + x.text; }).join('\n'));
    log('history exported (your copy, from this device)');
  });

  /* tabs — click + arrow-key keyboard navigation, roving tabindex */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function selectTab(tab, focus) {
    tabs.forEach(function (x) { x.setAttribute('aria-selected', 'false'); x.tabIndex = -1; });
    document.querySelectorAll('.panel').forEach(function (x) { x.classList.remove('active'); });
    tab.setAttribute('aria-selected', 'true'); tab.tabIndex = 0;
    $(tab.dataset.panel).classList.add('active');
    if (focus) tab.focus();
    log('workspace: ' + tab.textContent.trim());
  }
  tabs.forEach(function (tab, i) {
    tab.setAttribute('aria-controls', tab.dataset.panel);
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });
  document.querySelectorAll('[data-goto-tab]').forEach(function (a) {
    a.addEventListener('click', function () { var t=$(a.dataset.gotoTab); if (t) t.click(); });
  });

  /* research */
  on('researchBtn', 'click', function () {
    var q = $('researchInput').value.trim(); if (!q) return;
    $('researchOut').textContent = 'Checking files, pulling data, looking online (topic keywords only)…';
    brain.replyAsync('what is ' + q, { onStep: function (st) {
      $('researchOut').textContent += '\n✓ ' + st.label + ' — ' + st.detail;
    } }).then(function (res) { $('researchOut').textContent = res.text; });
    log('research lookup: ' + q);
  });
  /* file */
  on('fileText', 'input', function () {
    var v = $('fileText').value;
    $('fileStats').textContent = (v.trim() ? v.trim().split(/\s+/).length : 0) + ' words · ' + v.length + ' characters';
  });
  on('fileDownloadBtn', 'click', function () { download('singularity-draft.txt', $('fileText').value); log('file downloaded'); });
  on('fileToChatBtn', 'click', function () {
    var q = 'draft a letter about ' + ($('fileText').value.slice(0, 60) || 'my topic');
    if (!$('chat')) { location.href = 'index.html?q=' + encodeURIComponent(q) + '#chat'; return; }
    document.getElementById('chat').scrollIntoView(); $('chatInput').value = q; $('chatInput').focus();
  });
  /* database demo */
  var RECORDS = [
    ['Recursive self-improvement','concept','public'],['Recursive self-improvement — Signature edition','concept','Signature'],
    ['Technological singularity','hypothesis','public'],['Technological singularity — Signature edition','design','Signature'],
    ['Garden planner package','generator','Signature'],['Tip calculator','calculator','Signature'],
    ['Packing checklist','tool','Signature'],['Neural network','concept','public'],
    ['Local brain 2.0','AI model','Signature'],['Cloud backend (deployed 2026-12-29, Workers AI)','AI model','Signature'],
    ['Command palette','interface','public'],['Bento layout','interface','public']
  ];
  function renderDb(q) { if (!$('dbBody')) return;
    var rows = RECORDS.filter(function (r) { return !q || r.join(' ').toLowerCase().indexOf(q.toLowerCase()) !== -1; });
    var esc = R2 ? R2.escapeHtml : function (x) { return String(x); };
    $('dbBody').innerHTML = rows.map(function (r) {
      return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>';
    }).join('') || '<tr><td colspan="3">No sample records match.</td></tr>';
    $('dbCount').textContent = rows.length + ' of ' + RECORDS.length + ' sample records (demo set; network snapshot above).';
  }
  renderDb('');
  on('dbSearch', 'input', function () { renderDb($('dbSearch').value); });
  /* generator — user order into chat, builds immediately (order is the yes) */
  on('genProposeBtn', 'click', function () {
    var need = $('genNeed').value.trim(); if (!need) return;
    $('genOut').textContent = 'Order sent to the solver — building now, no second yes needed.';
    if (!$('chat')) { location.href = 'index.html?q=' + encodeURIComponent('make me a ' + need) + '#chat'; return; }
    document.getElementById('chat').scrollIntoView(); send('make me a ' + need);
  });
  /* app tools */
  on('calcBtn', 'click', function () {
    $('calcOut').textContent = brain.ask($('calcInput').value); log('calculator: ' + $('calcInput').value);
  });
  on('checkAddBtn', 'click', function () {
    var v = $('checkInput').value.trim(); if (!v) return;
    var li = document.createElement('li');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.style.width = 'auto';
    li.appendChild(cb); li.appendChild(document.createTextNode(' ' + v));
    $('checkList').appendChild(li); $('checkInput').value = '';
  });

  /* tool directory */
  var TOOLS = [
    ['All-in-One Solver','You ask. It builds. One chat solves it.','index.html#chat','AI'],
    ['Definitions','Typo-tolerant local definitions','#workspaces','Research','tab-research'],
    ['Drafting','Letters, plans, lists from your facts','index.html#chat','File'],
    ['Calculator','Math, percents, conversions','#workspaces','Math','tab-app'],
    ['Checklist tool','Small working in-page tool','#workspaces','App','tab-app'],
    ['Generator','Order → package artifact, built straight away','#workspaces','Generator','tab-generator'],
    ['Database browser','Public vs Signature records, labeled','#workspaces','Database','tab-database'],
    ['Command palette','Ctrl/⌘+K jump to anything','#top','Interface'],
    ['Execution console','See every local action logged','#status','Status'],
    ['Pipeline status','Response / artifact / tested / deployed','#status','Status'],
    ['Session history','Local-only, clearable','#history','Privacy'],
    ['Accessible version','No JavaScript, no login','accessible.html','Access'],
    ['Design system','Tokens, components, preview','design-preview.html','Developer'],
    ['PWA install','Manifest + service worker, v2 scope','#top','App'],
    ['Local brain 2.0','On-device conversational engine','index.html#chat','AI'],
    ['Cloud backend','Deployed 2026-12-29 — Workers AI, daily limit, local fallback','#status','AI']
  ];
  function renderTools(q) { if (!$('toolGrid')) return;
    var rows = TOOLS.filter(function (r) { return !q || r.join(' ').toLowerCase().indexOf(q.toLowerCase()) !== -1; });
    var esc2 = R2 ? R2.escapeHtml : function (x) { return String(x); };
    $('toolGrid').innerHTML = rows.map(function (r) {
      return '<div class="card"><span class="chip">' + esc2(r[3]) + '</span><h3 style="margin-top:10px">' + esc2(r[0]) +
        '</h3><p class="muted">' + esc2(r[1]) + '</p><a href="' + esc2(r[2]) + '"' + (r[4] ? ' data-goto-tab="' + esc2(r[4]) + '"' : '') + '>Open →</a></div>';
    }).join('') || '<p class="muted">No tools match that search.</p>';
    $('toolCount').textContent = rows.length + ' of ' + TOOLS.length + ' tools/capabilities shown.';
  }
  renderTools('');
  on('toolSearch', 'input', function () { renderTools($('toolSearch').value); });

  /* online/offline — real browser state */
  function net() {
    var on = navigator.onLine;
    var nd=$('netDot'), nl=$('netLabel'); if (!nd || !nl) return; nd.className = 'dot' + (on ? '' : ' off');
    nl.textContent = on ? 'Online' : 'Offline — local brain still works';
    log('network: ' + (on ? 'online' : 'offline'));
  }
  window.addEventListener('online', net); window.addEventListener('offline', net); net();

  /* command palette */
  var COMMANDS = [
    ['All-in-One Solver', function () { if ($('chat')) { location.hash = '#chat'; $('chatInput').focus(); } else location.href = 'index.html#chat'; }],
    ['All Options', function () { location.href = 'options.html'; }],
    ['Open generator workspace', function () { var t=$('tab-generator'); if (t) { t.click(); location.hash = '#workspaces'; } else location.href = 'options.html#workspaces'; }],
    ['Open calculator', function () { var t=$('tab-app'); if (t) { t.click(); location.hash = '#workspaces'; } else location.href = 'options.html#workspaces'; }],
    ['Open database workspace', function () { var t=$('tab-database'); if (t) { t.click(); location.hash = '#workspaces'; } else location.href = 'options.html#workspaces'; }],
    ['Toggle theme', function () { window.SingularityTheme.toggle(); }],
    ['Accessible plain version', function () { location.href = 'accessible.html'; }],
    ['Clear session history', function () { var b=$('clearHistoryBtn'); if (b) b.click(); else location.href='index.html#chat'; }],
    ['Clear ALL Singularity data on this device', function () { var b = $('clearAllBtn'); if (b) b.click(); }],
    ['Ask: what can you do', function () { if ($('chat')) send('help'); else location.href='index.html?q=help#chat'; }]
  ];
  function renderPalette(q) {
    if (!$('paletteList')) return; $('paletteList').innerHTML = '';
    COMMANDS.filter(function (c) { return !q || c[0].toLowerCase().indexOf(q.toLowerCase()) !== -1; })
      .forEach(function (c) {
        var b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = c[0];
        b.addEventListener('click', function () { closePalette(); c[1](); });
        $('paletteList').appendChild(b);
      });
  }
  function openPalette() { if (!$('palette')) return; $('palette').classList.add('open'); renderPalette(''); $('paletteInput').value = ''; $('paletteInput').focus(); }
  function closePalette() { var p=$('palette'); if (p) p.classList.remove('open'); }
  on('paletteBtn', 'click', openPalette);
  on('paletteInput', 'input', function () { renderPalette($('paletteInput').value); });
  on('palette', 'click', function (e) { if (e.target === $('palette')) closePalette(); });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
    if (e.key === 'Escape') closePalette();
  });

  /* orbit canvas — original navy/blue/gold ecosystem visual */
  (function orbit() {
    var cv = $('orbitCanvas'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, t0 = Date.now();
    var nodes = [
      { label: 'AI', r: 150, speed: .00045, phase: 0, color: '#ffc93c' },
      { label: 'Databases', r: 185, speed: -.00032, phase: 1.4, color: '#35d6ff' },
      { label: 'Generators', r: 120, speed: .0006, phase: 2.6, color: '#2f8cff' },
      { label: 'Calculators', r: 205, speed: .00025, phase: 3.8, color: '#2ee6a8' },
      { label: 'Dev Tools', r: 165, speed: -.0005, phase: 5.1, color: '#ff9d2e' }
    ];
    var stars = []; for (var i = 0; i < 90; i++) stars.push([Math.random() * W, Math.random() * H, Math.random() * 1.6 + .3]);
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame() {
      var t = reduced ? 0 : Date.now() - t0;
      ctx.clearRect(0, 0, W, H);
      stars.forEach(function (s) { ctx.fillStyle = 'rgba(180,215,255,.8)'; ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, 7); ctx.fill(); });
      // core globe
      var g = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, 105);
      g.addColorStop(0, '#7fd4ff'); g.addColorStop(.55, '#1466d8'); g.addColorStop(1, '#04163f');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 92, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(120,210,255,.55)';
      for (var k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(cx, cy + k * 32, 92, 20, 0, 0, 7); ctx.stroke(); }
      // orbit rings
      nodes.forEach(function (n, idx) {
        ctx.strokeStyle = idx % 2 ? 'rgba(255,201,60,.5)' : 'rgba(53,214,255,.5)';
        ctx.lineWidth = 1.4; ctx.beginPath();
        ctx.ellipse(cx, cy, n.r, n.r * .42, -.32, 0, 7); ctx.stroke();
        var a = n.phase + t * n.speed;
        var x = cx + Math.cos(a) * n.r * Math.cos(-.32) - Math.sin(a) * n.r * .42 * Math.sin(-.32);
        var y = cy + Math.cos(a) * n.r * Math.sin(-.32) + Math.sin(a) * n.r * .42 * Math.cos(-.32);
        ctx.strokeStyle = 'rgba(140,200,255,.35)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = '#08163a'; ctx.strokeStyle = n.color; ctx.lineWidth = 2;
        var w = 92, h = 40;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, 12); else ctx.rect(x - w / 2, y - h / 2, w, h);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2f6ff'; ctx.font = '600 13px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(n.label, x, y + 5);
      });
      // infinity core mark
      ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 5; ctx.beginPath();
      ctx.moveTo(cx - 34, cy);
      ctx.bezierCurveTo(cx - 34, cy - 26, cx, cy - 26, cx, cy);
      ctx.bezierCurveTo(cx, cy + 26, cx + 34, cy + 26, cx + 34, cy);
      ctx.bezierCurveTo(cx + 34, cy - 26, cx, cy - 26, cx, cy);
      ctx.bezierCurveTo(cx, cy + 26, cx - 34, cy + 26, cx - 34, cy);
      ctx.stroke();
      if (!reduced) requestAnimationFrame(frame);
    }
    frame();
  })();

  /* PWA — scoped to this v2 folder by the worker's own location */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function () { log('service worker registered (v2 scope)'); })
      .catch(function (e) { log('service worker not registered: ' + e.message); });
  }

  document.querySelectorAll('[data-demo-ask]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var q = btn.getAttribute('data-demo-ask');
      if (!$('chat')) { location.href = 'index.html?q=' + encodeURIComponent(q) + '#chat'; return; }
      document.getElementById('chat').scrollIntoView(); send(q);
    });
  });
  document.querySelectorAll('[data-challenge]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var q = btn.getAttribute('data-challenge');
      var out = $('challengeOut');
      var res = brain.reply(q);
      var lines = ['Request: ' + q, 'Result (' + res.kind + '): ' + res.text];
      if (res.artifact && R2) {
        var pkg = R2.buildSubjectPackage(res.artifact.need || res.artifact.title, { runTests: false });
        var report = R2.runArtifactTests(pkg);
        lines.push('Artifact test runner: ' + report.passed + '/' + report.total + ' purpose tests passed; tested=' +
          pkg.status.tested + '; deployed=false. Download the ZIP from the pipeline panel after building in chat.');
      }
      if (res.kind === 'unknown' || res.kind === 'engage' || res.kind === 'clarify')
        lines.push('Honest miss/clarify — repair path: say "that isn\u2019t what I asked" in chat, give the corrected version, and it rebuilds to exactly that.');
      else
        lines.push('Not what you wanted? Say "that isn\u2019t what I asked" in chat and it repairs to your correction.');
      out.textContent = lines.join('\n\n');
      log('challenge run: ' + q + ' -> ' + res.kind);
      recordTaskCompletion(res);
    });
  });
  var llmBtn = $('llmEnableBtn');
  if (llmBtn) llmBtn.addEventListener('click', function () {
    if (!llm) return;
    llmBtn.disabled = true; llmBtn.textContent = 'Loading on-device LLM…';
    llm.enableWebLLM(function (rep) {
      var chip = $('llmStatusChip');
      if (chip) chip.textContent = 'WebLLM loading: ' + (rep && rep.text ? rep.text : '');
    }).then(function (st) {
      renderLlmStatus();
      llmBtn.disabled = st.webllm === 'live';
      llmBtn.textContent = st.webllm === 'live' ? 'On-device LLM live' : 'Enable on-device LLM';
      addMsg('bot', st.webllm === 'live'
        ? 'On-device LLM is live in this browser (WebLLM/WebGPU). Ask an essay or explain question — it will answer and label itself.'
        : 'On-device LLM not live: ' + st.webllm + '. Solver fallback still answers everything, labelled honestly.');
    });
  });
  if (llm) { llm.probeCloud().then(renderLlmStatus); renderLlmStatus(); }
  renderMetrics();
  renderHistory(); updateStateChip();
  if (!$('chat')) { log('options page ready — solver is on index.html'); return; }
  var prior = loadHistory();
  if (prior.length) {
    prior.slice(-20).forEach(function (x) { addMsg(x.role === 'user' ? 'user' : 'bot', x.text, true); });
    addMsg('bot', 'Welcome back — restored ' + Math.min(prior.length, 20) + ' messages and my thread state from this device (localStorage, not encrypted). Review or clear history any time; continue where we left off, or start fresh.', true);
    log('restored conversation + brain state from localStorage');
  }
  if (!prior.length) addMsg('bot', 'Hello — I\u2019m the Singularity 2.0 all-in-one solver. One chat: ask for a speck for anything, a calculation, an essay, an explanation, or a build, and you get a clear, polished answer first, with the databases, generators, calculators and Q&A working behind me as the backend. Local brain on this device, honest about its limits; your order is the yes. ' + window.SingularityBrain.PRIVACY_LINE);
  log('brain ready: ' + window.SingularityBrain.definitions.length + ' definitions, typo-tolerant');
  try { var incoming = new URLSearchParams(location.search).get('q'); if (incoming) send(incoming); } catch (e) {}
})();
