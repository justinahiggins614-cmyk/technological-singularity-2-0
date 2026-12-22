/* Q&A database lookup — fuzzy, typo-tolerant, variants + follow-ups.
   Browser + Node. Used by Singularity brain, accessible edition, and
   every compartment brain before generic fallback. */
'use strict';
(function (root) {
  var STOP = {a:1,an:1,the:1,is:1,are:1,what:1,how:1,do:1,does:1,can:1,i:1,you:1,it:1,me:1,my:1,please:1,to:1,of:1,for:1,in:1,on:1,and:1,or:1,with:1,about:1,tell:1,explain:1};
  function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();}
  function tokens(s){return norm(s).split(' ').filter(function(w){
    if(w.length<3||STOP[w])return false;
    /* typo of a stopword (waht~what) carries no topic signal */
    return !Object.keys(STOP).some(function(k){return k.length>=4&&Math.abs(k.length-w.length)<=1&&(lev(w,k)<=1||w.split('').sort().join('')===k.split('').sort().join(''));});
  });}
  function lev(a,b){var m=a.length,n=b.length,d=[],i,j;
    for(i=0;i<=m;i++)d[i]=[i];for(j=0;j<=n;j++)d[0][j]=j;
    for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    return d[m][n];}
  function wordMatch(a,b){
    if(a===b)return 1;
    var stem=function(w){return w.replace(/s$/,'');};
    if(stem(a)===stem(b))return 0.95;
    var tol=a.length>=8?2:a.length>=4?1:0;
    if(tol&&Math.abs(a.length-b.length)<=tol&&lev(a,b)<=tol)return 0.9;
    /* typo'd long word sharing a solid prefix: privcy ~ private/privacy,
       gardn ~ garden is lev-1 above; this covers dropped-letter forms */
    if(a.length>=5&&b.length>=5){
      var p=0;while(p<Math.min(a.length,b.length)&&a[p]===b[p])p++;
      if(p>=4&&lev(a,b)<=3)return 0.85;
    }
    return 0;
  }
  function scoreEntry(entry,query){
    var q=norm(query),qt=tokens(query);
    /* exact/variant match counts even when every word is a stopword
       ("what can you do" has no topic tokens but is a real own-question) */
    var exactForms=[entry.question].concat(entry.variants||[]);
    for(var i=0;i<exactForms.length;i++)if(norm(exactForms[i])===q&&q)return 1;
    if(!qt.length)return 0;
    var forms=[{t:entry.question,w:1}]
      .concat((entry.variants||[]).map(function(v){return{t:v,w:0.98};}))
      .concat((entry.followups||[]).map(function(v){return{t:v,w:0.9};}));
    var best=0;
    forms.forEach(function(fw){
      var form=fw.t;
      if(norm(form)===q){best=Math.max(best,fw.w);return;}
      var ft=tokens(form);
      if(!ft.length)return;
      var matched=0;
      qt.forEach(function(w){
        var m=0;ft.forEach(function(f){m=Math.max(m,wordMatch(w,f));});
        matched+=m;
      });
      var coverage=matched/qt.length;
      var density=matched/Math.max(ft.length,qt.length);
      best=Math.max(best,(coverage*0.75+density*0.25)*fw.w);
    });
    /* keyword field boost */
    if(entry.keywords&&entry.keywords.length){
      var km=0;qt.forEach(function(w){var m=0;entry.keywords.forEach(function(k){m=Math.max(m,wordMatch(w,k));});km+=m;});
      best=Math.max(best,(km/qt.length)*0.9);
    }
    return best;
  }
  function lookup(entries,query,threshold){
    threshold=threshold==null?0.55:threshold;
    var best=null;
    (entries||[]).forEach(function(e){
      var s=scoreEntry(e,query);
      if(!best||s>best.score)best={entry:e,score:s};
    });
    return best&&best.score>=threshold?best:null;
  }
  /* Routing (checker round 2): Q&A lookup runs BEFORE generic
     what/about/who/help catch-alls and engage/unknown fallbacks.
     Direct math and direct build/draft orders still run first — they
     do the work instead of describing it. Typo build verbs count. */
  function isDirectMathOrBuild(query){
    var q=String(query||'').trim(),t=norm(q);
    if(!t)return false;
    /* math: bare expression, percent-of, conversion, solve */
    var rawT=q.toLowerCase();
    if(/^[0-9\s+\-*/().%x^]+$/.test(rawT)&&/\d/.test(rawT)&&/[+\-*/x^%]/.test(rawT))return true;
    if(/\d\s*%\s*of\s*\d/.test(rawT))return true;
    if(/^(what is|whats|calculate|compute|solve|how much is)\s+[0-9]/.test(t))return true;
    if(/\bconvert\b.*\d|\d\s*(km|miles?|kg|lb|lbs|celsius|fahrenheit|meters?|feet|liters?|gallons?)\s+(to|in)\b/.test(t))return true;
    if(/\bsolve\b.*[=x]/.test(t)&&/\d/.test(t))return true;
    /* direct build order (incl. typo verbs bild/buld/mak/creat) */
    if(/^(make|build|create|generate|design|bild|buld|biuld|buid|mak|creat|genrate)\b/.test(t)&&
       !/^(make|build|create) (it|that) (better|simpler)/.test(t))return true;
    if(/\bi need an?\b.*\b(tool|calculat|checklist|converter|timer|tracker|planner)\b/.test(t))return true;
    /* direct draft/write work */
    if(/^(draft|write|compose)\b.*\b(letter|email|plan|list)\b/.test(t))return true;
    return false;
  }
  function lookupBeforeFallback(entries,query){
    if(isDirectMathOrBuild(query))return{direct:true,hit:null};
    var hit=lookup(entries,query);
    return{direct:false,hit:hit};
  }
  var api={lookup:lookup,scoreEntry:scoreEntry,norm:norm,tokens:tokens,lev:lev,
    isDirectMathOrBuild:isDirectMathOrBuild,lookupBeforeFallback:lookupBeforeFallback};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.QALookup=api;
})(typeof window!=='undefined'?window:globalThis);
