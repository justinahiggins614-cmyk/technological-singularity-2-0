'use strict';
/* Q&A databases + on-miss generator suite. Run: node tests/test-qa.js */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const Lookup=require(path.join(root,'qa/qa-lookup.js'));
const Gen=require(path.join(root,'qa/qa-generator.js'));
const R=require(path.join(root,'completion/round2.js'));
let pass=0,fail=0;const fails=[];
function ok(n,c,x){if(c)pass++;else{fail++;fails.push(n);}console.log((c?'PASS ':'FAIL ')+n+(!c&&x?' :: '+x:''));}
const api=JSON.parse(fs.readFileSync(path.join(root,'qa/api.json'),'utf8'));
ok('44 Q&A databases (41 compartments + Singularity + ELF + Maker)',api.total_databases===44,JSON.stringify(api.total_databases));
ok('total long answers >1200',api.total_answers>1200,String(api.total_answers));
const slugs=Object.keys(api.counts);
slugs.forEach(slug=>{
  const db=JSON.parse(fs.readFileSync(path.join(root,'qa',slug+'.json'),'utf8'));
  const good=db.entries.length===api.counts[slug]&&db.entries.every(e=>e.question&&e.answer.split(/\s+/).length>=40&&e.variants.length&&e.followups.length&&e.sources.length&&e.provenance);
  ok('qa db complete-set entries: '+slug+' ('+db.entries.length+')',good);
  ok('qa complete set files: '+slug,['.txt','-generator.py','-patent-draft.txt'].every(ext=>fs.existsSync(path.join(root,'qa',slug+ext))));
});
/* lookup hits variants/typos/follow-ups */
const sing=JSON.parse(fs.readFileSync(path.join(root,'qa/singularity.json'),'utf8')).entries;
let hit=Lookup.lookup(sing,'What is Singularity 2.0?');
ok('lookup exact hit',!!hit);
hit=Lookup.lookup(sing,'waht is singularity 2.0'); /* typo variant form */
ok('lookup typo hit',!!hit,hit&&hit.entry.id);
hit=Lookup.lookup(sing,'where do your answers come from');
ok('lookup follow-up hit',!!hit&&/answers come from/i.test(hit.entry.question),hit&&hit.entry.question);
const math=JSON.parse(fs.readFileSync(path.join(root,'qa/signature-math.json'),'utf8')).entries;
hit=Lookup.lookup(math,'how do i use signature math');
ok('compartment lookup hit',!!hit);
const elf=JSON.parse(fs.readFileSync(path.join(root,'qa/elf.json'),'utf8')).entries;
hit=Lookup.lookup(elf,'is elf a lawyer');
ok('ELF lookup hit + general-info only',!!hit&&/not a licensed lawyer/.test(hit.entry.answer)&&/general legal information only/.test(hit.entry.answer));
ok('ELF entries cite Law Library',elf.filter(e=>/legal/.test(e.id)).every(e=>e.sources.some(s=>/signature-law-library/.test(s.url))));
ok('lookup honest miss',Lookup.lookup(sing,'zorblaxian flux capacitor warranty')===null);
/* wiring */
const compHtml=fs.readFileSync(path.join(root,'ecosystem/signature-math/index.html'),'utf8');
ok('compartment brain wired to QA lookup+generator',/qa-lookup\.js/.test(compHtml)&&/qa-generator\.js/.test(compHtml)&&/QALookup\.lookup/.test(compHtml));
ok('singularity chat QA lookup, answers-only no self-patch (Justin 2026-12-22)',/QALookup\.lookup/.test(fs.readFileSync(path.join(root,'app.js'),'utf8'))&&!/answerWithGenerator|loadPatch/.test(fs.readFileSync(path.join(root,'app.js'),'utf8')));

/* miss -> generate -> validate -> patch -> persist -> hit */
const profile={slug:'singularity',name:'Singularity 2.0',subject:'general builder and ecosystem coordinator',
  description:'Chat-first secretary.',tool:'local rule brain',examples:['12*8'],
  sources:[{label:'Singularity 2.0',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/'}],
  allowedUrls:['https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/']};
const entries=sing.slice();
const storage=R.memStorage();
const q='How do I organize a seed library inventory?';
ok('precondition: miss',Lookup.lookup(entries,q)===null);
const res=Gen.answerWithGenerator(profile,entries,q,Lookup.lookup,storage);
ok('miss generates labeled long answer',res.generated&&res.entry.generated===true&&res.answer.split(/\s+/).length>=80);
ok('generated validates (no fabricated citations)',res.validation.ok,JSON.stringify(res.validation.errors));
ok('generated has likely questions + variants',res.entry.likelyQuestions.length>=5&&res.entry.variants.length>=2);
ok('patched into database',res.patched&&entries.some(e=>e.id===res.entry.id));
ok('persisted localStorage',res.persisted&&Gen.loadPatch(storage,'singularity').length===1);
const hit2=Lookup.lookup(entries,q);
ok('next ask hits pre-made patched entry',!!hit2&&hit2.entry.id===res.entry.id);
const freshEntries=sing.slice().concat(Gen.loadPatch(storage,'singularity'));
ok('fresh session reloads patch and hits',!!Lookup.lookup(freshEntries,q));
const patch=Gen.exportPatch('singularity',entries);
ok('export patch file shape',patch.count===1&&/qa-patch-singularity\.json/.test(patch.filename)&&JSON.parse(patch.text).entries.length===1);
ok('duplicate patch rejected',Gen.patchInto(entries,res.entry).ok===false);
/* validation rejects fabricated citations + legal advice */
const bad=Gen.generateEntry(profile,'What about zorblax law?');
bad.answer+=' See https://invented.example/fake-citation for proof.';
ok('validation rejects fabricated citation',Gen.validateEntry(bad,profile).ok===false);
const elfProfile={slug:'elf',name:'ELF 2.0',subject:'legal information',description:'Legal-only.',tool:'intake',examples:[],legal:true,
  sources:[{label:'Law Library',url:'https://justinahiggins614-cmyk.github.io/signature-law-library/'}],
  allowedUrls:['https://justinahiggins614-cmyk.github.io/signature-law-library/']};
const elfGen=Gen.generateEntry(elfProfile,'How do I organize court paperwork?');
ok('ELF generated carries general-info disclaimer + validates',/general legal information only/.test(elfGen.answer)&&elfGen.validation.ok,JSON.stringify(elfGen.validation.errors));
/* checker 20:12 gap1: classic existence, ELF outbound/framing, no duplicated 2.0 names */
const elfTxtAll=fs.readFileSync(path.join(root,'qa/elf.txt'),'utf8');
const singTxtAll=fs.readFileSync(path.join(root,'qa/singularity.txt'),'utf8');
ok('checker2012: ELF Q&A classic exists',!/no classic counterpart/.test(elfTxtAll)&&elfTxtAll.includes('classic site stays live and untouched at https://justinahiggins614-cmyk.github.io/signature-case-'+'advocate/'));
ok('checker2012: Singularity Q&A classic exists (technological-singularity/)',!/no classic counterpart/.test(singTxtAll)&&singTxtAll.includes('classic site stays live and untouched at https://justinahiggins614-cmyk.github.io/technological-singularity/'));
ok('checker2012: ELF outbound = Law Library jurisdiction+issue keywords only, no case facts',/only outbound lookup ELF makes is to the Signature Law Library with jurisdiction and issue keywords only/.test(elfTxtAll)&&/never your case facts/.test(elfTxtAll)&&!/Wikipedia/.test(elfTxtAll));
ok('checker2012: ELF legal framing, no direct-build/database-pair/spec-draft claim',!/direct order builds|database pair|spec draft|builds right away/.test(elfTxtAll)&&/per-send consent/.test(elfTxtAll)&&/legal-only/.test(elfTxtAll));
ok('checker2012: Singularity direct order builds framing kept',/direct order builds right away/.test(singTxtAll));
slugs.forEach(slug=>{
  const txt=fs.readFileSync(path.join(root,'qa',slug+'.txt'),'utf8');
  ok('checker2012: no duplicated 2.0 name in qa/'+slug+'.txt',!/2\.0 2\.0/.test(txt));
});
['signature-anything-maker-2-0','signature-law-library','signature-llama-2','signature-the-ai','maker'].forEach(slug=>{
  const txt=fs.readFileSync(path.join(root,'qa',slug+'.txt'),'utf8');
  ok('checker2012: qa/'+slug+' truly no classic, labeled 2.0-only',/no classic counterpart/.test(txt));
});
const elfGen2=Gen.generateEntry(elfProfile,'How do I organize court paperwork?');
ok('checker2012: ELF on-miss generator legal outbound + no build package',/jurisdiction and issue keywords only/.test(elfGen2.answer)&&!/make me a .* package|builds right away/.test(elfGen2.answer)&&/per-send consent/.test(elfGen2.answer));
/* checker 20:12 gap5/9/10: container registry truth, api/llms/accessible qa links, absolutes */
const contAcc=fs.readFileSync(path.join(root,'container/accessible.txt'),'utf8');
ok('checker2012: container accessible Maker/Law no classic, ecosystem homes live',/Signature Anything Maker 2\.0 \[Flagship\] \(Live\)[^\n]*Classic: none — 2\.0 only/.test(contAcc)&&/Signature Law Library \[Flagship\] \(Live\)[^\n]*Classic: none — 2\.0 only/.test(contAcc)&&/Signature Math \[Math & Tools\] \(Live\)/.test(contAcc)&&/Duplicate\/variant note: 150 registry entries cover 145 unique slugs/.test(contAcc));
const masterIdx=JSON.parse(fs.readFileSync(path.join(root,'container/master-index.json'),'utf8'));
ok('checker2012: container registry no classic==open',masterIdx.entries.every(e=>!e.classic_url||e.classic_url!==e.open_url));
const rootApi=JSON.parse(fs.readFileSync(path.join(root,'api.json'),'utf8'));
ok('checker2012: root api counts/date/qa links',rootApi.free_label==='Free to use'&&rootApi.snapshot&&rootApi.snapshot.databases_main===88336&&rootApi.updated==='2026-12-21'&&/qa\/$/.test(rootApi.qa.index)&&rootApi.qa.databases===44);
ok('checker2012: llms/accessible mention qa/',/qa\/api\.json/.test(fs.readFileSync(path.join(root,'llms.txt'),'utf8'))&&/qa\/elf\.txt/.test(fs.readFileSync(path.join(root,'accessible.txt'),'utf8')));
const ecoHub=fs.readFileSync(path.join(root,'ecosystem/index.html'),'utf8');
ok('checker2012: ecosystem absolutes softened + Spec Anonymous of Peace',!/his original version|over a million generated apps|a million website options|hundreds of thousands of QA-gated/.test(ecoHub)&&/Anonymous of Peace original version/.test(ecoHub)&&/recorded by 2026-11-10/.test(ecoHub));
console.log('\n'+pass+' pass, '+fail+' fail'+(fails.length?' :: '+fails.join(' | '):''));
process.exit(fail?1:0);
