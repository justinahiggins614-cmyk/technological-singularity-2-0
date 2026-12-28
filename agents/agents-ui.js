(function(){var D=window.AGENTS_DATA,C=window.AgentsCore;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function render(){var q=document.getElementById('q').value.toLowerCase();
 var hits=D.agents.filter(function(a){return !q||(a.title+' '+a.family+' '+a.does).toLowerCase().indexOf(q)>=0;});
 document.getElementById('count').textContent=hits.length+' of '+D.agents.length+' agent/bot types';
 document.getElementById('out').innerHTML=hits.map(function(a){
  return '<div class="item"><a href="agent.html?id='+a.id+'">'+esc(a.title)+'</a>'+
  '<div class="small muted">'+esc(a.family)+' · static spec · free</div><div class="small">'+esc(a.does)+'</div>'+
  '<div class="small"><a href="agent-original.html?id='+a.id+'">Original</a> · <a href="agent.html?id='+a.id+'">2.0</a></div></div>';}).join('');}
document.getElementById('q').addEventListener('input',render);render();
var last=null;
document.getElementById('makeBtn').onclick=function(){
 last=C.makeAgent(D,document.getElementById('needTitle').value,document.getElementById('needText').value);
 var o=document.getElementById('needOut');o.hidden=false;o.textContent=last.text;
 document.getElementById('dlBtn').disabled=false;
 var open=document.getElementById('openBtn');open.hidden=false;
 open.href='agent.html?need='+encodeURIComponent(last.agent.title)+'&about='+encodeURIComponent(document.getElementById('needText').value);};
document.getElementById('dlBtn').onclick=function(){if(!last)return;
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([last.text],{type:'text/plain'}));
 a.download=last.agent.id+'-agent-spec.txt';document.body.appendChild(a);a.click();a.remove();};
})();