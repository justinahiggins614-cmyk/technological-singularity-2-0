/* Phone-app shell for every Singularity section (original + 2.0):
   install/add-to-home-screen, service worker offline, app nav,
   touch targets. Static, free, no tracking. */
(function(){'use strict';
 var base=(document.currentScript&&document.currentScript.src||'').replace(/app-shell\.js.*$/,'');
 if('serviceWorker' in navigator){navigator.serviceWorker.register(base+'sw.js').catch(function(){});}
 var deferred=null;
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;show();});
 function show(){var b=document.getElementById('installAppBtn');if(b)b.hidden=false;}
 document.addEventListener('DOMContentLoaded',function(){
  var nav=document.createElement('nav');nav.className='app-nav';nav.setAttribute('aria-label','Singularity app');
  nav.innerHTML='<a href="'+base+'">Solver</a><a href="'+base+'jobs/">Jobs</a><a href="'+base+'agents/">Agents</a>'+
   '<a href="'+base+'capabilities/">Capabilities</a><a href="'+base+'capabilities/black-hole.html">Black Hole</a>'+
   '<a href="'+base+'activation/">Activation</a><a href="'+base+'options.html">Options</a>'+
   '<button id="installAppBtn" type="button" hidden>Install app</button>';
  document.body.appendChild(nav);
  var b=document.getElementById('installAppBtn');
  if(deferred)show();
  b.onclick=function(){if(deferred){deferred.prompt();deferred=null;b.hidden=true;}
   else alert('Install: browser menu → Add to Home screen / Install app. Works standalone, offline after first load.');};
  if(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)b.hidden=true;
 });
})();
