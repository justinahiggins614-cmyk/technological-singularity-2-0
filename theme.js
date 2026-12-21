/* Theme: dark default, remembered locally. */
(function(){var k='singularity-v2-theme';try{var t=localStorage.getItem(k);if(t)document.documentElement.dataset.theme=t;}catch(e){}
window.SingularityTheme={toggle:function(){var cur=document.documentElement.dataset.theme==='light'?'dark':'light';
document.documentElement.dataset.theme=cur;try{localStorage.setItem(k,cur);}catch(e){}return cur;}};})();
