/* Singularity 2.0 service worker — scoped to this folder only.
   Round 2: deletes ONLY Singularity-owned caches (singularity-v2- prefix),
   network-first for HTML/JS/JSON/CSS so hourly fixes reach returning phones, cache is offline fallback only; JSON/assets fail honestly
   instead of silently serving HTML. */
var CACHE = 'singularity-v2-2.0.32';
var PREFIX = 'singularity-v2-';
var ASSETS = ['./', './index.html', './options.html', './accessible.html', './brain.js', './app.js', './design-tokens.css', './design-system.css',
  './components.css', './animations.css', './responsive.css', './accessibility.css', './theme.js', './navigation.js',
  './visuals.css', './accessible.txt', './completion/core.js', './completion/ui.js', './completion/round2.js',
  './llm-engine.js', './abilities.js', './qa/qa-lookup.js', './qa/qa-generator.js', './qa/singularity.json', './site-config.json', './manifest.webmanifest', './favicon.svg', './jobs/', './jobs/index.html', './jobs/job.html', './jobs/jobs-core.js', './jobs/jobs-data.js', './jobs/accessible.html', './jobs/accessible.txt','./design-2030.css','./app-shell.js','./icon-192.png','./icon-512.png',
  './capabilities/','./capabilities/index.html','./capabilities/black-hole.html','./capabilities/acceptance.html',
  './capabilities/registry.js','./capabilities/capabilities.json','./capabilities/accessible.html','./capabilities/accessible.txt',
  './agents/','./agents/index.html','./agents/agent.html','./agents/agent-original.html','./agents/agents-data.js','./agents/agents-core.js','./agents/accessible.txt',
  './databases/','./databases/index.html','./databases/index-original.html','./databases/database.html','./databases/database-original.html','./databases/db-core.js','./databases/db-ui.js','./databases/databases.json','./databases/accessible.html','./databases/accessible.txt',
  './links/','./links/index.html','./links/original.html','./links/links.js','./links/front-doors.json','./links/accessible.html','./links/accessible.txt','./sectors/','./sectors/index.html','./sectors/original.html','./sectors/sectors.js','./sectors/sectors.json','./sectors/accessible.txt','./technologies/','./technologies/index.html','./technologies/original.html','./technologies/atlas.js','./technologies/technologies.json','./technologies/accessible.txt','./software/','./software/index.html','./software/original.html','./software/atlas.js','./software/software.json','./software/accessible.txt','./visual-wave.js','./activation/','./activation/index.html','./activation/activation.txt','./activation/activation.json','./activation/accessible.html',
  './jobs/job-original.html','./brain/','./brain/index.html','./brain/original.html','./brain/brain.json','./brain/accessible.txt','./brain/brain-wave2.js','./brain/research.json','./brain/brain-data.json','./upgrades/','./upgrades/index.html','./upgrades/original.html','./upgrades/upgrades.json','./upgrades/accessible.txt','./lessons/','./lessons/index.html','./lessons/original.html','./lessons/lessons.js','./lessons/lessons.json','./lessons/accessible.txt','./software/cool.html','./software/cool-original.html','./software/cool.js','./software/cool-programs.json','./technologies/future.html','./technologies/future-original.html','./technologies/future.js','./technologies/future-grade.json','./self-model/','./self-model/index.html','./self-model/original.html','./self-model/accessible.html','./self-model/accessible.txt','./capabilities/wiring/APPLIED-CHECKLIST.txt','./backups/','./backups/index.html','./backups/original.html','./backups/accessible.html','./backups/accessible.txt','./backups/manifest.webmanifest','./checker/','./checker/index.html','./checker/original.html','./checker/accessible.html','./checker/accessible.txt','./checker/manifest.webmanifest','./databases/data/backups.json','./databases/data/backups-signature.json','./databases/data/checker.json','./databases/data/checker-signature.json','./library/','./library/index.html','./library/original.html','./library/accessible.html','./library/accessible.txt','./library/library.json','./library/books/the-whole-system.html','./library/books/trajectory.html','./laws/','./laws/index.html','./laws/original.html','./laws/law.html','./laws/law-original.html','./laws/accessible.html','./laws/accessible.txt','./laws/laws.js','./databases/data/laws.json','./databases/data/laws-signature.json','./universal-math/','./universal-math/index.html','./universal-math/original.html','./universal-math/rule.html','./universal-math/accessible.txt','./databases/data/universal-math.json','./proof/','./proof/index.html','./proof/original.html','./proof/accessible.html','./proof/accessible.txt','./proof/proof.js','./proof/proof.json','./links/health.html','./links/health.json','./capabilities/api.json','./upgrades/proposals/','./upgrades/proposals/index.html'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return (k.indexOf(PREFIX) === 0 && k !== CACHE) ? caches.delete(k) : null;
    }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin!==self.location.origin) return;
  var fresh=/\.(?:html|js|json|css|txt|webmanifest)(?:\?|$)/.test(e.request.url)||e.request.mode==='navigate';
  e.respondWith((fresh?Promise.resolve(null):caches.match(e.request)).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (res) {
      /* never cache errors: only successful (200) responses are stored,
         so a 404/500 can never poison the offline cache */
      if (res && res.ok && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function(hit){ if(hit) return hit;
      if (e.request.mode === 'navigate') return caches.match('./index.html');
      return new Response(JSON.stringify({ error: 'offline', url: e.request.url }),
        { status: 503, headers: { 'content-type': 'application/json' } }); });
    });
  }));
});
