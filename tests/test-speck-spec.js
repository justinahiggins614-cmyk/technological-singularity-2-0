/* Justin phone 2026-12-22: Make cup speck -> full spec, not db list */
const fs=require('fs'),path=require('path');
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const Brain=require('../brain.js');
const cup=Brain.createBrain().ask('Make cup speck');
ok('cup full spec head',/FULL SPECIFICATION — Cup/.test(cup));
ok('cup capacity+dimensions',/350 ml/.test(cup)&&/height 100 mm/.test(cup)&&/84 mm/.test(cup));
ok('cup materials+manufacturing',/stoneware/.test(cup)&&/Manufacturing/.test(cup)&&/slip-casting/.test(cup));
ok('cup tests+safety',/Quality tests/.test(cup)&&/leak test/.test(cup)&&/lead-free/.test(cup));
ok('cup not db dump first',!/Already in the network/.test(cup.split('\n')[0])&&cup.indexOf('FULL SPECIFICATION')<cup.indexOf('databases match')||!/databases match/.test(cup));
for(const q of ['Make a chair spec','spec for a wooden table','Build bicycle specification','Make app speck','Give me a mug specs']){
  const r=Brain.createBrain().ask(q);
  ok(q+' full spec',/FULL SPECIFICATION/.test(r)&&/Purpose/.test(r)&&/(Tests|Quality tests|acceptance)/i.test(r));
}
ok('non-spec unchanged',!/FULL SPECIFICATION/.test(Brain.createBrain().ask('Make cup')));
/* Independent recheck: chair/app must be concrete specs, not skeletons */
const chair=Brain.createBrain().ask('Make chair speck');
ok('chair concrete dimensions+load',/seat height 460 mm/.test(chair)&&/120 kg/.test(chair)&&/180 kg/.test(chair));
ok('chair materials+manufacturing+tests',/beech or oak/.test(chair)&&/mortise-and-tenon/.test(chair)&&/racking test/.test(chair));
ok('chair not skeleton',!/what the chair is for/.test(chair));
const appSpec=Brain.createBrain().ask('Make app speck');
ok('app concrete defaults',/personal organizer/.test(appSpec)&&/1-120 chars/.test(appSpec)&&/under 3 seconds/.test(appSpec));
ok('app privacy+tests',/on device by default/.test(appSpec)&&/export-then-import/.test(appSpec));
ok('app not skeleton',!/what the app does, who uses it/.test(appSpec));
ok('none is db list',[cup,chair,appSpec].every(r=>r.startsWith('FULL SPECIFICATION')&&!/Already in the network|databases match/i.test(r)));
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
ok('app spec bypasses generic build',/speck\|spec/.test(app));
(async()=>{
  const r=await Brain.createBrain().replyAsync('Make cup speck',{fetchFn:()=>Promise.reject(new Error('offline'))});
  ok('async cup spec',/FULL SPECIFICATION — Cup/.test(r.text)&&/350 ml/.test(r.text));
  for(const q of ['Make chair speck','Make app speck']){
    const rr=await Brain.createBrain().replyAsync(q,{fetchFn:()=>Promise.reject(new Error('offline'))});
    ok('async '+q,/FULL SPECIFICATION/.test(rr.text)&&rr.text.length>2000);
  }
  const bare=Brain.createBrain().reply('Build');
  ok('bare Build clarifies, never Building Build',/Build what/.test(bare.text)&&!/Building Build/.test(bare.text));
  const cupArt=Brain.createBrain().reply('Make cup speck');
  ok('cup speck artifact package',!!cupArt.artifact&&/350 ml/.test(cupArt.artifact.text));
  ok('cup speck patents/specks routes',/cyber-patent-catalog/.test(cupArt.text)&&/signature-one-archive/.test(cupArt.text));
  const semi=Brain.createBrain().reply('Make semiconductor substitute speck');
  ok('semiconductor substitute speck presented',/FULL SPECIFICATION/.test(semi.text)&&/Vacuum tubes/.test(semi.text)&&/no drop-in/.test(semi.text)&&!!semi.artifact);
  console.log(`speck-spec: ${pass} pass, ${fail} fail`);process.exit(fail?1:0);
})();
/* 2026-12-23 phone screenshot: bare Build / speck presentation / tie-in */
