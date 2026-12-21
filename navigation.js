/* Nav active state + smooth in-page anchors + reveal on scroll. */
document.addEventListener('DOMContentLoaded',function(){
document.querySelectorAll('.navlinks a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){
document.querySelectorAll('.navlinks a').forEach(function(x){x.classList.remove('active')});a.classList.add('active');});});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){
if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});}
else document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in')});
});
