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
ok('singularity chat wired QA before fallback + generator on miss',/QALookup\.lookup/.test(fs.readFileSync(path.join(root,'app.js'),'utf8'))&&/answerWithGenerator/.test(fs.readFileSync(path.join(root,'app.js'),'utf8')));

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
console.log('\n'+pass+' pass, '+fail+' fail'+(fails.length?' :: '+fails.join(' | '):''));
process.exit(fail?1:0);
