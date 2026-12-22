/* Demo-fix regressions (Justin 2026-12-22): long semiconductor prompt
   routes to brain answer, user questions never rewrite Singularity. */
const fs=require('fs'),path=require('path');
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
ok('answers-only rule stated',/ANSWERS-ONLY RULE/.test(app));
ok('semiconductor substitute bypasses generic package build',
  /semiconductor\/\.test\(t\) && \/substitut\|alternative\|replac\/\.test\(t\)\) return false/.test(app));
ok('no Q&A self-patch per question',!/answerWithGenerator|loadPatch/.test(app));
ok('no capability self-register per question',!/dispatcher\.register/.test(app));
const Brain=require('../brain.js');
(async()=>{
  const r=await Brain.createBrain().replyAsync(
    'Make a semiconductors substitute: check your files for what we already have, pull the data, look online for the best real alternatives, reorganize it, and deliver the package.',
    {fetchFn:()=>Promise.reject(new Error('offline'))});
  ok('long prompt real alternatives',/no drop-in substitute/.test(r.text)&&/Vacuum tubes/.test(r.text));
  ok('long prompt not generic package echo',!/Purpose tests 11\/11/.test(r.text));
  console.log(`demo-fix: ${pass} pass, ${fail} fail`);process.exit(fail?1:0);
})();
