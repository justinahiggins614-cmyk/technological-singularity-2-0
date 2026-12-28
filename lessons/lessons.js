/* Lesson Archives player — steps/quiz/calculator/SM-2 flashcards/progress/maker/textbook maker. On-device only. */
(function(){'use strict';var D=null,cur=null;
function $(i){return document.getElementById(i)}function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function prog(){try{return JSON.parse(localStorage.getItem('lessons-progress')||'{}')}catch(e){return{}}}
function saveProg(p){localStorage.setItem('lessons-progress',JSON.stringify(p))}
function sm2(){try{return JSON.parse(localStorage.getItem('lessons-sm2')||'{}')}catch(e){return{}}}
fetch('lessons.json').then(function(r){return r.json()}).then(function(d){D=d;init()}).catch(function(){$('list').textContent='Lessons data failed to load — check connection, reload.'});
function init(){
 $('counts').textContent=D.counts.records+' lessons · '+D.counts.subjects+' subjects · '+D.counts.pc+' PC lessons · '+D.counts.textbook_chapters+' textbook chapters';
 var subs=['All'].concat(Object.keys(D.paths));
 $('subject').innerHTML=subs.map(function(s){return '<option>'+esc(s)+'</option>'}).join('');
 chart();render();paths();
 var h=location.hash.slice(1);var f=D.records.find(function(r){return r.id===h});if(f)open(f);
}
function chart(){var c=$('chart');if(!c)return;var x=c.getContext('2d');var subs=Object.keys(D.paths);var max=Math.max.apply(null,subs.map(function(s){return D.paths[s].length}));
 c.width=c.clientWidth*2;c.height=260;x.scale(2,2);var w=c.clientWidth;x.clearRect(0,0,w,130);
 subs.forEach(function(s,i){var bw=w/subs.length;var h=D.paths[s].length/max*90;x.fillStyle=i%2?'#d4af37':'#38bdf8';x.fillRect(i*bw+3,110-h,bw-6,h);
 x.fillStyle='#cfe6ff';x.font='8px sans-serif';x.save();x.translate(i*bw+bw/2,126);x.rotate(-0.5);x.textAlign='right';x.fillText(s,0,0);x.restore();
 x.fillText(D.paths[s].length,i*bw+bw/2-4,104-h)});}
function render(){var q=($('q').value||'').toLowerCase(),s=$('subject').value,t=$('type').value,p=prog();
 var rows=D.records.filter(function(r){return (s==='All'||r.subject===s)&&(t==='All'||r.type===t)&&(!q||(r.title+' '+r.subject+' '+r.type).toLowerCase().indexOf(q)>-1)});
 $('list').innerHTML=rows.slice(0,120).map(function(r){return '<button class="card" data-id="'+r.id+'"><b>'+esc(r.title)+'</b><span>'+esc(r.subject)+' · '+esc(r.type)+' · '+esc(r.level)+' · '+esc(r.grade)+(p[r.id]?' · ✓ done':'')+'</span></button>'}).join('')||'<p>No lessons match — use the Lesson Maker below to fill the gap.</p>';
 Array.prototype.forEach.call(document.querySelectorAll('.card'),function(b){b.onclick=function(){open(D.records.find(function(r){return r.id===b.dataset.id}))}});
 $('showing').textContent='Showing '+Math.min(120,rows.length)+' of '+rows.length+' matching · '+Object.keys(p).length+' completed on this device';}
function open(r){cur=r;location.hash=r.id;var p=prog();
 $('player').innerHTML='<h2>'+esc(r.title)+'</h2><p class="muted">'+esc(r.subject)+' · '+esc(r.type)+' · '+esc(r.level)+' · '+esc(r.grade)+' · Signature seed '+r.signature_version.seed_stamp+'</p>'
 +'<p><b>What:</b> '+esc(r.rundown.what)+'<br><b>Does:</b> '+esc(r.rundown.does)+'<br><b>How:</b> '+esc(r.rundown.how)+'<br><b>Why:</b> '+esc(r.rundown.why_cool)+'<br><b>Limits:</b> '+esc(r.rundown.limits)+'</p>'
 +r.sections.map(function(s){return '<h3>'+esc(s.heading)+'</h3><p>'+esc(s.body)+'</p>'}).join('')
 +'<h3>Steps</h3><ol>'+r.steps.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol>'
 +'<h3>Quiz</h3>'+r.quiz.map(function(q,qi){return '<p>'+esc(q.q)+'</p>'+q.choices.map(function(c,ci){return '<button class="choice" data-q="'+qi+'" data-c="'+ci+'">'+esc(c)+'</button>'}).join(' ')}).join('')
 +'<p id="quizout" role="status"></p>'
 +'<h3>Flashcards (spaced repetition)</h3><div id="card" class="flash">Tap to flip: '+esc(r.flashcards[0].front)+'</div><button id="again">Again</button> <button id="good">Good</button> <span id="sm2out" class="muted"></span>'
 +'<h3>Calculator / simulator</h3><label>Number A <input id="ca" type="number" value="50"></label> <label>Number B <input id="cb" type="number" value="200"></label> <button id="calc">Calculate</button> <span id="calcout"></span>'
 +'<p><button id="done">'+(p[r.id]?'✓ Completed — tap to undo':'Mark complete')+'</button> <button id="dl">Download lesson .txt</button></p>';
 $('player').scrollIntoView({behavior:'smooth'});
 var score={};
 Array.prototype.forEach.call(document.querySelectorAll('.choice'),function(b){b.onclick=function(){var q=r.quiz[+b.dataset.q];var ok=+b.dataset.c===q.answer;score[b.dataset.q]=ok;
  $('quizout').textContent=(ok?'Correct. ':'Not yet — re-read the section. ')+'Score '+Object.keys(score).filter(function(k){return score[k]}).length+'/'+r.quiz.length;}});
 var flip=false,fi=0;
 $('card').onclick=function(){flip=!flip;$('card').textContent=flip?r.flashcards[fi].back:'Tap to flip: '+r.flashcards[fi].front};
 function grade(g){var s=sm2();var k=r.id+':'+fi;var e=s[k]||{ef:2.5,interval:0,reps:0};
  if(g<3){e.reps=0;e.interval=1}else{e.reps++;e.interval=e.reps===1?1:(e.reps===2?6:Math.round(e.interval*e.ef));e.ef=Math.max(1.3,e.ef+(0.1-(5-g)*(0.08+(5-g)*0.02)))}
  s[k]=e;localStorage.setItem('lessons-sm2',JSON.stringify(s));fi=(fi+1)%r.flashcards.length;flip=false;
  $('card').textContent='Tap to flip: '+r.flashcards[fi].front;$('sm2out').textContent='Next review in '+e.interval+' day(s) · ease '+e.ef.toFixed(2);}
 $('again').onclick=function(){grade(1)};$('good').onclick=function(){grade(5)};
 $('calc').onclick=function(){var a=+$('ca').value,b=+$('cb').value;
  $('calcout').textContent='A is '+(b?(a/b*100).toFixed(1):'—')+'% of B · average '+((a+b)/2)+' · A in binary '+(Math.floor(Math.abs(a)).toString(2))+' · A×B '+(a*b);};
 $('done').onclick=function(){var p2=prog();if(p2[r.id])delete p2[r.id];else p2[r.id]=new Date().toISOString();saveProg(p2);open(r);render();paths();};
 $('dl').onclick=function(){download(r.id+'.txt',lessonText(r))};}
function lessonText(r){return r.title+'\n'+r.subject+' · '+r.type+' · '+r.level+' · '+r.grade+'\nBy Anonymous of Peace. Free to use.\n\nWHAT\n'+r.rundown.what+'\n\nDOES\n'+r.rundown.does+'\n\nHOW\n'+r.rundown.how+'\n\nLIMITS\n'+r.rundown.limits+'\n\n'+r.sections.map(function(s){return s.heading+'\n'+s.body}).join('\n\n')+'\n\nSTEPS\n'+r.steps.map(function(s,i){return (i+1)+'. '+s}).join('\n')+'\n\nEXERCISES\n'+r.quiz.map(function(q){return q.q+'\n'+q.choices.map(function(c,i){return '  '+(i+1)+'. '+c}).join('\n')}).join('\n')+'\n\nANSWERS\n'+r.quiz.map(function(q,i){return (i+1)+'. '+q.choices[q.answer]}).join('\n')+'\n\nSignature version: '+r.signature_version.name+' seed '+r.signature_version.seed_stamp+'\n';}
function download(name,text){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
function paths(){var p=prog();$('paths').innerHTML=Object.keys(D.paths).map(function(s){var ids=D.paths[s];var done=ids.filter(function(id){return p[id]}).length;
 return '<div class="path"><b>'+esc(s)+'</b> '+done+'/'+ids.length+'<div class="bar"><i style="width:'+(done/ids.length*100)+'%"></i></div></div>'}).join('')}
document.addEventListener('DOMContentLoaded',function(){
 ['q','subject','type'].forEach(function(id){$(id).addEventListener('input',render)});
 $('make').onclick=function(){var t=$('mtitle').value.trim()||'New lesson';var s=$('msubject').value.trim()||'General';
  download('lesson-'+t.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.txt',t+'\nSubject: '+s+'\nBy Anonymous of Peace. Free to use.\n\n1. The idea\n2. Worked example\n3. Common mistakes\n4. Practice task\n5. Quiz\n6. Flashcards\n\nFill each section, then add it back through the Brain weekly update.\n');};
 $('book').onclick=function(){var s=$('subject').value;var rows=D.records.filter(function(r){return s==='All'||r.subject===s});
  var text='TEXTBOOK — '+(s==='All'?'All Subjects':s)+'\nBy Anonymous of Peace. Free to use. Printable.\nChapters: '+rows.length+'\n\n'+rows.map(function(r,i){return 'CHAPTER '+(i+1)+'\n'+lessonText(r)}).join('\n---\n');
  download('textbook-'+s.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.txt',text);};
 $('printbook').onclick=function(){window.print()};
});
})();
