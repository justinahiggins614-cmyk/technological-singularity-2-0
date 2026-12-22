/* Completion-phase UI: workspace demos, registry search, recursive test,
   complete-package download. textContent only for user/record text (XSS-safe). */
(function () {
  'use strict';
  var C = window.SingularityCompletion; if (!C) return;
  function $(id) { return document.getElementById(id); }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }
  var demos = {
    research: ['Sample input: recursve self improvment', 'Sample output: Recursive self-improvement — a system that improves itself, each version better at improving. Try it above; download the result.'],
    file: ['Sample input: Dear Sam, the schedule changes Friday.', 'Sample output: 7 words, draft saved as .txt on your device.'],
    database: ['Sample input: search "calculator"', 'Sample output: Tip calculator · calculator · Signature (public vs Signature labeled).'],
    generator: ['Sample input: garden planner', 'Sample output: complete package — database, generator, calculator where one fits, page, AI, tests, download.'],
    app: ['Sample input: 15% of 80', 'Sample output: 12. Checklist adds and checks items on-device.']
  };
  Object.keys(demos).forEach(function (k) {
    var el = $('demo-' + k); if (el) el.textContent = demos[k].join('  ');
    var btn = $('demoDl-' + k);
    if (btn) btn.addEventListener('click', function () { download('singularity-demo-' + k + '.txt', demos[k].join('\n')); });
  });
  var recBtn = $('recursiveBtn');
  if (recBtn) recBtn.addEventListener('click', function () {
    var r = C.recursiveTest();
    $('recursiveOut').textContent = 'Generations built and registered: ' + r.generations.join(' -> ') +
      '. Second generator ran independently (' + r.records2.length + ' records), third reused from registry (' +
      r.records3.length + ' records). Registry now holds ' + r.registry.counts().total + ' capabilities.';
  });
  var pkgBtn = $('packageBtn');
  if (pkgBtn) pkgBtn.addEventListener('click', function () {
    var need = ($('packageNeed').value || 'garden planner').trim();
    var pkg = C.buildPackage(need);
    var text = Object.keys(pkg.files).map(function (f) { return '===== ' + f + ' =====\n' + pkg.files[f]; }).join('\n');
    download(pkg.id + '-complete-package.txt', text);
    $('packageOut').textContent = 'Package downloaded: ' + pkg.manifest.length + ' files (requirements, architecture, source, zero dependencies, run, tests, report, repair). Status: artifact built, harness-tested, NOT deployed until published and verified live.';
  });
  var search = $('capSearch');
  if (search && window.fetch) {
    fetch('completion/capabilities.json').then(function (r) { return r.json(); }).then(function (d) {
      var reg = C.makeRegistry(d.capabilities);
      $('capCount').textContent = d.counts.total + ' capabilities registered · ' + d.counts.live + ' live · ' + d.counts.package + ' package (labeled, not serving). Each carries input/output schema, permissions, version, tests, health.';
      search.addEventListener('input', function () {
        var hits = reg.find(search.value).slice(0, 12), ul = $('capResults'); ul.textContent = '';
        hits.forEach(function (c) {
          var li = document.createElement('li');
          li.textContent = c.name + ' — ' + c.category + ' · ' + c.status + ' · v' + c.version + ' · ' + c.health;
          ul.appendChild(li);
        });
        if (!hits.length) ul.textContent = 'No registered capability matches — honest empty, nothing invented.';
      });
    }).catch(function () { $('capCount').textContent = 'Registry file: completion/capabilities.json (open it directly if this list cannot load offline).'; });
  }
})();
