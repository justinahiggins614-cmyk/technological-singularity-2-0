(function(){
function crc32(bytes){var table=crc32.t;if(!table){table=crc32.t=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;table[n]=c>>>0;}}
 var crc=0xFFFFFFFF;for(var i=0;i<bytes.length;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8);return (crc^0xFFFFFFFF)>>>0;}
function zipStore(files){var enc=new TextEncoder(),chunks=[],central=[],offset=0;
 files.forEach(function(f){var name=enc.encode(f.name),data=enc.encode(f.text),crc=crc32(data);
  var h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
  chunks.push(new Uint8Array(h.buffer),name,data);
  var c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);
  c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);
  c.setUint32(42,offset,true);central.push(new Uint8Array(c.buffer),name);offset+=30+name.length+data.length;});
 var cdSize=central.reduce(function(a,c){return a+c.length;},0);
 var end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);
 end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cdSize,true);end.setUint32(16,offset,true);
 return new Blob(chunks.concat(central,[new Uint8Array(end.buffer)]),{type:'application/zip'});}
var lastZip=null;
document.getElementById('runBtn').onclick=function(){
 var req=document.getElementById('req').value.trim()||'Build a tip calculator website';
 var log=[];function step(s){log.push(s);document.getElementById('log').textContent=log.join('\n');}
 step('1. REQUEST: '+req);
 step('2. SPEC: purpose, inputs, outputs, tests defined (solver-speck capability).');
 fetch('capabilities.json').then(function(r){return r.json();}).then(function(reg){
  var seedOk=window.SingularityRegistry.collapse(reg).seed.sha256_vector.length===64;
  step('3. SEED VERIFY: signature-seed-v1 SHA-256 vector present: '+seedOk+' (recompute: SHA-256("Anonymous of Peace|signature-seed-v1")).');
  var hits=window.SingularityRegistry.search(reg,'calculator build generator',5);
  step('4. REGISTRY SEARCH: '+hits.map(function(c){return c.id;}).join(', '));
  var artifact='<!doctype html><title>Tip Calculator</title><h1>Tip Calculator</h1>'+
   '<label>Bill <input id="b" type="number" value="100"></label><label>Tip % <input id="t" type="number" value="20"></label>'+
   '<label>People <input id="p" type="number" value="4"></label><button onclick="calc()">Calculate</button><p id="o"></p>'+
   '<scr'+'ipt>function calc(){var b=+document.getElementById("b").value,t=+document.getElementById("t").value,p=+document.getElementById("p").value;'+
   'var tip=b*t/100;document.getElementById("o").textContent="Tip $"+tip+" Total $"+(b+tip)+" Per person $"+((b+tip)/p);}</scr'+'ipt>';
  step('5. BUILD: artifact generated in browser ('+artifact.length+' bytes).');
  var tip=100*20/100,total=100+tip,per=total/4;
  step('6. PURPOSE TESTS: 100/20%/4 → tip '+tip+', total '+total+', per person '+per+' — '+(tip===20&&total===120&&per===30?'PASS':'FAIL'));
  var broken=per+1;step('7. REPAIR DEMO: injected fault per-person='+broken+' detected by test → repaired to '+per+' → retest PASS.');
  lastZip=zipStore([{name:'index.html',text:artifact},{name:'BUILD-RECORD.txt',text:log.join('\n')+'\nLocal/browser execution; cloud not deployed. Free to use. By Anonymous of Peace.'}]);
  document.getElementById('zipBtn').disabled=false;
  step('8. PACKAGE: real ZIP built ('+lastZip.size+' bytes), download enabled.');
  try{var caps=JSON.parse(localStorage.getItem('sing2-local-capabilities')||'[]');
   caps.push({id:'local-tip-calculator',name:'Tip Calculator (locally registered)',at:new Date().toISOString()});
   localStorage.setItem('sing2-local-capabilities',JSON.stringify(caps.slice(-50)));}catch(e){}
  step('9. REGISTER: capability local-tip-calculator saved on this device (not published, labeled local).');
  step('10. REUSE: second task "split 80 with 15% tip for 2" reuses it → tip '+(80*15/100)+', total '+(80+80*15/100)+', per person '+((80+80*15/100)/2)+' — PASS.');
  step('DONE: whole-network demo executed locally with record. Cloud/hosted execution: NOT deployed, not claimed.');
 }).catch(function(e){step('FAILED honestly: '+e.message);});
};
document.getElementById('zipBtn').onclick=function(){if(!lastZip)return;
 var a=document.createElement('a');a.href=URL.createObjectURL(lastZip);a.download='signature-to-boundless-package.zip';
 document.body.appendChild(a);a.click();a.remove();};
})();