
(function(){
 var d=document.body.dataset, log=document.getElementById('log'), inp=document.getElementById('inp');
 if(!log) return;
 function add(t,who){var m=document.createElement('div');m.className='msg '+who;m.textContent=t;log.appendChild(m);log.scrollTop=log.scrollHeight;return m;}
 function build(what){
   var title=what.replace(/^(make|build|create|generate)( me)?( a| an| the)? /i,'').trim()||d.tool;
   var pkg=d.name+" 2.0 — built package\nBy Anonymous of Peace. Free to use.\n\nYou asked: "+what+
     "\nBuilt: "+title+"\nSite thing: "+d.thing+"\nClassic site: "+d.classic+
     "\nEcosystem hub: "+d.hub+"\n\nThis package was built on your order, right away — your order is the yes."+
     "\nNext: open the classic site for the full catalog, or ask me to build another piece.";
   var m=add("You asked, so I built it — no need to say yes to your own order.\n\nBuilt: "+title+
     "\nIt's customized to "+d.name+": "+d.thing+"\nDownload the built package below, or open the classic site for the full catalog.","ai");
   var a=document.createElement('a');a.className='btn gold';a.textContent='Download built package (.txt)';
   a.href=URL.createObjectURL(new Blob([pkg],{type:'text/plain'}));
   a.download=title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.txt';m.appendChild(document.createElement('br'));m.appendChild(a);
 }
 function reply(q){
   var s=q.toLowerCase();
   /* direct build first, then Q&A lookup BEFORE generic catch-alls */
   if(/^(make|build|create|generate|bild|buld|mak|creat|i need|give me)\b/.test(s)) return build(q);
   if(window.QALookup&&window.__QA&&window.QALookup.lookupBeforeFallback){
     var route=window.QALookup.lookupBeforeFallback(window.__QA,q);
     if(route.hit) return add(route.hit.entry.answer+"\n\nSource: "+d.name+" Q&A database ("+route.hit.entry.id+")","ai");
   }
   if(/classic|original|old site/.test(s)) return add("The classic site stays live and untouched: "+d.classic+" — this 2.0 page sits alongside it, connected to Singularity 2.0.","ai");
   if(/ecosystem|singularity|network|hub/.test(s)) return add("This site is one member of the Singularity 2.0 ecosystem — every site keeps its own thing, customized, all connected. Hub: "+d.hub,"ai");
   if(/what|who|about|help|do you do/.test(s)) return add("I'm the "+d.name+" 2.0 assistant. "+d.thing+" Tell me to make something and I build it right away — your order is the yes. Try: "+d.example,"ai");
   if(/free|cost|price|pay/.test(s)) return add("Free to use. No payments, no upsells, no dark patterns — that's the rule on every site in the network.","ai");
   return add("I hear you. I'm the "+d.name+" 2.0 assistant — "+d.thing+" Ask me about this site, or tell me to make something and I'll build it right away.","ai");
 }
 function send(){var q=inp.value.trim();if(!q)return;add(q,'me');inp.value='';setTimeout(function(){reply(q)},150);}
 document.getElementById('send').onclick=send;
 inp.addEventListener('keydown',function(e){if(e.key==='Enter')send();});
 document.querySelectorAll('.chip[data-q]').forEach(function(c){c.onclick=function(){inp.value=c.dataset.q;send();};});
 add("Hi — I'm the "+d.name+" 2.0 assistant, part of the Singularity 2.0 ecosystem. "+d.thing+" You ask. It builds. Try: "+d.example,"ai");
})();
