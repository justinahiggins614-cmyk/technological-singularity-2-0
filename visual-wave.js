
/* Visual wave: animated hero network + capability map + count-up stats.
   Original canvas only. Reduced-motion + visibility + mobile guards. */
(function(){
'use strict';
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function network(cvId,labels,core){
  var cv=document.getElementById(cvId);if(!cv||!cv.getContext)return;
  var ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
  var nodes=labels.map(function(l,i){var a=i/labels.length*Math.PI*2;
    return{l:l,x:W/2+Math.cos(a)*W*0.38,y:H/2+Math.sin(a)*H*0.36,ph:i*1.3}});
  function draw(t){ctx.clearRect(0,0,W,H);
    var g=ctx.createRadialGradient(W/2,H/2,8,W/2,H/2,W*0.55);
    g.addColorStop(0,'rgba(103,232,249,.22)');g.addColorStop(1,'rgba(5,13,36,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    nodes.forEach(function(nd,i){var wob=reduced?0:Math.sin(t/1300+nd.ph)*5;
      ctx.strokeStyle='rgba(88,140,220,.5)';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(W/2,H/2);
      ctx.quadraticCurveTo((W/2+nd.x)/2,(H/2+nd.y)/2-24,nd.x,nd.y+wob);ctx.stroke();
      if(!reduced){var p=((t/2400)+i/nodes.length)%1;
        ctx.fillStyle='#f5c451';ctx.beginPath();
        ctx.arc(W/2+(nd.x-W/2)*p,H/2+(nd.y+wob-H/2)*p-24*Math.sin(p*Math.PI),2.4,0,7);ctx.fill();}
      ctx.fillStyle=i%2?'#8fc1ff':'#67e8f9';ctx.beginPath();ctx.arc(nd.x,nd.y+wob,6,0,7);ctx.fill();
      ctx.fillStyle='#eef3ff';ctx.font='700 13px system-ui';ctx.textAlign='center';
      ctx.fillText(nd.l,nd.x,nd.y+wob-13);});
    ctx.fillStyle='#050d24';ctx.strokeStyle='#f5c451';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(W/2,H/2,34,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#eef3ff';ctx.font='800 12px system-ui';ctx.textAlign='center';
    ctx.fillText(core,W/2,H/2+4);
    if(!reduced&&document.visibilityState==='visible')requestAnimationFrame(draw);}
  requestAnimationFrame(draw);
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible'&&!reduced)requestAnimationFrame(draw)});
}
function countUps(){
  document.querySelectorAll('[data-countup]').forEach(function(el){
    var target=parseFloat(el.dataset.countup),t0=null;
    if(reduced){el.textContent=target.toLocaleString('en-US');return}
    function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1200);
      el.textContent=Math.round(target*(1-Math.pow(1-p,3))).toLocaleString('en-US');
      if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);});
}
document.addEventListener('DOMContentLoaded',function(){
  network('heroNet',['Jobs','Agents','Links 321k','Sectors','Technologies','Software','Databases','Black Hole'],'CORE');
  network('capMap',['Data','Service','Product','Tool','AI','Generator','Lab','Nothing','Website Types','Profession ELFs'],'REGISTRY');
  countUps();
});
})();
