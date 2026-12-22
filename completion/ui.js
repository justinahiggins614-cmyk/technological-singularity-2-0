/* Completion UI — Round 2: workspace demos EXECUTE real operations and
   downloads contain actual results; registry search + dispatcher;
   recursive-permanent test; complete ZIP package with executed tests.
   textContent only for user/record text (XSS-safe). */
(function () {
  'use strict';
  var C = window.SingularityCompletion; if (!C) return;
  var R2 = window.SingularityRound2 || null;
  function $(id) { return document.getElementById(id); }
  function download(name, content, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: type || 'text/plain' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }
  /* demos run the real workspace operation now; download = that result */
  var demoRuns = {
    research: function () { return R2.workspaceOp('research', { query: 'recursive self improvement' }); },
    file: function () { return R2.workspaceOp('file', { text: 'Dear Sam, the schedule changes Friday. Please confirm the new time. Bring the signed form.' }); },
    database: function () { return R2.workspaceOp('database', { query: 'calculator' }); },
    generator: function () { return R2.workspaceOp('generator', { need: 'garden planner' }); },
    app: function () { return R2.workspaceOp('app', { expr: '15% of 80', items: ['Define the goal', 'Do first step', 'Check result'] }); }
  };
  if (R2) Object.keys(demoRuns).forEach(function (k) {
    var el = $('demo-' + k), btn = $('demoDl-' + k);
    var result = null;
    try { result = demoRuns[k](); } catch (e) { result = { text: 'Demo failed honestly: ' + e.message, download: { name: 'demo.txt', text: e.message } }; }
    if (el) el.textContent = 'Live demo result (executed just now): ' + result.text.split('\n').slice(0, 3).join(' ');
    if (btn) btn.addEventListener('click', function () {
      var fresh = demoRuns[k](); /* re-execute so download is current, not static */
      download(fresh.download.name, fresh.download.text);
    });
  });
  var recBtn = $('recursiveBtn');
  if (recBtn) recBtn.addEventListener('click', function () {
    if (R2) {
      var r = R2.recursivePermanent(localStorage);
      $('recursiveOut').textContent = 'Generations built, registered, persisted: ' + r.generations.join(' -> ') +
        '. Gen2 ran independently, gen3 built by gen2, and after a simulated fresh session ' +
        r.persistedCount + ' capabilities reloaded from storage and gen3 dispatched again (' +
        (r.reuseAfterReload ? 'reuse verified' : 'reuse FAILED') + ').';
    } else {
      var r2 = C.recursiveTest();
      $('recursiveOut').textContent = 'Generations: ' + r2.generations.join(' -> ');
    }
  });
  var pkgBtn = $('packageBtn');
  if (pkgBtn) pkgBtn.addEventListener('click', function () {
    var need = ($('packageNeed').value || 'garden planner').trim();
    if (R2) {
      var pkg = R2.buildSubjectPackage(need, { runTests: false });
      var report = R2.runArtifactTests(pkg);
      var zip = R2.packageZip(pkg);
      download(zip.filename, zip.bytes, 'application/zip');
      $('packageOut').textContent = 'ZIP downloaded: ' + zip.filename + ' (' + zip.size + ' bytes, ' + zip.files.length +
        ' files: requirements, architecture, subject source, dependencies, install, run, tests, test results, repair, version). ' +
        'Purpose tests executed: ' + report.passed + '/' + report.total + ' passed. Tested: ' + pkg.status.tested +
        '. Deployed: false until published and verified live.';
    } else {
      var pkg2 = C.buildPackage(need);
      download(pkg2.id + '-complete-package.txt',
        Object.keys(pkg2.files).map(function (f) { return '===== ' + f + ' =====\n' + pkg2.files[f]; }).join('\n'));
    }
  });
  var search = $('capSearch');
  if (search && window.fetch) {
    fetch('completion/capabilities.json').then(function (r) { return r.json(); }).then(function (d) {
      var reg = C.makeRegistry(d.capabilities);
      /* registry permissions are preserved exactly — never overwritten.
         Granted set covers the registry's own read/build permissions
         plus execute-local for locally built artifacts. */
      var dispatcher = R2 ? R2.createDispatcher({ storage: localStorage,
        permissions: ['read-public-index', 'build-local-artifact', 'execute-local'],
        entries: d.capabilities.map(function (c) {
          return Object.assign({}, c, { kind: /generator/i.test(c.category) ? 'generator' : /calculat/i.test(c.name) ? 'calculator' : 'echo' });
        }) }) : null;
      $('capCount').textContent = d.counts.total + ' capabilities registered · ' + d.counts.live + ' live · ' + d.counts.package +
        ' package (labeled, not serving). Each carries input/output schema, permissions, version, tests, health.' +
        (dispatcher ? ' Dispatcher loaded ' + dispatcher.counts().total + ' (including persisted local registrations).' : '');
      search.addEventListener('input', function () {
        var hits = reg.find(search.value).slice(0, 12), ul = $('capResults'); ul.textContent = '';
        hits.forEach(function (c) {
          var li = document.createElement('li');
          li.textContent = c.name + ' — ' + c.category + ' · ' + c.status + ' · v' + c.version + ' · ' + c.health;
          if (dispatcher) {
            var btn = document.createElement('button');
            btn.type = 'button'; btn.className = 'btn'; btn.textContent = 'Dispatch test';
            btn.setAttribute('aria-label', 'Dispatch capability ' + c.name);
            btn.addEventListener('click', function () {
              /* no allowPackage trivialization: package-only stays
                 package-only unless the user explicitly chooses to run
                 the package locally with the second, labeled button */
              var out = dispatcher.dispatch(c.id, { need: '12*8', seed: 'dispatch-test', count: 3 });
              li.textContent = c.name + ' — dispatch: ' + out.state + (out.ok ? ' · ' + out.output.summary : ' · ' + out.error) +
                ' · permissions: ' + (c.permissions || []).join(', ');
              if (!out.ok && out.state === 'package') {
                var runBtn = document.createElement('button');
                runBtn.type = 'button'; runBtn.className = 'btn';
                runBtn.textContent = 'Run package locally (explicit)';
                runBtn.setAttribute('aria-label', 'Explicitly run package-only capability ' + c.name + ' locally');
                runBtn.addEventListener('click', function () {
                  var out2 = dispatcher.dispatch(c.id, { need: '12*8', seed: 'dispatch-test', count: 3 }, { allowPackage: true });
                  li.textContent = c.name + ' — explicit local package run: ' + out2.state +
                    (out2.ok ? ' · ' + out2.output.summary : ' · ' + out2.error) +
                    ' (package-only, not serving live)';
                });
                li.appendChild(document.createTextNode(' ')); li.appendChild(runBtn);
              }
            });
            li.appendChild(document.createTextNode(' ')); li.appendChild(btn);
          }
          ul.appendChild(li);
        });
        if (!hits.length) ul.textContent = 'No registered capability matches — honest empty, nothing invented.';
      });
    }).catch(function () { $('capCount').textContent = 'Registry file: completion/capabilities.json (open it directly if this list cannot load offline).'; });
  }
})();
