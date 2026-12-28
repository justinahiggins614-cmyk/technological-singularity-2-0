/* Database explorer UI (original plain + 2.0 share this; page sets
   window.DB_VERSION). Browse/search records, own database AI chat,
   download records, separate phone-app package, network links. */
(function () {
  'use strict';
  var C = window.DB_CORE, version = window.DB_VERSION || '2.0';
  var params = new URLSearchParams(location.search);
  var dbId = params.get('db') || 'jobs';
  var el = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  fetch(C.recordsPath(dbId)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (db) {
    var records = db.records || [];
    document.title = db.name + (version === 'original' ? ' (Original)' : ' 2.0') + ' — Singularity';
    el('dbTitle').textContent = db.name + (version === 'original' ? ' — Original' : ' — 2.0');
    el('dbMeta').innerHTML = records.length + ' records · own database · own AI · ' +
      (version === 'original'
        ? '<a href="database.html?db=' + encodeURIComponent(dbId) + '">2.0 version</a>'
        : '<a href="database-original.html?db=' + encodeURIComponent(dbId) + '">Original version</a>') +
      ' · <a href="./">All databases</a> · <a href="../">Singularity Solver (networked)</a> · <a href="../capabilities/">Capability registry</a>' +
      (db.website ? ' · <a href="' + esc(db.website) + '">Its website</a>' : '') +
      '<br>Static — runs now, free, offline after first load. Cloud database AI / non-static API: spec-ready, NOT deployed. No fake backend.';
    el('aiName').textContent = (db.ai && db.ai.name) || (db.name + ' AI');
    function render(list) {
      el('count').textContent = list.length + ' of ' + records.length + ' records';
      el('records').innerHTML = (!list.length ? '<div class="card"><b>No records match.</b><p>Try fewer words, ask the database AI above, or download all records. Nothing is hidden — this database holds ' + records.length + ' records.</p></div>' : '') + list.slice(0, 300).map(function (r) {
        return '<div class="card"><b>' + esc(r.title) + '</b> <span class="badge">' + esc(r.category) + '</span><p>' + esc(r.summary || '') + '</p>' +
          (r.url ? '<a href="' + esc(r.url) + '">Open</a> ' : '') +
          (r.database ? '<a href="' + esc(r.database) + '">Its own database + AI</a>' : '') + '</div>';
      }).join('') + (list.length > 300 ? '<p>Showing first 300 — search to narrow, or download all.</p>' : '');
    }
    render(records);
    el('search').addEventListener('input', function () { render(C.searchRecords(records, el('search').value)); });
    function ask() {
      var q = el('aiInput').value.trim(); if (!q) return;
      el('aiLog').innerHTML += '<div class="card"><b>You:</b> ' + esc(q) + '</div>' +
        '<div class="card"><b>' + esc((db.ai && db.ai.name) || 'Database AI') + ':</b><pre>' + esc(C.answerQuery(db, records, q)) + '</pre></div>';
      el('aiInput').value = '';
    }
    el('aiBtn').addEventListener('click', ask);
    el('aiInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(); });
    el('dlTxt').addEventListener('click', function () {
      download(dbId.replace(/[^a-z0-9]+/gi, '-') + '-records.txt',
        db.name + '\n' + records.length + ' records. Free to use. By Anonymous of Peace.\n\n' +
        records.map(function (r) { return r.title + ' [' + r.category + ']\n' + (r.summary || '') + '\n' + (r.url || ''); }).join('\n\n'));
    });
    el('dlJson').addEventListener('click', function () { download(dbId.replace(/[^a-z0-9]+/gi, '-') + '-database.json', JSON.stringify(db, null, 1), 'application/json'); });
    el('appPkg').addEventListener('click', function () {
      download(dbId.replace(/[^a-z0-9]+/gi, '-') + '-database-app-' + version + '.json', JSON.stringify(C.appPackage(db, version), null, 1), 'application/json');
    });
  }).catch(function (e) {
    el('dbMeta').textContent = 'Database "' + dbId + '" not found (' + e.message + '). Named gap — pick one from All databases.';
  });
})();
