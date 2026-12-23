/* Justin 2026-12-22: Singularity 2.0 all-in-one question solver FIRST,
   backend engines/db/generator/QA/MasterAI behind. One chat: cup speck,
   calculations, essay, anything — clear polished answers first. */
const fs=require('fs'),path=require('path');
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const Brain=require('../brain.js');
const idx=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
ok('solver chat is first section in main, separate page',idx.indexOf('id="chat"')>idx.indexOf('<main')&&!idx.includes('id="workspaces"')&&idx.includes('href="options.html"'));
const opt=fs.readFileSync(path.join(__dirname,'..','options.html'),'utf8');
ok('options page has all options as before',opt.includes('id="workspaces"')&&opt.includes('id="tools"')&&opt.includes('class="hero"')&&opt.includes('orbitCanvas')&&opt.includes('href="index.html#chat"'));
ok('solver heading',/All-in-one solver/.test(idx)&&/Ask anything\. One chat solves it\./.test(idx));
ok('backend behind solver labeled',/backend behind/.test(idx)&&/databases, generators, calculators, Q&amp;A and MasterAI work behind it/.test(idx)&&/Backend behind the solver|backend behind the solver/.test(opt));
for(const q of ['Make a speck','15% of 240','Write an essay about why libraries matter','Triangles times circle'])
  ok('solver chip: '+q,idx.includes('data-demo-ask="'+q+'"'));
ok('placeholder one-chat',/speck for anything, a calculation, an essay/.test(idx));
ok('QA never hijacks direct solver orders',/solverDirect/.test(app)&&/!solverDirect && qaEntries/.test(app));
ok('answers-only preserved',/ANSWERS-ONLY RULE/.test(app));
const b=Brain.createBrain();
let r=b.reply('Make cup speck');
ok('cup speck full spec first',r.text.startsWith('FULL SPECIFICATION — Cup')&&/350 ml/.test(r.text));
r=b.reply('15% of 240');
ok('calculation clear',r.kind==='math'&&/36/.test(r.text));
r=b.reply('Triangles times circle');
ok('shape math clear',r.kind==='math'&&/339\.3/.test(r.text));
r=b.reply('Write an essay about why libraries matter');
ok('essay polished, not engage bounce',r.kind==='answer'&&r.text.startsWith('Why Libraries Matter')&&r.text.length>1000&&!/Let me work that/.test(r.text));
ok('essay structure intro/body/conclusion',/First, libraries/.test(r.text)&&/Finally, libraries/.test(r.text)&&/knowledge shared is knowledge multiplied/.test(r.text));
r=Brain.createBrain().reply('Write a short essay on the ocean');
ok('ocean essay',r.text.startsWith('The Ocean')&&/food web/.test(r.text));
r=Brain.createBrain().reply('Write an essay about solar power');
ok('generic topic essay polished',r.text.startsWith('Solar Power')&&/solar power/.test(r.text)&&r.text.length>1000);
r=Brain.createBrain().reply('write my essay for me to hand in as my own work');
ok('homework-submit still refused with help',/^I will not write your essay/.test(r.text)&&/outline/.test(r.text));
r=Brain.createBrain().reply('Explain photosynthesis clearly');
ok('explanation clear',/sunlight \+ water \+ carbon dioxide/.test(r.text));
(async()=>{
  const a=await Brain.createBrain().replyAsync('Write an essay about why libraries matter',{fetchFn:()=>Promise.reject(new Error('offline'))});
  ok('async essay direct, no db dump',a.text.startsWith('Why Libraries Matter')&&!/databases match/.test(a.text));
  console.log('solver-first: '+pass+' pass, '+fail+' fail');
  process.exit(fail?1:0);
})();
