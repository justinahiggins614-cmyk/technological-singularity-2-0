/* Justin 2026-12-22: separate all-in-one solver page + second All Options
   page as before, same 2.0 navy/gold graphics, cross-linked. */
const fs=require('fs'),path=require('path');let pass=0,fail=0;
const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const idx=rd('index.html'),opt=rd('options.html'),app=rd('app.js'),sw=rd('sw.js');
ok('solver page separate: chat, no workspaces/tools sections',idx.includes('id="chat"')&&!idx.includes('id="workspaces"')&&!idx.includes('id="toolGrid"'));
ok('solver chips + polished placeholder',idx.includes('data-demo-ask="Make a speck"')&&/speck for anything, a calculation, an essay/.test(idx));
ok('solver links options/ecosystem/container',idx.includes('href="options.html"')&&idx.includes('href="ecosystem/"')&&idx.includes('href="container/"'));
ok('options page as before: hero/workspaces/tools/network/completion/history',opt.includes('class="hero"')&&opt.includes('id="workspaces"')&&opt.includes('id="tools"')&&opt.includes('id="network"')&&opt.includes('id="completion"')&&opt.includes('id="history"'));
ok('options links back to solver',opt.includes('href="index.html#chat"'));
ok('same graphics both: orbit canvas + same CSS',idx.includes('orbitCanvas')&&opt.includes('orbitCanvas')&&idx.includes('visuals.css')&&opt.includes('visuals.css')&&idx.includes('design-system.css')&&opt.includes('design-system.css'));
ok('shared app guarded two pages + ?q= handoff',/two pages share app\.js/.test(app)&&/URLSearchParams/.test(app)&&/index\.html\?q=/.test(app));
ok('answers-only preserved',/ANSWERS-ONLY RULE/.test(app));
ok('sw caches both pages',sw.includes("'./options.html'")&&sw.includes("'./index.html'"));
ok('accessible/llms list both pages',rd('llms.txt').includes('options.html')&&rd('accessible.txt').includes('options.html'));
ok('no dead #chat anchor on options (chat lives on solver)',!opt.includes('href="#chat"'));
ok('api.json lists both pages',rd('api.json').includes('options.html')&&rd('api.json').includes('"pages"'));
ok('answers-only wording, no stale self-patch claim',idx.includes('never rewrite Singularity')&&!idx.includes('Q&amp;A patches')&&!opt.includes('Q&amp;A patches'));
console.log('two-pages: '+pass+' pass, '+fail+' fail');process.exit(fail?1:0);
