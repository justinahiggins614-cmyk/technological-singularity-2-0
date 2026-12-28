(function(){var reg=null,cat='';
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
fetch('capabilities.json').then(function(r){return r.json();}).then(function(d){reg=d;
 var cats=document.getElementById('cats');
 function chip(l,v){var b=document.createElement('button');b.className='chip';b.textContent=l;b.setAttribute('aria-pressed',v===cat?'true':'false');
  b.onclick=function(){cat=v;Array.prototype.forEach.call(cats.children,function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');render();};cats.appendChild(b);}
 chip('All','');d.categories.forEach(function(c){chip(c,c);});render();});
function render(){if(!reg)return;var q=document.getElementById('q').value;
 var hits=window.SingularityRegistry.search(reg,q,400).filter(function(c){return !cat||c.category===cat;});
 document.getElementById('count').textContent=hits.length+' of '+reg.capabilities.length+' capabilities';
 document.getElementById('out').innerHTML=hits.slice(0,120).map(function(c){
  return '<div class="item"><b>'+esc(c.name)+'</b><div class="small muted">'+esc(c.category)+' · '+esc(c.status)+' · '+esc(c.runtime)+'</div>'+
  '<div class="small">'+esc(c.description)+'</div>'+
  (c.invocation.url?'<a href="'+c.invocation.url+'">Open / invoke →</a>':'<span class="small muted">No live link claimed ('+esc(c.status)+')</span>')+'</div>';}).join('');}
document.getElementById('q').addEventListener('input',render);})();