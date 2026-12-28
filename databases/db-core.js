/* Database layer: every website own database + own database AI +
   original/2.0 explorer + separate phone app, networked to
   Singularity AI. Browser + Node. Honest: static records + local
   database AI run now; cloud database AI NOT deployed.
   Answers-only: never rewrites Singularity. */
(function (g) {
  'use strict';
  function recordsPath(db) {
    db = String(db || 'jobs');
    if (db.indexOf('job:') === 0) return 'data/jobs/' + db.slice(4) + '.json';
    if (db.indexOf('agent:') === 0) return 'data/agents/' + db.slice(6) + '.json';
    if (db.indexOf('mind:') === 0) return 'data/mind-blowing/' + db.slice(5) + '.json';
    return 'data/' + db + '.json';
  }
  function searchRecords(records, q) {
    q = String(q || '').toLowerCase().trim();
    if (!q) return records.slice();
    var terms = q.split(/\s+/);
    return records.filter(function (r) {
      var hay = (r.id + ' ' + r.title + ' ' + r.category + ' ' + (r.summary || '')).toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) >= 0; });
    });
  }
  function groupRecords(records) {
    var out = {};
    records.forEach(function (r) { var k = r.category || 'uncategorized'; (out[k] = out[k] || []).push(r); });
    return out;
  }
  /* Own database AI: checks records, pulls matches, reorganizes,
     delivers. Deterministic local engine over THIS database only;
     routes wider asks to Singularity Solver. No fake cloud claim. */
  function answerQuery(db, records, query) {
    var q = String(query || '').trim(), low = q.toLowerCase();
    var groups = groupRecords(records), cats = Object.keys(groups).sort();
    var head = (db.name || 'Database') + ' AI — checked ' + records.length + ' records in this database (local/static; cloud database AI is NOT deployed).';
    if (!q || /^(help|what can you do)/.test(low)) {
      return head + '\nAsk me: "how many", "categories", "list <word>", "find <word>", "group", or any topic in this database. Wider work routes to the Singularity Solver.';
    }
    if (/how many|count|total/.test(low)) {
      return head + '\nPulled: ' + records.length + ' records in ' + cats.length + ' categories.\nReorganized:\n' +
        cats.map(function (c) { return '- ' + c + ': ' + groups[c].length; }).join('\n');
    }
    if (/categor|group|organize|reorganize/.test(low)) {
      return head + '\nReorganized by category:\n' + cats.map(function (c) {
        return c + ' (' + groups[c].length + '): ' + groups[c].slice(0, 8).map(function (r) { return r.title; }).join('; ') +
          (groups[c].length > 8 ? '; … +' + (groups[c].length - 8) + ' more' : '');
      }).join('\n');
    }
    var topic = low.replace(/^(list|find|show|search|get|pull)\s+/, '');
    var hits = searchRecords(records, topic);
    if (!hits.length) {
      return head + '\nNo record in THIS database matches "' + q + '". That is a named gap, not a dead end: ' +
        'the Singularity Solver can make/research it and the universal makers file new entries. Categories here: ' + cats.join(', ') + '.';
    }
    return head + '\nPulled ' + hits.length + ' matching record' + (hits.length === 1 ? '' : 's') + ':\n' +
      hits.slice(0, 20).map(function (r) { return '- ' + r.title + ' [' + r.category + '] ' + (r.summary || '').slice(0, 160) + (r.url ? '\n  ' + r.url : ''); }).join('\n') +
      (hits.length > 20 ? '\n… +' + (hits.length - 20) + ' more — narrow the search or download all records.' : '');
  }
  function appPackage(db, version) {
    var orig = version === 'original';
    return { name: (db.name || 'Database') + (orig ? ' (Original)' : ' 2.0'),
      short_name: String(db.name || 'Database').slice(0, 12),
      start_url: './database' + (orig ? '-original' : '') + '.html?db=' + encodeURIComponent(db.database || db.id || ''),
      scope: './', display: 'standalone', background_color: '#07142e', theme_color: '#07142e',
      icons: [{ src: '../icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '../icon-512.png', sizes: '512x512', type: 'image/png' }],
      note: 'Separate installable app identity for this database (own name/start_url/scope); original and 2.0 separate. Platform scope limits labeled honestly — section manifest installs the section app, this package is this database standalone identity/spec.' };
  }
  var api = { recordsPath: recordsPath, searchRecords: searchRecords, groupRecords: groupRecords, answerQuery: answerQuery, appPackage: appPackage };
  g.DB_CORE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
