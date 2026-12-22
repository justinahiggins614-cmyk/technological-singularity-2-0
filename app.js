/* Singularity 2.0 app wiring — chat, workspaces, pipeline, directory,
   command palette, orbit canvas, online/offline, local history.
   Privacy: questions/answers stay on this device (localStorage in this
   browser only), never sent to a server, no analytics/tracking, other
   users cannot see them. ONLY outbound: public lookup with topic
   keywords only (database index, api counts, ecosystem registry,
   Wikipedia). By Anonymous of Peace. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var brain = window.SingularityBrain.createBrain();
  var lastArtifact = null;
  var HIST_KEY = 'singularity-v2-history';

  function log(msg) {
    var c = $('consoleLog');
    c.textContent += '\n[' + new Date().toLocaleTimeString() + '] ' + msg;
    c.scrollTop = c.scrollHeight;
  }
  function stage(id, on) { $(id).classList.toggle('done', !!on); }
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveHistory(h) { try { localStorage.setItem(HIST_KEY, JSON.stringify(h.slice(-40))); } catch (e) {} renderHistory(); }
  function renderHistory() {
    var h = loadHistory(), ul = $('historyList');
    ul.innerHTML = h.length ? '' : '<li>No session history yet.</li>';
    h.slice(-10).forEach(function (x) {
      var li = document.createElement('li');
      li.textContent = x.role + ': ' + String(x.text).slice(0, 120);
      ul.appendChild(li);
    });
  }
  function addMsg(role, text, skipHistory) {
    var d = document.createElement('div');
    d.className = 'msg ' + (role === 'user' ? 'user' : 'bot');
    d.textContent = text;
    $('chatLog').appendChild(d);
    $('chatLog').scrollTop = $('chatLog').scrollHeight;
    if (!skipHistory) { var h = loadHistory(); h.push({ role: role, text: text }); saveHistory(h); }
    return d;
  }
  function updateStateChip() {
    var s = brain.state();
    $('brainStateChip').textContent = 'topic: ' + (s.topic || '—') +
      (s.name ? ' · name: ' + s.name : '') + (s.mood ? ' · mood: ' + s.mood : '') +
      (s.pendingBuild ? ' · awaiting yes: ' + s.pendingBuild : '');
  }
  function mountTool(tool) {
    var mount = $('toolMount'); mount.innerHTML = '';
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
      replaceEl.textContent = res.text;
      var h = loadHistory(); h.push({ role: 'bot', text: res.text }); saveHistory(h);
      $('chatLog').scrollTop = $('chatLog').scrollHeight;
    } else addMsg('bot', res.text);
    stage('stageResponse', true);
    $('gateRow').style.display = res.kind === 'proposal' ? 'flex' : 'none';
    if (res.artifact) {
      lastArtifact = res.artifact;
      stage('stageArtifact', true);
      stage('stageTested', true);
      $('downloadArtifactBtn').disabled = false;
      $('copyArtifactBtn').disabled = false;
      log('artifact built locally: ' + res.artifact.title + ' (deployed: no)');
      if (res.artifact.tool) mountTool(res.artifact.tool);
    }
    log('reply kind: ' + res.kind);
    updateStateChip();
  }
  function send(text) {
    var v = String(text || '').trim(); if (!v) return;
    addMsg('user', v);
    // Working message: steps appear live (checked files -> pulled data ->
    // looked online -> reorganized -> delivered), then it is replaced by
    // the final answer. Nothing here leaves the device except public
    // keyword lookups.
    var working = addMsg('bot', 'Working on it — checking files, pulling data, looking online…', true);
    var stepLines = [];
    brain.replyAsync(v, { onStep: function (st) {
      stepLines.push(st);
      working.innerHTML = '<div class="step-grid">' + stepLines.map(function (x) {
        var d = document.createElement('div'); d.className = 'step-card';
        var b = document.createElement('b'); b.textContent = '✓ ' + x.label;
        var sp = document.createElement('span'); sp.textContent = x.detail;
        d.appendChild(b); d.appendChild(sp); return d.outerHTML;
      }).join('') + '</div>';
      $('chatLog').scrollTop = $('chatLog').scrollHeight;
      log('step: ' + st.label);
    } }).then(function (res) {
      handleReply(res, stepLines.length ? working : null);
      if (!stepLines.length && working.parentNode) working.parentNode.removeChild(working);
    }).catch(function (e) {
      working.textContent = 'Something failed while working (' + e.message + '). Nothing was faked — try again, or rephrase.';
      log('reply error: ' + e.message);
    });
  }

  $('chatForm').addEventListener('submit', function (e) {
    e.preventDefault(); var v = $('chatInput').value; $('chatInput').value = ''; send(v);
  });
  $('yesBtn').addEventListener('click', function () { send('yes'); });
  $('noBtn').addEventListener('click', function () { send('no'); });
  $('clearHistoryBtn').addEventListener('click', function () {
    try { localStorage.removeItem(HIST_KEY); } catch (e) {} brain = window.SingularityBrain.createBrain(); lastArtifact = null;
    $('chatLog').innerHTML = ''; renderHistory(); log('session history cleared');
    addMsg('bot', 'History cleared on this device. I\u2019m still here — what next?');
  });
  $('modelSelect').addEventListener('change', function () {
    log('model selection: ' + $('modelSelect').value + ' (cloud option disabled until deployed)');
  });
  $('themeBtn').addEventListener('click', function () { log('theme: ' + window.SingularityTheme.toggle()); });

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
  $('downloadArtifactBtn').addEventListener('click', function () {
    if (lastArtifact) {
      showArtifactText(lastArtifact.text);
      if (download('singularity-2-0-artifact.txt', lastArtifact.text)) log('artifact downloaded');
    }
  });
  $('copyArtifactBtn').addEventListener('click', function () {
    if (!lastArtifact) return;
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

  /* tabs */
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.panel').forEach(function (x) { x.classList.remove('active'); });
      tab.setAttribute('aria-selected', 'true');
      $(tab.dataset.panel).classList.add('active');
      log('workspace: ' + tab.textContent.trim());
    });
  });
  document.querySelectorAll('[data-goto-tab]').forEach(function (a) {
    a.addEventListener('click', function () { $(a.dataset.gotoTab).click(); });
  });

  /* research */
  $('researchBtn').addEventListener('click', function () {
    var q = $('researchInput').value.trim(); if (!q) return;
    $('researchOut').textContent = 'Checking files, pulling data, looking online (topic keywords only)…';
    brain.replyAsync('what is ' + q, { onStep: function (st) {
      $('researchOut').textContent += '\n✓ ' + st.label + ' — ' + st.detail;
    } }).then(function (res) { $('researchOut').textContent = res.text; });
    log('research lookup: ' + q);
  });
  /* file */
  $('fileText').addEventListener('input', function () {
    var v = $('fileText').value;
    $('fileStats').textContent = (v.trim() ? v.trim().split(/\s+/).length : 0) + ' words · ' + v.length + ' characters';
  });
  $('fileDownloadBtn').addEventListener('click', function () { download('singularity-draft.txt', $('fileText').value); log('file downloaded'); });
  $('fileToChatBtn').addEventListener('click', function () {
    document.getElementById('chat').scrollIntoView();
    $('chatInput').value = 'draft a letter about ' + ($('fileText').value.slice(0, 60) || 'my topic');
    $('chatInput').focus();
  });
  /* database demo */
  var RECORDS = [
    ['Recursive self-improvement','concept','public'],['Recursive self-improvement — Signature edition','concept','Signature'],
    ['Technological singularity','hypothesis','public'],['Technological singularity — Signature edition','design','Signature'],
    ['Garden planner package','generator','Signature'],['Tip calculator','calculator','Signature'],
    ['Packing checklist','tool','Signature'],['Neural network','concept','public'],
    ['Local brain 2.0','AI model','Signature'],['Cloud backend (code-ready, not deployed)','AI model','Signature'],
    ['Command palette','interface','public'],['Bento layout','interface','public']
  ];
  function renderDb(q) {
    var rows = RECORDS.filter(function (r) { return !q || r.join(' ').toLowerCase().indexOf(q.toLowerCase()) !== -1; });
    $('dbBody').innerHTML = rows.map(function (r) {
      return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>';
    }).join('') || '<tr><td colspan="3">No sample records match.</td></tr>';
    $('dbCount').textContent = rows.length + ' of ' + RECORDS.length + ' sample records (demo set; network snapshot above).';
  }
  renderDb('');
  $('dbSearch').addEventListener('input', function () { renderDb($('dbSearch').value); });
  /* generator — user order into chat, builds immediately (order is the yes) */
  $('genProposeBtn').addEventListener('click', function () {
    var need = $('genNeed').value.trim(); if (!need) return;
    $('genOut').textContent = 'Order sent to chat — building now, no second yes needed.';
    document.getElementById('chat').scrollIntoView();
    send('make me a ' + need);
  });
  /* app tools */
  $('calcBtn').addEventListener('click', function () {
    $('calcOut').textContent = brain.ask($('calcInput').value); log('calculator: ' + $('calcInput').value);
  });
  $('checkAddBtn').addEventListener('click', function () {
    var v = $('checkInput').value.trim(); if (!v) return;
    var li = document.createElement('li');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.style.width = 'auto';
    li.appendChild(cb); li.appendChild(document.createTextNode(' ' + v));
    $('checkList').appendChild(li); $('checkInput').value = '';
  });

  /* tool directory */
  var TOOLS = [
    ['Secretary chat','You ask. It builds.','#chat','AI'],
    ['Definitions','Typo-tolerant local definitions','#workspaces','Research','tab-research'],
    ['Drafting','Letters, plans, lists from your facts','#chat','File'],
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
    ['Local brain 2.0','On-device conversational engine','#chat','AI'],
    ['Cloud backend','Code-ready, NOT deployed','#status','AI']
  ];
  function renderTools(q) {
    var rows = TOOLS.filter(function (r) { return !q || r.join(' ').toLowerCase().indexOf(q.toLowerCase()) !== -1; });
    $('toolGrid').innerHTML = rows.map(function (r) {
      return '<div class="card"><span class="chip">' + r[3] + '</span><h3 style="margin-top:10px">' + r[0] +
        '</h3><p class="muted">' + r[1] + '</p><a href="' + r[2] + '"' + (r[4] ? ' data-goto-tab="' + r[4] + '"' : '') + '>Open →</a></div>';
    }).join('') || '<p class="muted">No tools match that search.</p>';
    $('toolCount').textContent = rows.length + ' of ' + TOOLS.length + ' tools/capabilities shown.';
  }
  renderTools('');
  $('toolSearch').addEventListener('input', function () { renderTools($('toolSearch').value); });

  /* online/offline — real browser state */
  function net() {
    var on = navigator.onLine;
    $('netDot').className = 'dot' + (on ? '' : ' off');
    $('netLabel').textContent = on ? 'Online' : 'Offline — local brain still works';
    log('network: ' + (on ? 'online' : 'offline'));
  }
  window.addEventListener('online', net); window.addEventListener('offline', net); net();

  /* command palette */
  var COMMANDS = [
    ['Go to chat', function () { location.hash = '#chat'; $('chatInput').focus(); }],
    ['Open generator workspace', function () { $('tab-generator').click(); location.hash = '#workspaces'; }],
    ['Open calculator', function () { $('tab-app').click(); location.hash = '#workspaces'; }],
    ['Open database workspace', function () { $('tab-database').click(); location.hash = '#workspaces'; }],
    ['Toggle theme', function () { window.SingularityTheme.toggle(); }],
    ['Accessible plain version', function () { location.href = 'accessible.html'; }],
    ['Clear session history', function () { $('clearHistoryBtn').click(); }],
    ['Ask: what can you do', function () { send('help'); }]
  ];
  function renderPalette(q) {
    $('paletteList').innerHTML = '';
    COMMANDS.filter(function (c) { return !q || c[0].toLowerCase().indexOf(q.toLowerCase()) !== -1; })
      .forEach(function (c) {
        var b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = c[0];
        b.addEventListener('click', function () { closePalette(); c[1](); });
        $('paletteList').appendChild(b);
      });
  }
  function openPalette() { $('palette').classList.add('open'); renderPalette(''); $('paletteInput').value = ''; $('paletteInput').focus(); }
  function closePalette() { $('palette').classList.remove('open'); }
  $('paletteBtn').addEventListener('click', openPalette);
  $('paletteInput').addEventListener('input', function () { renderPalette($('paletteInput').value); });
  $('palette').addEventListener('click', function (e) { if (e.target === $('palette')) closePalette(); });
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

  renderHistory(); updateStateChip();
  addMsg('bot', 'Hello, explorer. I\u2019m the Singularity 2.0 secretary — local brain on this device, honest about its limits. Ask me anything I can really answer, draft with me, or tell me to build something and I\u2019ll check the files, pull the data, look online, reorganize it, and deliver — your order is the yes. ' + window.SingularityBrain.PRIVACY_LINE);
  log('brain ready: ' + window.SingularityBrain.definitions.length + ' definitions, typo-tolerant');
})();
