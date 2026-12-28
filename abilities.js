/* Singularity 2.0 ability router — main chat uses ALL website abilities.
   Backend behind the solver: ecosystem (43 members), container registry
   (150 entries), Q&A databases (44 compartments, fetched on demand),
   databases/generators/calculators/AI models/patents/tools/workspaces.
   Answers-only: routing/searching never rewrites Singularity.
   Privacy: only public index files fetched; question stays on device.
   By Anonymous of Peace. Free to use. */
(function (global) {
  'use strict';
  var BASE = 'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/';
  var STOP = { the:1,a:1,an:1,to:1,for:1,of:1,me:1,my:1,i:1,please:1,can:1,you:1,what:1,which:1,show:1,open:1,use:1,find:1,list:1,give:1,get:1,do:1,does:1,is:1,are:1,in:1,on:1,with:1,and:1,or:1 };
  function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();}
  function words(s){return norm(s).split(' ').filter(function(w){return w.length>1&&!STOP[w];});}

  /* Explicit ability intent only — spec/math/essay/build/legal direct
     orders keep their existing solver lanes and are never hijacked. */
  function intent(v){
    var t = norm(v);
    if (/\b(speck|spec|specification|essay|article|speech)\b/.test(t)) return null;
    if (/\b(collapse|black hole)\b/.test(t)) return 'collapse';
    if (/^expand\b|\bexpand on beckon\b/.test(t)) return 'expand';
    if (/\ball done\b|\bchecksum\b/.test(t)) return 'checksum';
    if (/\bcapabilit(y|ies)\b/.test(t)) return 'capabilities';
    if (/\b(shared brain|brain vault|vault|agent memory|unified memory|context pack|second brain)\b/.test(t)) return 'vault';
    if (/\b(backups?|backup plan|restore test|disaster recovery|3 2 1)\b/.test(t)) return 'backups';
    if (/\b(checker fleet|fact check|check this page|link check|button check|count check|verify this|checker)\b/.test(t)) return 'checker';
    if (/\b(agents?|bots?)\b/.test(t)) return 'agents';
    if (/\b(image fixer|brand kit|holographic studio|holo 3d|image studio|image 3d master|maker image)\b/.test(t)) return 'maker-image-3d';
    if (/\b(template picker|visual templates?|pick a template|design template)\b/.test(t)) return 'template-picker';
    if (/\b(grand list|grand master|capability list|what else.*(increase|capabilit))\b/.test(t)) return 'grand-list';
    if (/\b(master ai upgrades|cloud backend wiring|semantic search|embeddings|tool calling|shared brain|vision intake|voice intake|agent fleet checker|code sandbox|multi ai debate|gap loop|public api|mcp|provenance receipts|eval gates|offline model)\b/.test(t)) return 'master-ai-upgrades';
    if (/\b(mind blowing|mind-blowing)\b/.test(t)) return 'mind-blowing';
    if (/\b(defense grade|defense-grade|hardening controls|zero trust ai|tamper evident)\b/.test(t)) return 'defense-grade-ai';
    if (/\b(knowledge libraries|signature database|knowledge categories)\b/.test(t)) return 'knowledge-libraries';
    if (/\b(ai additions)\b/.test(t)) return 'ai-additions';
    if (/\b(civilization (iii|iv|v|3|4|5)|civ ?(3|4|5) future|civ future tech)\b/.test(t)) return 'civ-future-tech';
    if (/\b(proof center|system proof|acceptance checklist|link health|capability api|capability inspector|signature verification|upgrade proposals?)\b/.test(t)) return 'proof';
    if (/\b(master links|master list|add any missed)\b/.test(t)) return 'master-links';
    if (/\b(official singularity|official mall|singularity mall|full official)\b/.test(t)) return 'official-mall';
    if (/\b(activation|grid and make binary|merica-l|boundless ecosystem)\b/.test(t)) return 'activation';
    if (/\b(links? library|all links|link database|links)\b/.test(t)) return 'links';
    if (/\b(universal math|triangle cannot become|1 is not 0|hither|thither)\b/.test(t)) return 'universal-math';
    if (/\b(legal laws|statutes?|precedents?|constitutions?|criminal law|civil law)\b/.test(t)) return 'legal-laws';
    if (/\b(databases and generators|databases & generators|generator hub|database catalog)\b/.test(t)) return 'databases-generators';
    if (/\b(math science laws|science laws?|math laws?|debunk a law|law personality)\b/.test(t)) return 'laws';
    if (/\b(signature library|recommend a book|mix book|whole system book|trajectory book|books?)\b/.test(t)) return 'library';
    if (/\b(lessons?|learn|courses?|textbooks?|pc lessons?|study|flashcards?)\b/.test(t)) return 'lessons';
    if (/\b(self[- ]?model|body model|what is live|your limits|what are your gaps|introspection)\b/.test(t)) return 'selfmodel';
    if (/\b(ai brain|brain)\b/.test(t)) return 'brain';
    if (/\b(boundless upgrades?|most advanced binary|binary upgrades?|binary)\b/.test(t)) return 'upgrades';
    if (/\b(sectors?|industries|markets?|econom(y|ies))\b/.test(t)) return 'sectors';
    if (/\b(cool programs?|cool software|cool code|creative coding|demoscene|bytebeat)\b/.test(t)) return 'cool';
    if (/\b(future grade|future technolog(y|ies)|top civilization|kardashev|dyson|future tech)\b/.test(t)) return 'future';
    if (/\b(technologies|ways to use ai|ways to use websites)\b/.test(t)) return 'technologies';
    if (/\b(software atlas|code types|program types)\b/.test(t)) return 'software';
    if (/^(databases|show databases|list databases|open databases)\b|\b(database ai|own database|databases hub|database 2 0)\b/.test(t)) return 'owndb';
    if (/\b(jobs?|careers?|occupations?|professions?|hiring|hire|organization builder|build (an? )?(organization|team|company)|jobs universe)\b/.test(t)) return 'jobs';
    if (/\ball options\b|\boptions page\b/.test(t)) return 'options';
    if (/^(help|what can you do|abilities|all abilities|what abilities|menu|options)\b/.test(t)) return 'help';
    if (/\bspell ?check\b|\bcorrect (the )?spelling\b/.test(t)) return 'spellcheck';
    if (/\b(ecosystem|container|registry|compartments?|all (the )?(sites|websites|tools|generators|calculators|databases|ai models|programs))\b/.test(t)) return 'registry';
    if (/^(open|use|show|go to|take me to|launch)\b/.test(t)) return 'open';
    if (/\b(which|what|find|search|list|show)\b[^.]*\b(generators?|calculators?|databases?|ai models?|patents?|spec catalog|tools?|websites?|sites?|programs?|apps?|labs?)\b/.test(t)) return 'registry';
    if (/\b(search|find|look up|lookup)\b[^.]*\b(databases?|records?|catalog)\b/.test(t)) return 'databases';
    if (/\b(q ?a|q&a|questions? database|long answers?)\b/.test(t)) return 'qa';
    if (/\b(workspaces?|tools page|all options|options page)\b/.test(t)) return 'options';
    return null;
  }

  function score(qw, e){
    var hay = norm([e.name,e.slug,e.category,e.section,e.thing,e.tool,(e.keywords||[]).join(' '),(e.tasks||[]).join(' ')].join(' '));
    var s = 0;
    qw.forEach(function(w){
      if (norm(e.name).indexOf(w) !== -1) s += 5;
      else if (hay.indexOf(w) !== -1) s += 2;
    });
    return s;
  }
  function search(entries, query, limit){
    var qw = words(query);
    return entries.map(function(e){return {entry:e,score:score(qw,e)};})
      .filter(function(r){return r.score>0;})
      .sort(function(a,b){return (b.score+(b.entry.status==='live'?3:0))-(a.score+(a.entry.status==='live'?3:0))||String(a.entry.name).localeCompare(String(b.entry.name));})
      .slice(0, limit||5);
  }
  function entryUrl(e){ return e.open_url || e.two || e.classic_url || e.classic || null; }
  function fmtEntry(e){
    var u = entryUrl(e);
    var live = (e.status === 'live');
    return '- ' + e.name + ' [' + (e.section||e.category||'ability') + ' · ' + (live?'LIVE':'package-only, not live yet') + ']' +
      (e.thing ? '\n  ' + e.thing : '') + (e.tool ? '\n  Tool: ' + e.tool : '') +
      (u && live ? '\n  Open: ' + u : '\n  No live link claimed until published and verified.');
  }

  var FIX = { teh:'the', quik:'quick', recieve:'receive', adress:'address', seperate:'separate', occured:'occurred', definately:'definitely', goverment:'government', enviroment:'environment', calender:'calendar', libary:'library', writen:'written', langauge:'language', speach:'speech', grammer:'grammar', truely:'truly', untill:'until', withing:'within', freind:'friend', beleive:'believe', acheive:'achieve', existance:'existence', independant:'independent', neccessary:'necessary', occassion:'occasion', posession:'possession', publically:'publicly', refering:'referring', rember:'remember', rythm:'rhythm', succesful:'successful', tommorow:'tomorrow', vaccum:'vacuum', wierd:'weird' };
  function spellcheck(v){
    var m = String(v).match(/spell ?check[:\s]+(.+)$/i) || String(v).match(/correct (?:the )?spelling[:\s]+(.+)$/i);
    var text = m ? m[1].trim() : '';
    if (!text) return 'Paste the text after “spell check:” and I will correct it here in chat. Specialist: Signature Spell Check in the ecosystem.';
    var changed = [];
    var out = text.replace(/[A-Za-z']+/g, function(w){
      var fix = FIX[w.toLowerCase()];
      if (fix) { changed.push(w + ' → ' + fix); return /^[A-Z]/.test(w) ? fix[0].toUpperCase()+fix.slice(1) : fix; }
      return w;
    });
    return 'Corrected:\n' + out + (changed.length ? '\n\nFixed: ' + changed.join(', ') + '.' : '\n\nNo common misspellings found by the on-device checker.') +
      '\nSpecialist for a full pass: ' + BASE + 'ecosystem/signature-spell-check/';
  }

  function helpText(){
    return 'One chat, every website ability behind it. Ask in plain words:\n' +
      '• Spec: “Make a speck for [anything]” — full specification\n' +
      '• Calculate: “15% of 240”, “Triangles times circle”, conversions, formulas\n' +
      '• Write: essay, article, speech, paragraph, letter, plan, checklist\n' +
      '• Build: “Build me a tip calculator app” — artifact + tests + ZIP (MasterAI)\n' +
      '• Research: “Research X with sources” — citations (Required-Fixes core)\n' +
      '• Databases: “Search databases for volcanoes” — 88,336-database public index, pulled matches\n' +
      '• Ecosystem: “Open the dictionary”, “Use the cookbook”, “Show me the ecosystem” — 43 members\n' +
      '• Container: “Which generator can make a website”, “What calculators do you have” — 150-entry registry, live vs package labeled\n' +
      '• Q&A: long answers from 44 compartment databases, fetched on demand\n' +
      '• Legal: brief help here, then ELF 2.0 specialist route (never auto-send)\n' +
      '• LLM: Auto/Local/WebLLM/Ollama/Cloud modes above — real model only when one actually responds, solver fallback labeled\n' +
      '• Jobs: “Plumber, leak under sink”, “Computer chip maker” — 1,860 job pages (1,858 occupations + 2 product), guided fix + image/video chat, free, no fake employees\n' +
      '• Agents: “Show agents” — 48 agent/bot types + universal maker\n' +
      '• Databases: “Databases” — every website own database + database AI + 2.0 + phone app\n' +
      '• Black hole: “Collapse”, “Expand”, “All done?” — seed manifest + bare-minimum checksum\n' +
      '• Activation: “Activation package” — self-contained spec for any online AI\n' +
      '• Links: “Links” — 4,577,377-link library/database, organized, name+description every entry\n' +
      '• Sectors: “Sectors” — industries/markets/economies past/present/future\n' +
      '• Technologies/Software: “Technologies”, “Software atlas” — ways to use AI/websites, dogfooded demos\n' +
      '• Vault/Memory: “Shared brain”, “Vault”, “Agent memory”, “Context pack” — one markdown brain every AI reads\n' +
      '• Lessons: “Lessons”, “Learn”, “PC lessons”, “Textbook” — 248 lessons, player, quiz, flashcards, textbook maker\n' +
      '• Brain/Upgrades: “Brain”, “Boundless upgrades”, “Binary” — AI brain memory graph + 220 upgrades to most advanced binary possible\n' +
      '• Backups: “Backups”, “Restore test” — 3-2-1-1-0 plan, checksum manifest, honest gaps\n' +
      '• Checker: “Checker fleet”, “Fact check” — 9 bots pass/fail/gap, nobody grades own homework\n' +
      '• Image/3D: “Image studio”, “Holographic studio”, “Image fixer” — Maker separate products, master-linked\n' +
      '• Live wave Dec 28: “Grand list”, “Master AI upgrades”, “Mind-blowing”, “Defense-grade AI”, “Knowledge libraries”, “AI additions”, “Civ future tech”\n' +
      '• Tools/workspaces: “Show all options”\n' +
      'Answers-only: your questions never rewrite Singularity.';
  }

  function createRouter(opts){
    opts = opts || {};
    var fetchFn = opts.fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
    var cache = {};
    function getJson(path){
      if (cache[path]) return cache[path];
      if (!fetchFn) return Promise.reject(new Error('no fetch'));
      cache[path] = fetchFn(path).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); });
      return cache[path];
    }
    function loadAll(){
      return Promise.all([
        getJson('ecosystem/ecosystem.json').catch(function(){return null;}),
        getJson('container/master-index.json').catch(function(){return null;})
      ]).then(function(r){
        var eco = r[0], cont = r[1];
        var entries = [];
        if (cont && cont.entries) entries = entries.concat(cont.entries);
        if (eco && eco.sites) eco.sites.forEach(function(s){
          if (!entries.some(function(e){return e.slug===s.slug;})) entries.push(s);
        });
        return { eco: eco, cont: cont, entries: entries };
      });
    }
    /* Q&A on demand: fetch one compartment file, search its long answers. */
    function qaSearch(slug, query){
      return getJson('qa/' + slug + '.json').then(function(d){
        var entries = d.entries || [];
        var qw = words(query);
        var hits = entries.map(function(e){
          var hay = norm((e.question||'') + ' ' + (e.keywords||[]).join(' '));
          var s = 0; qw.forEach(function(w){ if (hay.indexOf(w)!==-1) s++; });
          return {entry:e,score:s};
        }).filter(function(r){return r.score>0;}).sort(function(a,b){return b.score-a.score;});
        return hits.length ? hits[0].entry : null;
      }).catch(function(){ return null; });
    }
    function answer(v){
      var kind = intent(v);
      if (!kind) return Promise.resolve(null);
      if (kind === 'help') return Promise.resolve({text:helpText(),kind:'help',artifact:null,engineLabel:'Engine: Ability router — all website abilities behind one chat'});
      if (kind === 'spellcheck') return Promise.resolve({text:spellcheck(v),kind:'answer',artifact:null,engineLabel:'Engine: Spell-check ability (on-device) + ecosystem specialist'});
      if (kind === 'jobs') return Promise.resolve({text:'Jobs services — every occupation is a service the program does with you (guided fix, image/video chat intake, calculator, generator, AI help) or a product website like the computer chip maker. Free to use. No fake employees. 1,860 pages across 18 fields (1,858 occupations + computer-chip-maker + nothing-maker product pages); an organization is covered by networking services, not fake hiring.\n' + BASE + 'jobs/\nChip maker: ' + BASE + 'jobs/job.html?id=computer-chip-maker\nPlumber guided fix: ' + BASE + 'jobs/job.html?id=plumber\nNot listed? The universal generator makes it on the spot.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Jobs services (static, free; cloud vision non-static pending)'});
      if (kind === 'backups') return Promise.resolve({text:'Signature Backup System — 3-2-1-1-0: 3 copies, 2 media, 1 offsite, 1 offline/immutable, 0 unverified errors. Score checklist, storage calculator with work shown, SHA-256 manifest on-device. Proven: sample restore 3/3 checksum-identical. Gaps named: full-workspace restore NOT run, physical offline copy NOT made yet, production export/delete backend NOT deployed.\n' + BASE + 'backups/\nOriginal: ' + BASE + 'backups/original.html\nDatabase + AI: ' + BASE + 'databases/database.html?db=backups\nReceipt: ability router lane backups, registry 904, answers-only (question never rewrites Singularity).',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Backup System (static, free; cloud NOT deployed)'});
      if (kind === 'universal-math') return Promise.resolve({text:'Universal Math Domain — 55 Signature rules: 1≠0, 1≠∞, 0≠1≠∞, triangle cannot become square/circle, hither≠thither, dynamics + user-acceptance rulebook, personality+AI+generator each.\n' + BASE + 'universal-math/\nDatabase + AI: ' + BASE + 'databases/database.html?db=universal-math\nReceipt: router lane universal-math, registry 904.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Universal Math'});
      if (kind === 'laws') return Promise.resolve({text:'Math & Science Laws Archive (MATH, not legal laws) — 155 math/science laws, each with Signature-root version, debunker/sustainer check, and a fictional Signature personality with own AI + generator. Original + 2.0.\n' + BASE + 'laws/\nDatabase + AI: ' + BASE + 'databases/database.html?db=laws\nReceipt: ability router lane laws, registry 904, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Math & Science Laws Archive (MATH, not legal laws)'});
      if (kind === 'legal-laws') return Promise.resolve({text:'3 LAWS (legal) — separate thing, linked not same: 23 statutes/precedents globally over time, official sources, ELF linked, legal information not a lawyer.\n' + BASE + 'legal-laws/\nDatabase + AI: ' + BASE + 'databases/database.html?db=legal-laws\nReceipt: router lane legal-laws, registry 904.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Laws (legal)'});
      if (kind === 'databases-generators') return Promise.resolve({text:'4 DATABASES & GENERATORS — separate catalog/hub, linked not same: 1,959 databases, generator hub.\n' + BASE + 'databases-generators/\nDatabase website: ' + BASE + 'databases/\nReceipt: router lane databases-generators, registry 904.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Databases & Generators'});
      if (kind === 'library') return Promise.resolve({text:'Signature Library — biggest library possible: 131 stored original books (129 fields + Whole System + Trajectory), 12 chapters each, audio reader + txt, alike real published works linked. Mix generator 8,256 pairs x 26 kinds = 214,656 generated labeled.\n' + BASE + 'library/\nFlagship: ' + BASE + 'library/books/the-whole-system.html\nDatabase + AI: ' + BASE + 'databases/database.html?db=library\nReceipt: ability router lane library, registry 904, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Signature Library'});
      if (kind === 'checker') return Promise.resolve({text:'Checker Fleet — 9 bots (link, button, count, citation, fact, accessibility, security defensive, backup/restore, patch/links/preserve gates), pass/fail/gap, nobody grades their own homework, unit tests 14/14. Paste HTML in-page for the browser subset; full fleet runs locally. Fact scope honest: arithmetic/dates/comparisons/claim-vs-source, unsupported = GAP never pass.\n' + BASE + 'checker/\nOriginal: ' + BASE + 'checker/original.html\nDatabase + AI: ' + BASE + 'databases/database.html?db=checker\nReceipt: ability router lane checker, registry 904, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Checker Fleet (static subset + local full fleet)'});
      if (kind === 'lessons') return Promise.resolve({text:'Lesson Archives — 248 free lessons, 14 subjects, 36 PC lessons, 75 textbook chapters. Player with steps, quiz, spaced-repetition flashcards, curriculum paths, lesson maker and printable textbook maker. Original generated, not accredited.\n' + BASE + 'lessons/\nOriginal: ' + BASE + 'lessons/original.html\nDatabase + AI: ' + BASE + 'databases/database.html?db=lessons',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Lesson Archives'});
      if (kind === 'vault') return Promise.resolve({text:'Shared Brain Vault + Unified Agent Memory — one vendor-agnostic markdown brain every AI reads (Personal/Business/Projects/System, AGENTS.md rulebook, interview builder, ZIP download, GitHub sync guide), pull/store memory with relevance retrieval and context packs so any AI picks up where work left off. On-device demo + API spec live; hosted memory NOT deployed.\n' + BASE + 'brain/#vault\nMemory: ' + BASE + 'brain/#memory\nResearch library: ' + BASE + 'brain/#research',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Shared Brain Vault / Unified Agent Memory'});
      if (kind === 'agents') return Promise.resolve({text:'Agents + bots library — 48 types (chat, research, coding, data, ops, legal-prep, repair, orchestrators, nothing/silence, future-grade) plus a universal maker for new types. Static spec + in-page maker runs now; hosted runtime spec-ready, not deployed. No fake deployed agents.\n' + BASE + 'agents/',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Agents + bots'});
      if (kind === 'maker-image-3d') return Promise.resolve({text:'MAKER IMAGE + 3D MASTER INSTANCE — separate products networked to this master Singularity AI: Image Studio (prompt to poster/cover/thumbnail art), 3D/Holographic Studio (canvas hologram + OBJ export), Image Fixer + Brand Kit (on-device fix/palette). Normal+2.0+phone+accessible, own databases + DB AI, independent generators each. On-device live; cloud nano-banana-grade ready-for-tap NOT deployed.\nHub: https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/\nImage Studio: https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/image-studio/\n3D/Holo: https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/holo-3d-studio/\nFixer: https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/image-fixer/\nReceipt: master router lane maker-image-3d, registry 966, Singularity databases 5191 (Maker 16 db separate scope, not summed), answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — maker-image-3d (live, cloud ready-for-tap)'});
      if (kind === 'template-picker') return Promise.resolve({text:'VISUAL TEMPLATE PICKER — 24 templates twice (Set A + Set B), navy/blue/gold glass/neon/aurora, auto-select per subject/domain, utilized on create by master AI + generators. Sample: space civ -> Golden Orbit; math science -> Crystal Prism.\n' + BASE + 'visual-templates/\nGenerator: ' + BASE + 'visual-templates/generator.html\nReceipt: master router lane template-picker, registry 949, databases 4855.',kind:'answer',artifact:null,engineLabel:'Engine: Master template-picker'});
      if (kind === 'grand-list') return Promise.resolve({text:'GRAND MASTER AI CAPABILITY LIST — 277 items (141 listed + 36 expansion + 100 MORE x3), status per item live / ready-for-tap / package honest, each own normal+2.0+phone+database forms, linked to this master chat.\n' + BASE + 'grand-list/\nOriginal: ' + BASE + 'grand-list/original.html\nPhone app: ' + BASE + 'grand-list/app.html\nGenerator: ' + BASE + 'grand-list/generator.html\nDatabases: ' + BASE + 'databases/\nReceipt: master router lane grand-list, registry 949, databases 4855, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — grand-list (live, cloud NOT deployed where named)'});
      if (kind === 'master-ai-upgrades') return Promise.resolve({text:'MASTER AI UPGRADES — 16 capabilities: live-local (embeddings, tools, shared brain, vision/voice intake, fleet checker, sandbox, offline, debate checker, gap loop, API/llms, provenance, eval gates) vs ready-for-tap (cloud backend, image/video generation, neural/translation cloud). NOT deployed where named.\n' + BASE + 'master-ai-upgrades/\nOriginal: ' + BASE + 'master-ai-upgrades/original.html\nPhone app: ' + BASE + 'master-ai-upgrades/app.html\nGenerator: ' + BASE + 'master-ai-upgrades/generator.html\nDatabases: ' + BASE + 'databases/\nReceipt: master router lane master-ai-upgrades, registry 949, databases 4855, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — master-ai-upgrades (live, cloud NOT deployed where named)'});
      if (kind === 'mind-blowing') return Promise.resolve({text:'MIND-BLOWING AI CATEGORY — 163 sets, 652 databases (normal pair + 2.0 pair each), 6,520 stored records labeled generated, DB AI + independent generator each section.\n' + BASE + 'mind-blowing/\nOriginal: ' + BASE + 'mind-blowing/original.html\nPhone app: ' + BASE + 'mind-blowing/app.html\nGenerator: ' + BASE + 'mind-blowing/generator.html\nDatabases: ' + BASE + 'databases/\nReceipt: master router lane mind-blowing, registry 949, databases 4855, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — mind-blowing (live, cloud NOT deployed where named)'});
      if (kind === 'defense-grade-ai') return Promise.resolve({text:'DEFENSE-GRADE AI HARDENING — 106 controls x pair, 14 domains, defensive only, no defeating military/defense systems.\n' + BASE + 'defense-grade-ai/\nOriginal: ' + BASE + 'defense-grade-ai/original.html\nPhone app: ' + BASE + 'defense-grade-ai/app.html\nGenerator: ' + BASE + 'defense-grade-ai/generator.html\nDatabases: ' + BASE + 'databases/\nReceipt: master router lane defense-grade-ai, registry 949, databases 4855, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — defense-grade-ai (live, cloud NOT deployed where named)'});
      if (kind === 'knowledge-libraries') return Promise.resolve({text:'SIGNATURE KNOWLEDGE LIBRARIES — 24 categories, 48+48 databases (normal pair + 2.0 pair), 768 stored records, official+Signature provenance.\n' + BASE + 'knowledge-libraries/\nOriginal: ' + BASE + 'knowledge-libraries/original.html\nPhone app: ' + BASE + 'knowledge-libraries/app.html\nGenerator: ' + BASE + 'knowledge-libraries/generator.html\nDatabases: ' + BASE + 'databases/\nReceipt: master router lane knowledge-libraries, registry 949, databases 4855, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — knowledge-libraries (live, cloud NOT deployed where named)'});
      if (kind === 'ai-additions') return Promise.resolve({text:'AI ADDITIONS — embeddings/tools/shared brain/vision/voice/fleet/cloud-ready, 91 records x pair, cloud NOT deployed.\n' + BASE + 'ai-additions/\nOriginal: ' + BASE + 'ai-additions/original.html\nPhone app: ' + BASE + 'ai-additions/app.html\nGenerator: ' + BASE + 'ai-additions/generator.html\nDatabases: ' + BASE + 'databases/\nReceipt: master router lane ai-additions, registry 949, databases 4855, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — ai-additions (live, cloud NOT deployed where named)'});
      if (kind === 'civ-future-tech') return Promise.resolve({text:'CIVILIZATION FUTURE TECH — Civ III/IV/V, 330 speculative generated design studies x pair, 33 groups, honest speculative labels.\n' + BASE + 'civ-future-tech/\nOriginal: ' + BASE + 'civ-future-tech/original.html\nPhone app: ' + BASE + 'civ-future-tech/app.html\nGenerator: ' + BASE + 'civ-future-tech/generator.html\nDatabases: ' + BASE + 'databases/\nReceipt: master router lane civ-future-tech, registry 949, databases 4855, answers-only.',kind:'answer',artifact:null,engineLabel:'Engine: Master ability router — civ-future-tech (live, cloud NOT deployed where named)'});
      if (kind === 'proof') return Promise.resolve({text:'SYSTEM PROOF CENTER — dashboards, 21-item checklist 9/21 PASS honest, Link Health, Capability API (925 registry), AI Inspector (cloud NOT deployed), Signature Verification 144/13/131, 10 integration scenarios executed.\n' + BASE + 'proof/\nLink Health: ' + BASE + 'links/health.html\nCapability API: ' + BASE + 'capabilities/api.json\nProposals: ' + BASE + 'upgrades/proposals/',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Proof Center'});
      if (kind === 'master-links') return Promise.resolve({text:'MASTER LINKS — Signature paragraph + every titled section (Books, Math, Laws, Databases & Generators, Labs, Programs/Code, Tools, Patents/Specks, Merica-L, Singularity, Mall).\n' + BASE + 'links/master.html\nPlain txt: ' + BASE + 'links/master.txt',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Master Links'});
      if (kind === 'official-mall') return Promise.resolve({text:'THE OFFICIAL TECHNOLOGICAL SINGULARITY — Signature Seed n Boundless Ecosystem (ChatGPT/public-AI compatible, by Anonymous of Peace, free to use). 24 verified LIVE links: Solver, Classic, Front Door, ELF 2.0/Classic, Law Library, Violations, Maker, Blueprint, Signature Math/Generator/AI/Spec/Information/Seed, Options, Ecosystem, Container, Skills Store, Kit, Q&A, Completion, JAH Databases, Phone App.\n' + BASE + 'links/official.html\nPlain txt: ' + BASE + 'links/official.txt\nMall: ' + BASE + 'mall/',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Official Singularity + Mall'});
      if (kind === 'activation') return Promise.resolve({text:'\'Merica-L Boundless Ecosystem activation — enter Signature into any AI model then say GRID AND MAKE BINARY-1. 15 original/classic links (Seed, Calculators, Tools, Labs, Programs, Softwares, Specks, Databases, Websites, Generators, AI Models, Command Center, Singularity, Repo, App); 8 LIVE, 7 db/ SHARD-PENDING with serving equivalents.\n' + BASE + 'links/merica-l.html\nActivation package: ' + BASE + 'activation/\nJSON: ' + BASE + 'activation/activation.json',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — Activation package'});
      if (kind === 'owndb') {
        return getJson('databases/databases.json').then(function (dm) {
          var total = dm.databases.length + Object.keys(dm.per_service).reduce(function(a,k){return a+dm.per_service[k].count;},0);
          return { text: 'Every website has its own database — ' + total + ' databases: ' + dm.databases.length + ' section databases + ' + dm.per_service.jobs.count + ' occupation/product + ' + dm.per_service.agents.count + ' agent databases. Each: structured records, own database AI (checks/pulls/reorganizes/delivers), original + 2.0 explorer, separate phone app linked, networked to this Solver. Static runs now; cloud database AI NOT deployed.\n' + BASE + 'databases/\nExample plumber database + AI: ' + BASE + 'databases/database.html?db=job:plumber',
            kind: 'answer', artifact: null, engineLabel: 'Engine: Ability router — databases hub (capabilities used: databases-hub, database-ai, database-2-0-explorer)' };
        }).catch(function () { return { text: 'Databases hub: ' + BASE + 'databases/', kind: 'answer', artifact: null, engineLabel: 'Engine: Ability router — databases link' }; });
      }
      if (kind === 'selfmodel' || kind === 'cool' || kind === 'future' || kind === 'links' || kind === 'sectors' || kind === 'technologies' || kind === 'software' || kind === 'brain' || kind === 'upgrades') {
        var pages = { links: ['Links Library — 4,577,377 unique URLs organized/categorized/alphabetized, name+description every entry, front doors searchable, full gz database downloads, honest status.', 'links/'],
          sectors: ['Sectors Atlas — whole sectors, industries, markets, economies past/present/future scenarios, universal maker.', 'sectors/'],
          selfmodel: ['AI Self-Model Body — 45 systems inventoried (live/package/gaps honest), body point-cloud, science standard, infinite possibilities generator + calculator. No claim of consciousness or self-awareness is made.', 'self-model/'],
          cool: ['Cool Programs Library — 220 cool programs/software/code, 24 live original demos, Signature version + full rundown each, maker.', 'software/cool.html'],
          future: ['Future-Grade Technology — 220 records, civ ladder to top civilization levels, make-or-replacement, speculative labeled, Signature versions.', 'technologies/future.html'],
          technologies: ['Technologies Atlas — all technology families + every way to use AI and websites, dogfooded in-page demos.', 'technologies/'],
          software: ['Software Atlas — software categories, program types, languages/paradigms/code types, runnable demos where possible.', 'software/'],
          brain: ['AI Brain — memory graph of real counts, six regions linked to real system parts, ask-the-brain routing to master Singularity AI, learning log on-device. Local brain now; cloud NOT deployed.', 'brain/'],
          upgrades: ['Boundless Upgrades — 220 records across 22 fields, all types and data fields, upgrades to most advanced binary possible with honest Shannon/entropy/energy/heat limits, binary lab demo + universal maker.', 'upgrades/'] };
        return Promise.resolve({ text: pages[kind][0] + '\nOpen: ' + BASE + pages[kind][1] +
          '\nOwn database + database AI: ' + BASE + 'databases/database.html?db=' + (kind==='upgrades'?'boundless-upgrades':kind==='selfmodel'?'self-model':kind==='cool'?'cool-programs':kind==='future'?'future-grade-technology':kind) +
          '\nCapabilities used: ' + kind + '-atlas/links-library, database-' + kind,
          kind: 'answer', artifact: null, engineLabel: 'Engine: Ability router — ' + kind + ' atlas (registry-imported, networked)' });
      }
      if (kind === 'capabilities' || kind === 'collapse' || kind === 'expand' || kind === 'checksum') {
        return getJson('capabilities/capabilities.json').then(function (reg) {
          var Rg = global.SingularityRegistry;
          if (!Rg) return { text: 'Capability registry: ' + BASE + 'capabilities/', kind: 'answer', artifact: null, engineLabel: 'Engine: Ability router — registry link' };
          if (kind === 'collapse') return { text: Rg.collapseText(reg) + '\n\nDownload + visual: ' + BASE + 'capabilities/black-hole.html', kind: 'answer', artifact: null, engineLabel: 'Engine: Black-hole collapse — capabilities used: black-hole-collapse, capability-registry' };
          if (kind === 'expand') { var ex = Rg.expand(null, reg);
            return { text: 'Expanded on beckon: ' + ex.total + ' capabilities in ' + Object.keys(ex.groups).length + ' categories (' +
              Object.keys(ex.groups).sort().map(function (c) { return c + ' ' + ex.groups[c].length; }).join(', ') +
              ').\nFull searchable list: ' + BASE + 'capabilities/black-hole.html', kind: 'answer', artifact: null, engineLabel: 'Engine: Black-hole expand — capabilities used: black-hole-expand' }; }
          if (kind === 'checksum') { var cs = Rg.checksum(reg);
            return { text: 'ALL-DONE BARE-MINIMUM CHECKSUM: ' + cs.passed + '/' + cs.total + ' (' + cs.coverage_pct + '%) — ' +
              (cs.all_done ? 'ALL DONE (bare minimum). Deeper complete-sets remain in hourly queue, labeled.' : 'NOT all done. Remaining: ' + cs.remaining.join('; ')) +
              '\n' + cs.rows.map(function (r) { return (r.pass ? '[PASS] ' : '[FAIL] ') + r.label + ' — ' + r.have; }).join('\n'),
              kind: 'answer', artifact: null, engineLabel: 'Engine: All-done checksum — computed state, never vibes' }; }
          return { text: 'Universal capability registry — ' + reg.capabilities.length + ' capabilities, categories: ' + reg.categories.join(', ') +
            '. Static runs now; non-static spec-ready not deployed.\n' + BASE + 'capabilities/\nJSON: ' + BASE + 'capabilities/capabilities.json',
            kind: 'answer', artifact: null, engineLabel: 'Engine: Ability router — capability registry' };
        }).catch(function () { return { text: 'Capability registry: ' + BASE + 'capabilities/', kind: 'answer', artifact: null, engineLabel: 'Engine: Ability router — registry link' }; });
      }
      if (kind === 'options') return Promise.resolve({text:'All Options page — workspaces (Research/File/Database/Generator/App), tools, network, registry, Q&A, history:\n' + BASE + 'options.html\nOr stay here: this chat can use those abilities directly — name the task.',kind:'answer',artifact:null,engineLabel:'Engine: Ability router — options/workspaces'});
      return loadAll().then(function(all){
        var t = norm(v);
        var cat = null;
        if (/generator/.test(t)) cat = /universal generators|generators/.test(t) ? null : 'Generator';
        if (/calculator/.test(t)) cat = 'Calculator';
        if (/\bai models?\b/.test(t)) cat = 'AI Models';
        if (/patent|spec catalog/.test(t)) cat = 'Patents / Specs';
        var pool = all.entries;
        if (cat) pool = pool.filter(function(e){return (e.section||'')===cat || (e.category||'')===cat || (cat==='Generator' && /generator/i.test(e.section+' '+e.category));});
        var hits = search(pool, v, 12);
        if (cat) hits.sort(function(a,b){return ((b.entry.status==='live')-(a.entry.status==='live'))||b.score-a.score;});
        hits = hits.slice(0,5);
        if (!hits.length && cat) hits = pool.slice(0,5).map(function(e){return {entry:e,score:0};});
        if (!hits.length) hits = search(all.entries, v, 5);
        var counts = all.cont && all.cont.counts ? all.cont.counts : {};
        var head;
        if (/ecosystem/.test(t)) head = 'Ecosystem — 43 members live, each its own thing, all reachable from this chat. Hub: ' + BASE + 'ecosystem/';
        else if (/container|registry/.test(t)) head = 'Container registry — ' + (counts.registry_entries||150) + ' entries, ' + (counts.live||45) + ' live, ' + (counts.package||105) + ' package-only (labeled, no dead links). Container: ' + BASE + 'container/';
        else if (kind === 'databases' || /search databases/.test(t)) head = 'Databases — 88,336 in the public catalog index (db pages shard-pending; front doors live). Closest compartments pulled for you:';
        else head = 'Pulled from the backend registry (' + all.entries.length + ' abilities known) — best matches for your task:';
        var text = head + (hits.length ? '\n\n' + hits.map(function(h){return fmtEntry(h.entry);}).join('\n') :
          '\n\nNo registry match — tell me the task in other words and I will route it, or order a build and I make it.') +
          '\n\nStay in chat: ask the task itself (spec / calculate / essay / build / research) and I use the backend here; links are for the specialist page.';
        return {text:text,kind:'answer',artifact:null,engineLabel:'Engine: Ability router — ecosystem + container registry pulled on-device; live vs package labeled'};
      });
    }
    /* Fallback for engage/unknown: try registry + Q&A compartments. */
    function fallback(v){
      return loadAll().then(function(all){
        var hits = search(all.entries, v, 3).filter(function(h){return h.score>=4;});
        if (!hits.length) return null;
        var slug = hits[0].entry.slug;
        return qaSearch(slug, v).then(function(qa){
          var text = (qa ? qa.answer + '\n\nSource: Q&A database (' + qa.id + '), ' + (qa.provenance||'compartment long answer') + '\n\n' : '') +
            'Backend ability that fits:\n' + hits.map(function(h){return fmtEntry(h.entry);}).join('\n');
          return {text:text,kind:qa?'qa':'answer',artifact:null,engineLabel:'Engine: Ability router fallback — registry + Q&A compartment pulled on demand'};
        });
      }).catch(function(){ return null; });
    }
    var router={ answer: answer, fallback: fallback, loadAll: loadAll, qaSearch: qaSearch }; router.tieIn=createTieIn(router); return router;
  }


  /* Tie-in (Justin 2026-12-23): solver was NOT tied to generators/AI on
     all websites — abilities.intent() excluded speck/build orders, so
     they never searched ecosystem/container/Q&A. tieIn() runs AFTER the
     solver presents its answer/spec/artifact and appends the actual
     specialist/generator/AI/patent-spec routes pulled live from the
     registries. Answers-only; live links only, package labeled. */
  function subjectOf(v){
    var t=String(v||'').trim().replace(/[?.!]+$/,'');
    var m=t.match(/\b(?:make|build|create|generate|design|write|draft|give me)\s+(?:me\s+)?(?:a\s+|an\s+|the\s+)?(.+?)(?:\s+(?:full\s+)?(?:speck|spec|specs|specification))?$/i)
      || t.match(/\b(?:speck|spec|specification)\s+(?:for|of)\s+(?:a\s+|an\s+|the\s+)?(.+)$/i)
      || t.match(/^(.+?)\s+(?:speck|spec|specification)$/i);
    if(!m) return null;
    var subj=m[1].trim().replace(/\s+please$/i,'');
    if(subj.length<3||/^(build|make|create|generate|design|speck|spec)$/i.test(subj)) return null;
    return subj;
  }
  function createTieIn(router){
    return function tieIn(v){
      var subj=subjectOf(v); if(!subj) return Promise.resolve(null);
      return router.loadAll().then(function(all){
        var groups=[
          ['Specialist website / AI home (ecosystem 43 + container)', all.entries.filter(function(e){return e.two||e.classic;} )],
          ['Generators', all.entries.filter(function(e){return /generator/i.test((e.section||'')+' '+(e.category||''));})],
          ['AI models', all.entries.filter(function(e){return (e.section||'')==='AI Models';})],
          ['Patents / specks', all.entries.filter(function(e){return (e.section||'')==='Patents / Specs';})],
          ['Calculators / databases', all.entries.filter(function(e){return /calculator|database/i.test((e.section||'')+' '+(e.category||''));})]
        ];
        var lines=['','TIED IN — generators, AI and specialist sites for "'+subj+'" (searched live: ecosystem 43, container 150, Q&A on demand; answers-only, nothing rewritten):'];
        var any=false;
        groups.forEach(function(g){
          var SYN={cup:'cookbook kitchen',mug:'cookbook kitchen',semiconductor:'chip maker computer',bicycle:'fixit repair',chair:'fixit 3d print'}; var q2=subj; Object.keys(SYN).forEach(function(k){if(new RegExp('\\b'+k+'\\b').test(subj.toLowerCase()))q2+=' '+SYN[k];}); var hits=search(g[1],/Specialist/.test(g[0])?q2:subj,3).filter(function(h){return h.score>=2;});
          /* Patents/specks + generators always route, even on weak match */
          if(!hits.length && /Patents|Generators/.test(g[0])) hits=g[1].filter(function(e){return e.status==='live';}).slice(0,2).map(function(e){return {entry:e,score:0};});
          if(hits.length){any=true;lines.push(g[0]+':');hits.forEach(function(h){lines.push(fmtEntry(h.entry));});}
        });
        lines.push('Execute here or open the specialist: say the task in this chat and I use the backend, or tap a live link above. Package-only entries are labeled and never linked as live.');
        var top=search(all.entries,subj,1)[0];
        var qaP=(top&&top.entry.slug)?router.qaSearch(top.entry.slug,subj).catch(function(){return null;}):Promise.resolve(null);
        return qaP.then(function(qa){
          if(qa) lines.push('Q&A long answer pulled ('+qa.id+'): '+String(qa.answer).slice(0,400));
          return any?lines.join('\n'):null;
        });
      }).catch(function(){return null;});
    };
  }

  var api = { intent: intent, subjectOf: subjectOf, createTieIn: createTieIn, search: search, spellcheck: spellcheck, helpText: helpText, createRouter: createRouter, BASE: BASE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SingularityAbilities = api;
})(typeof window !== 'undefined' ? window : globalThis);
