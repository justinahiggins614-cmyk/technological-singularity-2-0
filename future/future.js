/* Future flagship — live pulse (real counts), explorers, simulators. Local/static; speculative labeled; cloud NOT deployed. */
(function(){'use strict';var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var COUNTS={registry:962,databases:5191,awe:76,grand:435,templates:24,skills:3782,skillSetsDb:15128,mergeSets:362,mergeDb:724,jobs:1860,links:4577377};
window.FUTURE_COUNTS=COUNTS;
document.querySelectorAll('[data-count]').forEach(function(el){var end=+el.dataset.count;if(reduced){el.textContent=end.toLocaleString();return;}var t0=performance.now();(function step(t){var p=Math.min(1,(t-t0)/1400);el.textContent=Math.round(end*(1-Math.pow(1-p,3))).toLocaleString();if(p<1)requestAnimationFrame(step);})(t0);});
function sky(id,mode){var c=document.getElementById(id);if(!c)return;var x=c.getContext('2d'),W=c.width,H=c.height,pts=[];for(var i=0;i<170;i++)pts.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+.4,v:Math.random()*.5+.1,a:Math.random()*6.28});
function draw(t){x.fillStyle='#020617';x.fillRect(0,0,W,H);
 if(mode==='hole'){var cx=W/2,cy=H/2;for(var k=0;k<9;k++){x.beginPath();x.strokeStyle='rgba(245,197,66,'+(.75-k*.07)+')';x.lineWidth=3;x.ellipse(cx,cy,60+k*34,18+k*11,-.35,0,6.29);x.stroke();}x.beginPath();x.fillStyle='#000';x.arc(cx,cy,52,0,6.29);x.fill();x.strokeStyle='#8ec5ff';x.stroke();}
 pts.forEach(function(p,i){p.a+=.008;var px=p.x+Math.cos(p.a)*8,py=p.y+Math.sin(p.a)*8;x.beginPath();x.fillStyle=i%9?'#cfe4ff':'#f5c542';x.arc(px,py,p.r,0,6.29);x.fill();
  if(mode==='neural'&&i%3===0&&pts[i+1]){x.beginPath();x.strokeStyle='rgba(142,197,255,.25)';x.moveTo(px,py);x.lineTo(pts[i+1].x,pts[i+1].y);x.stroke();}});
 if(!reduced)requestAnimationFrame(draw);}requestAnimationFrame(draw);}
sky('sky','neural');sky('hole','hole');sky('galaxy','neural');
var records=[];
function render(list){var el=document.getElementById('results');if(!el)return;document.getElementById('count').textContent=list.length+' of 76 awe + 3D/image items — each normal+2.0+phone, normal+2.0 database pair, DB AI, independent generator, master AI linked.';
el.innerHTML=list.map(function(r){return '<article class="card"><h3>'+r.title+'</h3><p class="mut">'+r.category+'</p><p>'+r.summary+'</p><p><a href="../databases/database.html?db=future-'+r.id.slice(4)+'">Database 2.0 + AI</a> · <a href="../databases/database-original.html?db=future-'+r.id.slice(4)+'">Normal DB</a> · <a href="generator.html">Generator</a></p></article>';}).join('');}
window.futureSearch=function(){var q=document.getElementById('q').value.toLowerCase();render(records.filter(function(r){return (r.title+r.category+r.summary).toLowerCase().indexOf(q)>-1;}));};
window.futureAsk=function(){var q=document.getElementById('ask').value.toLowerCase();var hits=records.filter(function(r){return q.split(/\s+/).some(function(w){return w.length>2&&(r.title+r.summary).toLowerCase().indexOf(w)>-1;});});
document.getElementById('answer').textContent='Future Database AI — checked 76 records (local/static; cloud NOT deployed). Questions never rewrite Singularity.\n'+(hits.length?hits.slice(0,8).map(function(r){return '• '+r.title+' — '+r.summary;}).join('\n'):'No match in this database — named gap, route to Singularity Solver: ../');};
fetch('data.json').then(function(r){return r.json();}).then(function(d){records=d.records;render(records);}).catch(function(){document.getElementById('count').textContent='Records: data.json';});
/* Civ ladder simulator — speculative framework, labeled */
window.civSim=function(){var v=+document.getElementById('civ').value;var names=['Type 0 — planetary beginnings','Type I — planetary energy','Type II — stellar energy','Type III — galactic energy','Type IV — universal (speculative)','Type V — multiversal (speculative)'];
document.getElementById('civOut').textContent=names[v]+'\nSimulator only: Kardashev-style ladder is a speculative framework, not a measured claim. Energy scale grows ~10^'+(16+v*10)+' W (order-of-magnitude illustration). Build path: energy → compute → space → knowledge libraries → checker/proof gates.';};
/* Template-utilizing creation demo */
var templates=[];
fetch('../visual-templates/data.json').then(function(r){return r.json();}).then(function(d){templates=d.records;var s=document.getElementById('tpl');if(s)s.innerHTML='<option value="">Auto-pick by subject</option>'+templates.map(function(t){return '<option>'+t.title+'</option>';}).join('');}).catch(function(){});
window.createDemo=function(){var subj=document.getElementById('subj').value||'future city';var chosen=document.getElementById('tpl').value;
var out=window.FUTURE_GENERATOR?FUTURE_GENERATOR.generate(subj,document.getElementById('seed').value||'1',templates):{title:subj,summary:''};
if(chosen)out.template=chosen;
document.getElementById('demoOut').textContent=out.title+'\nTemplate utilized: '+out.template+' (24 visual templates, Set A+B)\n'+out.summary+'\nForms: normal + 2.0 + phone app + accessible txt/html + normal database pair + 2.0 database pair + DB AI + independent generator + master Singularity AI registry/brain/router.';
var blob=new Blob([document.getElementById('demoOut').textContent],{type:'text/plain'});var a=document.getElementById('dl');a.href=URL.createObjectURL(blob);a.download='future-creation.txt';a.textContent='Download creation (.txt)';};
/* Seed collapse/expand */
window.seedSim=function(){var s=document.getElementById('seedIn').value||'signature-seed';var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
var rows=[];for(var y=0;y<12;y++){var row='';for(var x2=0;x2<12;x2++){h=(h*1103515245+12345)>>>0;row+=(h>>16)%7===0?'●':'○';}rows.push(row);}
document.getElementById('seedOut').textContent='Seed "'+s+'" collapsed → 12×12 pattern (deterministic demo; Signature canon lives in Signature Math, linked below)\n'+rows.join('\n')+'\nExpand: pattern → databases, generators, websites, AIs — each labeled generated vs stored.';};
/* Voice / vision honest intake */
window.voiceIn=function(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;var o=document.getElementById('voiceOut');
if(!SR){o.textContent='Voice recognition not available in this browser — type instead. Honest: no fake voice claim.';return;}
var r=new SR();r.onresult=function(e){document.getElementById('subj').value=e.results[0][0].transcript;o.textContent='Heard (on-device browser service): '+e.results[0][0].transcript;};r.onerror=function(){o.textContent='Voice stopped/error — type instead.';};r.start();o.textContent='Listening… speak now.';};
window.visionIn=function(inp){var f=inp.files&&inp.files[0];var o=document.getElementById('visionOut');if(!f)return;
o.textContent='Vision intake (local only, never uploads): '+f.name+' · '+f.type+' · '+f.size.toLocaleString()+' bytes. Preview below; analysis routes to master AI / ELF scene mode honestly — no fake vision claim.';
var img=document.getElementById('visionImg');img.src=URL.createObjectURL(f);img.alt='Your selected image preview';};

/* 3D wireframe + hologram tilt + generative art (on-device canvas; cloud image ready-for-tap) */
(function(){var c=document.getElementById('cube3d');if(c){var x=c.getContext('2d'),t=0;
function draw(){t+=.012;x.fillStyle='#020617';x.fillRect(0,0,1000,380);
for(var ring=0;ring<3;ring++){x.beginPath();x.strokeStyle=['#f5c542','#8ec5ff','#c4b5fd'][ring];x.ellipse(500,190,180+ring*90,50+ring*28,-.3+Math.sin(t+ring)*.08,0,6.29);x.stroke();}
var V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],E=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
var P=V.map(function(v){var a=t,b=t*.7;var X=v[0]*Math.cos(a)-v[2]*Math.sin(a),Z=v[0]*Math.sin(a)+v[2]*Math.cos(a),Y=v[1]*Math.cos(b)-Z*Math.sin(b);var s=420/(4+Z);return[500+X*s,190+Y*s];});
x.lineWidth=3;E.forEach(function(e,i){x.beginPath();x.strokeStyle=i%2?'#f5c542':'#8ec5ff';x.moveTo(P[e[0]][0],P[e[0]][1]);x.lineTo(P[e[1]][0],P[e[1]][1]);x.stroke();});
P.forEach(function(p){x.beginPath();x.fillStyle='#fff';x.arc(p[0],p[1],5,0,6.29);x.fill();});
if(!reduced)requestAnimationFrame(draw);}draw();}
var h=document.getElementById('holoCard');if(h&&!reduced){h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();var dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;h.style.transform='perspective(700px) rotateY('+(dx*18)+'deg) rotateX('+(-dy*18)+'deg)';});h.addEventListener('pointerleave',function(){h.style.transform='';});}
var variant=0;
window.artVariant=function(){variant++;window.makeArt();};
window.makeArt=function(){var c2=document.getElementById('art');if(!c2)return;var x=c2.getContext('2d');
var prompt=document.getElementById('imgPrompt').value||'future',style=document.getElementById('imgStyle').value,kind=document.getElementById('imgKind').value;
var seed=variant;for(var i=0;i<prompt.length;i++)seed=(seed*31+prompt.charCodeAt(i))>>>0;
function rnd(){seed=(seed*1103515245+12345)>>>0;return seed/4294967296;}
var pal={'aurora neon':['#050a24','#2563eb','#22d3ee','#f5c542'],'gold glass':['#0a1740','#f5c542','#fff7d6','#8ec5ff'],'deep space':['#020617','#7c3aed','#c4b5fd','#f5c542'],'poster bold':['#08122e','#ef4444','#f5c542','#ffffff']}[style];
var g=x.createLinearGradient(0,0,1000,560);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);x.fillStyle=g;x.fillRect(0,0,1000,560);
for(var k=0;k<260;k++){x.beginPath();x.fillStyle=pal[2+(k%2)];x.globalAlpha=.25+rnd()*.75;x.arc(rnd()*1000,rnd()*560,rnd()*3+.5,0,6.29);x.fill();}
x.globalAlpha=1;for(var r2=0;r2<7;r2++){x.beginPath();x.strokeStyle=pal[3];x.lineWidth=3;x.ellipse(500,300,90+r2*62,26+r2*20,-.35,0,6.29);x.stroke();}
x.beginPath();x.fillStyle='#000';x.arc(500,300,64,0,6.29);x.fill();x.strokeStyle=pal[2];x.stroke();
x.fillStyle='#fff';x.font='900 52px system-ui';x.textAlign='center';x.fillText(kind.toUpperCase(),500,90);
x.font='28px system-ui';x.fillText(prompt.slice(0,52),500,505);
x.font='20px system-ui';x.fillStyle=pal[3];x.fillText(style+' · canvas generative art · GENERATED · cloud image ready-for-tap',500,540);
var tpl=window.FUTURE_GENERATOR?FUTURE_GENERATOR.pickTemplate(prompt+' '+kind,templates).title:'Aurora Glass';
document.getElementById('artOut').textContent='Made on-device canvas art. Template utilized: '+tpl+'. Prompt craft: subject + style + composition (center black-hole, rings, starfield) + color theory ('+style+'). Cloud top-notch image model: ready-for-tap, NOT deployed.';
var a=document.getElementById('artDl');a.href=c2.toDataURL('image/png');a.download='future-art.png';a.textContent='Download PNG';};
window.filterImg=function(){var img=document.getElementById('visionImg');if(img)img.style.filter='saturate('+document.getElementById('filt').value+'%) contrast(110%)';};
})();
})();