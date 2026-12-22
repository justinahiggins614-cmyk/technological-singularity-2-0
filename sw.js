/* Singularity 2.0 service worker — scoped to v2/ only (its own folder). */
var CACHE='singularity-v2-2.0.1';
var ASSETS=['./','./index.html','./accessible.html','./brain.js','./app.js','./design-tokens.css','./design-system.css',
'./components.css','./animations.css','./responsive.css','./accessibility.css','./theme.js','./navigation.js',
'./visuals.css','./accessible.txt','./completion/core.js','./completion/ui.js','./site-config.json','./manifest.webmanifest','./favicon.svg'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.map(function(k){return k===CACHE?null:caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;if(new URL(e.request.url).origin!==self.location.origin)return;
e.respondWith(caches.match(e.request).then(function(hit){return hit||fetch(e.request).then(function(res){
var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy);});return res;}).catch(function(){return caches.match('./index.html');});}));});
