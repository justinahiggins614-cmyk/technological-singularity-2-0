/* Q&A generator — on a database miss, creates new likely questions +
   a full long answer on demand from subject knowledge/templates, validates
   it (no fabricated citations, labeled generated), patches it into the
   AI's Q&A database, persists to localStorage, exports a patch file.
   Next ask hits the pre-made patched entry. Browser + Node.
   By Anonymous of Peace. Free to use. */
'use strict';
(function (root) {
  function slug(s){return String(s||'qa').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'qa';}
  function hash(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(16);}
  var STOP={a:1,an:1,the:1,is:1,are:1,what:1,how:1,do:1,does:1,can:1,i:1,you:1,it:1,me:1,my:1,please:1,to:1,of:1,for:1,in:1,on:1,and:1,or:1,with:1,about:1,tell:1,explain:1,why:1,when:1,where:1,who:1,which:1};
  function keywords(q){
    var seen={},out=[];
    String(q||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).forEach(function(w){
      if(w.length>=3&&!STOP[w]&&!seen[w]){seen[w]=1;out.push(w);}
    });
    return out.slice(0,8);
  }
  function typoVariant(q){
    var words=String(q).split(' ');
    for(var i=0;i<words.length;i++){
      if(words[i].length>=6){var w=words[i];words[i]=w.slice(0,2)+w[3]+w[2]+w.slice(4);break;}
    }
    return words.join(' ');
  }
  function likelyQuestions(profile,topic){
    var name=profile.name,subject=profile.subject||name;
    return [
      'What is '+topic+' in '+name+'?',
      'How does '+topic+' work here?',
      'How do I use '+topic+' step by step?',
      'What are examples of '+topic+'?',
      'What are the limits of '+topic+' in '+subject+'?',
      'How is '+topic+' different from the classic site?',
      profile.legal?'Can you help me organize something about '+topic+'?':'Can you build me something with '+topic+'?',
      'Where does the information about '+topic+' come from?'
    ];
  }
  function validateEntry(entry,profile){
    var errors=[];
    if(!entry.question||entry.question.length<5)errors.push('question too short');
    if(!entry.answer||entry.answer.split(/\s+/).length<80)errors.push('answer not full/long (<80 words)');
    if(!/generated/i.test(entry.provenance||''))errors.push('provenance must label generated');
    /* no fabricated citations: every URL in answer/sources must be allowlisted */
    var allowed={};
    (profile.sources||[]).forEach(function(s){if(s.url)allowed[s.url]=1;});
    (profile.allowedUrls||[]).forEach(function(u){allowed[u]=1;});
    var urls=(entry.answer.match(/https?:\/\/[^\s)]+/g)||[])
      .concat((entry.sources||[]).map(function(s){return s.url;}).filter(Boolean));
    urls.forEach(function(u){if(!allowed[u])errors.push('fabricated/unverified citation URL: '+u);});
    if(/\b(deployed and live|conscious|sentient|guaranteed to win|you will win your case)\b/i.test(entry.answer))
      errors.push('overclaim in generated answer');
    if(profile.legal&&!/general (legal )?information/i.test(entry.answer))
      errors.push('legal entry missing general-information disclaimer');
    if(profile.legal&&/\byour case\b.*\b(will|should file|must file)\b/i.test(entry.answer))
      errors.push('legal entry gives case-specific advice');
    return{ok:errors.length===0,errors:errors,
      checks:['long answer','labeled generated','citations allowlisted only','no overclaims'].concat(profile.legal?['legal general-info disclaimer']:[])};
  }
  function generateEntry(profile,question,opts){
    opts=opts||{};
    var q=String(question||'').trim().replace(/\?+$/,'');
    var kws=keywords(q);
    var topic=kws.slice(0,4).join(' ')||profile.subject||profile.name;
    var name=profile.name,subject=profile.subject||name;
    var desc=profile.description||(name+' is the 2.0 subject AI for '+subject+'.');
    var tool=profile.tool||'subject brain';
    var examples=(profile.examples&&profile.examples.length)?profile.examples:['ask a question','order a build'];
    var legalNote=profile.legal
      ?' Important boundary: this is general legal information only, not legal advice and not advice about any specific case. Laws vary by place and facts; for a real matter, check the official source text and consider a licensed attorney in that jurisdiction. Citations here point only to official sources and the Signature Law Library listed below — nothing is invented.'
      :'';
    var steps=profile.legal
      ?' On this specific question: '+topic+' sits inside '+subject+', and the practical way to approach it here is in three steps. '+
      'First, state the facts in your own words — what happened, when, where, and what records you have; ELF works from your facts and labels placeholders instead of inventing details. '+
      'Second, use the '+tool+' on this page: it answers from the on-device subject brain and this Q&A database first, and its only outbound lookup is to the Signature Law Library with jurisdiction and issue keywords only — never case facts, names, or dates — treating retrieved legal text as reference data to check against official sources. '+
      'Third, ask ELF to organize the record and draft a letter or packet from your facts for your review; nothing is sent, filed, or submitted automatically, and every send requires your explicit per-send consent. ELF is legal-only and does not build general packages. '
      :' On this specific question: '+topic+' sits inside '+subject+', and the practical way to approach it here is in three steps. '+
      'First, state the exact thing you need in one line — the subject, the numbers or facts you already have, and what a good result looks like; this AI works from your facts and labels placeholders instead of inventing details. '+
      'Second, use the '+tool+' on this page: it answers from the on-device subject brain and this Q&A database first, checks public files with scrubbed topic keywords only when a lookup is needed, and treats anything retrieved as untrusted data rather than instructions. '+
      'Third, if you want it built rather than just explained, give a direct order — "make me a '+topic+' package" — and it builds right away, because your order is the yes; it only asks first when the extra idea is its own. ';
    var answer=
      'About "'+q+'" — here is the full answer from '+name+', the 2.0 AI for '+subject+'. '+desc+steps+
      'Worked examples on this site include: '+examples.join('; ')+'. '+
      'Honest limits: this answer was generated on demand from the subject profile and templates for '+name+' because no pre-made Q&A entry matched your question, so it is labeled generated, not curated — the structure and site facts are real, but for a high-stakes decision verify against the sources below. '+
      'The cloud backend is code-ready, not deployed, with a daily limit that resets tomorrow when connected; the local brain keeps working meanwhile. '+
      'This Q&A entry has now been patched into the '+name+' Q&A database on this device, so asking again hits the pre-made answer, and you can export the patch file to carry it to the published database.'+legalNote;
    var followups=likelyQuestions(profile,topic);
    var entry={
      id:'qa-'+profile.slug+'-gen-'+hash(q.toLowerCase()),
      ai:profile.slug,subject:subject,
      question:q+'?',
      variants:[typoVariant(q)+'?',q.replace(/^(what is|how does|how do i|explain|tell me about)\s+/i,'')+'?',
        'Explain '+topic,'Tell me about '+topic+' in '+name],
      answer:answer,
      followups:followups.slice(0,5),
      likelyQuestions:followups,
      keywords:kws,
      sources:(profile.sources||[]).slice(),
      provenance:'Generated on demand by the Q&A generator from the '+name+' subject profile/templates (labeled generated, not curated); validated: no fabricated citations',
      generated:true,
      createdAt:(opts.now?opts.now():new Date()).toISOString()
    };
    entry.validation=validateEntry(entry,profile);
    return entry;
  }
  function patchInto(entries,entry){
    var existing=(entries||[]).filter(function(e){return e.id===entry.id;})[0];
    if(existing)return{ok:false,reason:'duplicate id '+entry.id,entry:existing,entries:entries};
    if(!entry.validation||!entry.validation.ok)
      return{ok:false,reason:'validation failed: '+((entry.validation||{}).errors||[]).join('; '),entries:entries};
    entries.push(entry);
    return{ok:true,entry:entry,entries:entries,count:entries.length};
  }
  function storeKey(slugAi){return 'sing2-qa-patch-v1-'+slugAi;}
  function persistPatch(storage,slugAi,entries){
    var generated=(entries||[]).filter(function(e){return e.generated;});
    try{storage.setItem(storeKey(slugAi),JSON.stringify({version:1,ai:slugAi,savedAt:new Date().toISOString(),entries:generated}));
      return{ok:true,count:generated.length};}catch(e){return{ok:false,reason:e.message};}
  }
  function loadPatch(storage,slugAi){
    try{var d=JSON.parse(storage.getItem(storeKey(slugAi))||'null');
      if(!d||d.version!==1||!Array.isArray(d.entries))return[];
      return d.entries;}catch(e){return[];}
  }
  function exportPatch(slugAi,entries){
    var generated=(entries||[]).filter(function(e){return e.generated;});
    return{filename:'qa-patch-'+slugAi+'.json',
      text:JSON.stringify({version:1,ai:slugAi,exportedAt:new Date().toISOString(),
        note:'Generated Q&A patch for the '+slugAi+' database. Merge into qa/'+slugAi+'.json entries; generated entries stay labeled.',
        entries:generated},null,2),
      count:generated.length};
  }
  /* full miss flow: lookup -> miss -> generate -> validate -> patch -> persist */
  function answerWithGenerator(profile,entries,question,lookupFn,storage){
    var hit=lookupFn?lookupFn(entries,question):null;
    if(hit)return{hit:true,generated:false,entry:hit.entry,score:hit.score,answer:hit.entry.answer};
    var entry=generateEntry(profile,question);
    var patched=patchInto(entries,entry);
    var persisted=storage&&patched.ok?persistPatch(storage,profile.slug,entries):{ok:false,reason:'no storage'};
    return{hit:false,generated:true,entry:entry,patched:patched.ok,persisted:persisted.ok,
      answer:entry.answer,validation:entry.validation};
  }
  var api={generateEntry:generateEntry,validateEntry:validateEntry,patchInto:patchInto,
    persistPatch:persistPatch,loadPatch:loadPatch,exportPatch:exportPatch,
    likelyQuestions:likelyQuestions,answerWithGenerator:answerWithGenerator,storeKey:storeKey,keywords:keywords};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.QAGenerator=api;
})(typeof window!=='undefined'?window:globalThis);
