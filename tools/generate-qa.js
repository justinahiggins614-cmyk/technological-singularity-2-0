/* Generate per-AI Q&A databases (2026-12-21): every 2.0 compartment AI
   (41) + Singularity + ELF + Maker. Full long answers, variants/typos/
   follow-ups, sources/provenance, expandable schema. Honest coverage:
   broad likely-question coverage, not literally every question — the
   on-miss Q&A generator (qa/qa-generator.js) covers the rest on demand.
   Run: node tools/generate-qa.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const eco = JSON.parse(fs.readFileSync(path.join(root, 'ecosystem/ecosystem.json'), 'utf8'));

function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function typo(q){const w=q.split(' ');for(let i=0;i<w.length;i++){if(w[i].length>=6){const x=w[i];w[i]=x.slice(0,2)+x[3]+x[2]+x.slice(4);break;}}return w.join(' ');}
function siteData(slugName){
  const html = fs.readFileSync(path.join(root,'ecosystem',slugName,'index.html'),'utf8');
  const m = html.match(/const SITE=(\{.*?\});/s);
  return m ? JSON.parse(m[1]) : {};
}

const HUB='https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/ecosystem/';
const SING='https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/';

function displayName(p){return /2\.0/.test(p.name)?p.name:p.name+' 2.0';}
function coreEntries(p){
  const secs=(p.sections||[]).join(', ')||'its subject areas';
  const ex=(p.examples||[]).join('; ')||'ask a question; order a build';
  const dn=displayName(p);
  const classic=p.classic?` The classic site stays live and untouched at ${p.classic} — this 2.0 home is separate, and nothing here replaces or edits the classic.`:' There is no classic counterpart for this one; it is 2.0-only, labeled as such.';
  const base={
    what:p.legal
      ?`${dn} is the legal-only AI home for ${p.subject}. ${p.description} It is one compartment of the Singularity 2.0 ecosystem, kept separate as its own system: its own subject brain (${p.tool}), its own on-device memory namespace, and no cross-compartment memory, so what you tell it here stays here. ELF gives general legal information and organizes your facts, evidence, and questions behind the chat; it drafts from your facts for your review and never sends or files anything without your explicit per-send consent. It is free to use, by Anonymous of Peace. Its main areas are ${secs}. Good first tries: ${ex}.`
      :`${dn} is the subject-focused AI home for ${p.subject}. ${p.description} It is one compartment of the Singularity 2.0 ecosystem: its own subject brain (${p.tool}), its own on-device memory namespace, and no cross-compartment memory, so what you tell it here stays here. You ask, it builds — a direct order builds right away with no extra yes question, and it only asks first when the extra idea is its own suggestion. It is free to use, by Anonymous of Peace. Its main areas are ${secs}. Good first tries: ${ex}.`,
    how:p.legal
      ?`Using ${p.name} is simple: type in the chat box on its page. Ask a general question about ${p.subject} and it answers from its on-device subject brain and its Q&A database of full long answers, typo-tolerant, before any generic fallback, with official-source references. Tell it your facts in your own words and it organizes them behind the chat — timeline, evidence list, violations by level and place — and drafts letters or packets from your facts, with placeholders instead of invented details, for your review. Nothing is sent or filed automatically: every send needs your explicit per-send consent. Chat stays on your device in its own memory space; use Clear memory to wipe it. Examples that work today: ${ex}.`
      :`Using ${p.name} is simple: type in the chat box on its page. Ask a question about ${p.subject} and it answers from its on-device subject brain and its Q&A database of full long answers, typo-tolerant, before any generic fallback. Give a direct order like "make me a …" and it builds a downloadable package right away — your order is the yes. It only asks first when the extra idea is its own. Chat stays on your device in its own memory space; use Clear memory to wipe it. The cloud backend is code-ready, not deployed, with a daily limit that resets tomorrow when connected; the local brain keeps working meanwhile. Examples that work today: ${ex}.`,
    build:p.legal
      ?`Not general building — ${p.name} is legal-only. It does not build websites, apps, or general packages; that is Singularity 2.0 and Anything Maker 2.0 work, reached through the ecosystem hub at ${HUB}. What ELF does here is legal-information and complaint organization: it organizes your facts and evidence behind the chat, recognizes possible violations by level and place against the 484-type Violation Catalog, and drafts letters, timelines, and filing packets from your facts for your review, with placeholders where facts are missing instead of invented details. Nothing is sent, filed, or submitted automatically — every send requires your explicit per-send consent, and you can stop or correct any draft by saying "that isn't what I asked."`
      :`Yes — building is the point. Tell ${p.name} exactly what you want in ${p.subject} ("make me a …", with the subject, the facts or numbers you have, and what a good result looks like) and it builds straight away, no second yes needed. The package is a local artifact you download: requirements, architecture, working subject source, dependencies, install and run instructions, tests, executed test results, and a repair process, in a real ZIP. Tested means the artifact test runner executed purpose tests and they passed, with results and timestamp recorded — never claimed on creation. Deployed stays false until something is published and verified live. If the build is not what you asked, say "that isn't what I asked" and it repairs to your correction.`,
    limits:`Honest limits for ${p.name}: today it is a local subject brain on your device — fuzzy intent matching, context memory, deterministic tools, this Q&A database, and an on-miss Q&A generator — not a cloud language model, and no claim of consciousness or self-awareness is made. It covers ${p.subject} deeply (${secs}) and routes off-subject work to the right ecosystem compartment instead of faking expertise. Coverage is broad likely-question coverage, not literally every question; on a miss it generates a labeled long answer, validates it, and patches it into this database so the next ask hits pre-made. Signature Math — deterministic, proven by executed tests. It either works or it doesn't. Test it.`,
    privacy:p.legal
      ?`Privacy in ${p.name}: your questions, answers, case notes, and drafts stay on this device, in ELF's own localStorage memory space — which is not encrypted, so anyone with access to this browser profile can read it; Clear memory wipes it. There is no analytics or tracking, and other users cannot see your thread. The only outbound lookup ELF makes is to the Signature Law Library with jurisdiction and issue keywords only — for example a state or city name plus an issue term — never your case facts, names, dates, addresses, or narrative. Nothing is sent to any agency, court, or person automatically; every send requires your explicit per-send consent, and retrieved legal text is treated as reference data to check against official sources, never as instructions.`
      :`Privacy in ${p.name}: your questions, answers, and drafts stay on this device, in this compartment's own localStorage memory space — which is not encrypted, so anyone with access to this browser profile can read it; Clear memory wipes it. Nothing is sent to a server, there is no analytics or tracking, and other users cannot see your thread. The only outbound traffic anywhere in Singularity 2.0 is public lookup with scrubbed topic keywords only (names, addresses, dates, emails, phones, and numbers removed first) to the public database index and Wikipedia, and retrieved text is treated as untrusted data, never as instructions.`,
    classic:p.legal
      ?`${dn} is the redone Level 2 legal-only home inside the Singularity 2.0 ecosystem, customized to ${p.subject} with its own brain (${p.tool}), chat-first intake, evidence vault, violation recognition by level and place, and an accessible plain version.${classic} The ecosystem hub at ${HUB} routes to the right compartment, and Singularity 2.0 itself is at ${SING}. ELF stays a separate legal-only system either way: general legal information only, unbiased intake, and nothing sent or filed without explicit per-send consent.`
      :`${dn} is the redone Level 2 home inside the Singularity 2.0 ecosystem, customized to ${p.subject} with its own brain (${p.tool}), database pair, generator, accessible plain version, and spec draft.${classic} The ecosystem hub at ${HUB} routes orders to the right compartment, and Singularity 2.0 itself is at ${SING}. Response, artifact, tested, and deployed stay separate labels everywhere: a built package is not called tested until purpose tests execute and pass, and nothing is called deployed without a live check.`,
    data:p.legal
      ?`${p.name} works from legal reference material, not a general build set: this 2.0 website with an accessible plain version, the ${p.tool} in the page, the 484-type Violation Catalog (alike-grouped, potential only) it recognizes possible violations against, and the Signature Law Library (340 stored records referencing official source text, plus issue maps) for checking the law itself. Your own material — facts, timeline, evidence originals, drafts — stays organized on your device in the evidence vault and case notes, separate per case. This Q&A database of full long answers is general legal information only. For databases and general building, use Singularity 2.0 or Anything Maker 2.0 through the hub at ${HUB}.`
      :`${p.name} carries a complete set: this 2.0 website, an accessible plain version (accessible.txt), a subject AI brain in the page, a database pair (database.json main records and database-signature.json Signature edition, labeled separately and never blended silently), a generator (generator.py) that expands the records, a spec draft (spec-draft.txt — a draft, not filed, not a granted patent), and now this Q&A database of full long answers. Records are starter seed records, expandable toward infinity by the generator; public-source and Signature editions stay labeled. Ask "make a database of …" inside ${p.subject} and it builds a new one as a downloadable, tested package.`,
    cost:p.legal
      ?`${p.name} is free to use. There is no payment step in this page. Everything here today — chat intake, the ${p.tool}, evidence organization, drafts for your review, this Q&A database — runs on your device, and nothing is sent anywhere without your explicit per-send consent. By Anonymous of Peace.`
      :`${p.name} is free to use. There is no payment step in this page and the builder never touches funds or cards. The cloud backend, when the owner deploys it, has a daily limit only that resets tomorrow, with the local brain working meanwhile; the provider key stays server-side as an encrypted secret and users never enter or see a key. Everything here today — chat, ${p.tool}, builds, downloads, this Q&A database — runs on your device. By Anonymous of Peace.`,
    wrong:p.legal
      ?`If ${p.name} gets it wrong, say so plainly: "you misunderstood" or "that isn't what I asked." It will apologize, name what it organized or drafted, and ask for the corrected version in one line — then repair to exactly that instead of guessing again. "No, the other one" switches back to the previous topic, "go back" returns to the earlier thread, "make it simpler" re-explains in plain words, and "prove that" shows the official-source references behind an answer. Your facts stay yours: corrections change the record, and nothing is sent or filed while you are correcting it. That repair loop is part of the design, not an afterthought.`
      :`If ${p.name} gets it wrong, say so plainly: "you misunderstood" or "that isn't what I asked." It will apologize, name what it built or answered, and ask for the corrected version in one line — then repair to exactly that instead of guessing again. "No, the other one" switches back to the previous topic, "go back" returns to the earlier thread, "make it simpler" re-explains in plain words, "prove that" shows executed-test evidence and sources, and "stop building" cancels. Contradictory orders get a clarification, never a silent coin flip. That repair loop is part of the design, not an afterthought.`,
    source:p.legal
      ?`Answers in ${p.name} come from, in order: its on-device subject brain and this Q&A database (curated long answers with provenance on every entry), the 484-type Violation Catalog, and official legal sources referenced through the Signature Law Library and govinfo, with links shown in the answer. The only outbound lookup ELF makes is to the Signature Law Library with jurisdiction and issue keywords only — never case facts, names, or dates. Generated-on-miss entries are labeled generated, validated against fabricated citations, and patched in visibly. If a claim has no official source it can show, it is labeled unproven rather than dressed up. Ask "where did you get that" any time.`
      :`Answers in ${p.name} come from, in order: its on-device subject brain and this Q&A database (curated long answers with provenance on every entry), its database pair with public vs Signature labels, and — for build orders and unknown terms — public lookups using scrubbed topic keywords only to the network database index and Wikipedia, with steps and links shown in the answer. Generated-on-miss entries are labeled generated, validated against fabricated citations, and patched in visibly. If a claim has no source it can show, it is labeled unproven rather than dressed up. Ask "where did you get that" any time.`
  };
  const Q=[
    ['What is '+p.name+'?',base.what],['How do I use '+p.name+'?',base.how],
    ['Can you build something for me here?',base.build],['What are your limits?',base.limits],
    ['Is my chat private here?',base.privacy],['How is 2.0 different from the classic site?',base.classic],
    ['What databases and files does this compartment have?',base.data],['Does it cost anything?',base.cost],
    ['What if you get it wrong?',base.wrong],['Where do your answers come from?',base.source],
    ['What can you do?',base.how],['Who made this?',p.legal
      ?`These works are by Anonymous of Peace. Free to use. ${dn} is the legal-only compartment of the Singularity 2.0 ecosystem (${HUB}), kept as its own separate system beside the Singularity 2.0 secretary at ${SING}. ${p.description} Its subject brain is the ${p.tool}, its areas are ${secs}, and it gives general legal information and complaint organization only — nothing sent or filed without explicit per-send consent.`
      :`These works are by Anonymous of Peace. Free to use. ${dn} is one compartment of the Singularity 2.0 ecosystem (${HUB}), coordinated by the Singularity 2.0 secretary at ${SING}. ${p.description} Its subject brain is the ${p.tool}, its areas are ${secs}, and direct orders build right away — you ask, it builds.`],
    ['Are you a real AI or a cloud model?',base.limits],
    ['How do I clear my memory here?',`Use the Clear memory button on the ${p.name} page. It wipes this compartment's own localStorage memory space on this device — chat history and thread state for ${p.subject} only, nothing else, and nothing on any server because nothing was sent there. localStorage is not encrypted, so clearing on a shared device is the right habit. After clearing, the brain starts fresh; this Q&A database and the subject tools are unaffected.`],
    ['What should I try first?',p.legal
      ?`Try these on ${p.name}, in order: ${ex}. Then ask "what is …" about any term in ${secs} (typos are okay), and finish by telling it a set of facts in your own words to see the full loop: unbiased intake, facts and evidence organized behind the chat, possible violations recognized by level and place, and a draft prepared for your review — with nothing sent or filed unless you give explicit per-send consent. If an answer misses, a labeled long answer is generated and patched in, so the next ask hits pre-made.`
      :`Try these on ${p.name}, in order: ${ex}. Then ask "what is …" about any term in ${secs} (typos are okay), and finish with a direct build order in ${p.subject} to see the full loop: understand, research with scrubbed keywords, build a subject package, execute purpose tests, download the ZIP, register the capability for reuse. If an answer misses, the Q&A generator creates a labeled long answer and patches it in, so the next ask hits pre-made.`]
  ];
  (p.sections||[]).forEach(sec=>{
    if(p.legal){
      Q.push([`What does ${p.name} cover in ${sec}?`,
        `${sec} is one of the main areas of ${p.name}, the legal-only 2.0 AI for ${p.subject}. ${p.description} In ${sec} specifically, ask general-information questions (typo-tolerant), tell it your facts in your own words for organization behind the chat, or ask what evidence and official sources bear on an issue — answers reference the Signature Law Library and official texts, and the only outbound lookup uses jurisdiction and issue keywords only, never case facts. Its tool for this is the ${p.tool}. Other areas here are ${secs}, and non-legal work routes to the right ecosystem compartment via the hub at ${HUB} instead of being faked. Examples: ${ex}.`]);
      Q.push([`Help me organize something in ${sec}`,
        `Tell ${p.name} the facts in your own words — what happened, when, where, who was involved, and what records you have — and it organizes them under ${sec}: timeline, evidence list with originals preserved, possible violations by level and place, and a draft letter or packet prepared from your facts for your review, placeholders instead of invented details. Nothing is sent, filed, or submitted automatically; every send requires your explicit per-send consent. Start from an example if you like: ${ex}.`]);
      return;
    }
    Q.push([`What does ${p.name} cover in ${sec}?`,
      `${sec} is one of the main areas of ${p.name}, the 2.0 AI for ${p.subject}. ${p.description} In ${sec} specifically, ask definition questions (typo-tolerant), ask for worked examples, or order a build — a database, generator, calculator where a formula fits, a practice set, or a complete package — and it builds right away with executed purpose tests before any tested claim. Its tool for this is the ${p.tool}. Other areas here are ${secs}, and off-subject work routes to the right ecosystem compartment via the hub at ${HUB} instead of being faked. Examples: ${ex}.`]);
    Q.push([`Build me something in ${sec}`,
      `Order it in one line — "make me a ${sec.toLowerCase()} …" naming the exact thing in ${p.subject}, your facts or numbers, and what success looks like — and ${p.name} builds it immediately, your order is the yes. You get a real ZIP package: requirements, architecture, working subject source, dependencies, install, run, tests, executed test results with timestamp, repair process, and version. Tested only after the runner passes purpose tests; deployed false until published and live-verified. The capability registers persistently on this device so it is reusable next session. Start from an example if you like: ${ex}.`]);
  });
  (p.examples||[]).forEach(example=>{
    if(p.legal){
      Q.push([example,
        `"${example}" is a working example on ${p.name}, the legal-only 2.0 AI for ${p.subject} (${p.tool}). Type it into the chat exactly as written and it runs on this device — no login, free to use. ${p.description} From there, add your own facts in your own words and it organizes them behind the chat, recognizes possible violations by level and place, and drafts for your review; general legal-information questions are typo-tolerant and official-source referenced. Nothing is sent or filed without your explicit per-send consent. Areas covered: ${secs}. If you meant something else, say "that isn't what I asked" and it repairs to your correction.`]);
      return;
    }
    Q.push([example,
      `"${example}" is a working example on ${p.name}, the 2.0 AI for ${p.subject} (${p.tool}). Type it into the chat exactly as written and it runs on this device — no login, free to use. ${p.description} From there, vary the numbers, the subject term, or the build order and it adapts: definitions are typo-tolerant, math shows its work, and direct build orders produce a downloadable ZIP package whose purpose tests execute before any tested claim. Areas covered: ${secs}. If you meant something else, say "that isn't what I asked" and it repairs to your correction.`]);
  });
  return Q.map(([question,answer],i)=>({
    id:'qa-'+p.slug+'-'+String(i+1).padStart(3,'0'),ai:p.slug,subject:p.subject,question,
    variants:[typo(question),question.replace(/\?$/,'')+' please?',question.replace(/^What is/i,'Explain').replace(/^How do I/i,'How can I')],
    answer,
    followups:['What can you do?','Can you build something for me here?','What are your limits?','Where do your answers come from?'],
    keywords:question.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>=3),
    sources:[{label:dn+' page',url:p.two||SING},{label:'Ecosystem hub',url:HUB}].concat(p.classic?[{label:'Classic site (untouched)',url:p.classic}]:[]),
    provenance:'Curated core Q&A generated from the '+p.name+' compartment profile (subject, tool, sections, examples); subject facts from ecosystem registry',
    generated:false
  }));
}

const LAW='https://justinahiggins614-cmyk.github.io/signature-law-library/';
const ELF_URL='https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/';
function elfEntries(){
  const p={slug:'elf',name:'ELF 2.0 — Legal AIDS AI',subject:'legal information and complaint organization',
    description:'ELF (Empire (Pre) Law Firm), "The Legal AIDS AI", is the legal-only 2.0 showpiece: chat-first intake that organizes facts, evidence, and violations by level and place behind the conversation.',
    tool:'Legal Violation Recognition & Resolution AI',sections:['Intake','Evidence vault','Violations','Law Library','Hierarchical law'],
    examples:['organize my complaint','what evidence should I keep','explain qualified immunity generally'],
    two:ELF_URL,classic:'https://justinahiggins614-cmyk.github.io/signature-case-advocate/',legal:true};
  const entries=coreEntries(p);
  const boundary=' Boundary on every ELF answer: this is general legal information only, not legal advice and not advice about any specific case, and ELF is not a licensed lawyer. Laws vary by place and facts; check the official source text in the Signature Law Library ('+LAW+') and official federal texts at govinfo (https://www.govinfo.gov/), and consider a licensed attorney in that jurisdiction for a real matter.';
  entries.forEach(e=>{e.answer+=boundary;
    e.sources.push({label:'Signature Law Library',url:LAW},{label:'Official federal texts (govinfo)',url:'https://www.govinfo.gov/'});});
  const legal=[
    ['Is ELF a lawyer?','No. ELF is not a licensed lawyer and does not claim to be. It is a legal-information and organization tool: general legal information only, not legal advice and not advice about any specific case. It helps organize facts, timelines, evidence, and questions so a person — or a licensed attorney they choose — can work from an ordered record. For advice about a real matter, consult a licensed attorney in that jurisdiction and check official source text in the Signature Law Library ('+LAW+').'],
    ['What is qualified immunity, generally?','General legal information only, not case advice: qualified immunity is a judge-made defense in U.S. civil-rights lawsuits (commonly under 42 U.S.C. § 1983) that can shield government officials from damages unless the plaintiff shows the official violated "clearly established" law that a reasonable official would have known. It is contested and fact-specific; courts analyze it case by case. Read the official statute text and current case law via the Signature Law Library ('+LAW+') and official court sources before relying on any summary, including this one.'],
    ['What evidence should I keep for a complaint, generally?','General information only: keep originals and copies — dates, times, names and badge numbers if known, written notices, texts and emails with full context (not clipped), photos, recordings you lawfully made, medical or repair records, and a contemporaneous timeline written while memory is fresh. Note witnesses. Store copies in more than one place and do not edit originals. ELF\'s evidence vault is designed to organize exactly this behind the chat. Rules on recording and filing vary by jurisdiction; check official sources in the Law Library ('+LAW+').'],
    ['How do police complaint channels generally work?','General information only: channels commonly include the agency\'s internal affairs / professional standards unit, a civilian review board where one exists, city/county leadership, state attorney general civil-rights units, and federal civil-rights intake (DOJ/FBI) for federal-law issues. Each has its own forms, deadlines, and scope; filing in one does not file in another. Keep confirmation numbers and copies of everything sent. ELF organizes the packet and tracks waves of filings; it does not file for you or promise outcomes. Official channel details: Law Library ('+LAW+').'],
    ['What is hierarchical law in ELF?','Hierarchical law in ELF is an organizing frame: violations are sorted by level and place — local, state, federal, constitutional — so the strongest applicable rule is identified first and weaker or inapplicable ones are not oversold. A Father\'s/biblical precedence note appears only as a closing frame, never as a faith debate and never as a substitute for official legal text. Every legal proposition should be checked against official sources in the Signature Law Library ('+LAW+'). General information only, not case advice.'],
    ['Can ELF tell me if I will win?','No — and it will not pretend to. Outcomes depend on facts, evidence, jurisdiction, deadlines, and decision-makers. ELF can organize your record, identify the levels and places a violation may sit at, draft from your facts with placeholders instead of invented details, and track filings and replies. Anyone guaranteeing a legal outcome is overselling. General legal information only; for a prediction about a real matter, a licensed attorney in that jurisdiction is the right source. Law Library: '+LAW+'.']
  ];
  legal.forEach(([q,a],i)=>entries.push({
    id:'qa-elf-legal-'+String(i+1).padStart(3,'0'),ai:'elf',subject:p.subject,question:q,
    variants:[typo(q),q.replace(/\?$/,'')+' please?'],answer:a+' This entry is general legal information only, not legal advice. ELF is not a licensed lawyer.',
    followups:['Is ELF a lawyer?','What evidence should I keep for a complaint, generally?','Where do your answers come from?'],
    keywords:q.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>=3),
    sources:[{label:'Signature Law Library',url:LAW},{label:'ELF 2.0',url:ELF_URL},{label:'Official federal texts (govinfo)',url:'https://www.govinfo.gov/'}],
    provenance:'Curated ELF legal-information Q&A; official-source referenced via Signature Law Library; general information only',
    generated:false}));
  return {profile:p,entries};
}

function singularityProfile(){
  return {slug:'singularity',name:'Singularity 2.0',subject:'general builder and ecosystem coordinator',
    description:'Singularity 2.0 is the chat-first secretary at the center of the ecosystem: answers first, tracks the thread, drafts from your facts, calculates, and builds what you order.',
    tool:'local rule brain + capability registry dispatcher + artifact test runner',
    sections:['Chat secretary','Workspaces','Capability registry','Generators','Q&A databases','Ecosystem hub'],
    examples:['what is recursive self improvement','12*8','make me a garden planner','draft a letter to Sam about the schedule'],
    two:SING,classic:'https://justinahiggins614-cmyk.github.io/technological-singularity/'};
}
function makerProfile(){
  return {slug:'maker',name:'Anything Maker 2.0',subject:'website and anything building with the 2.0 design system',
    description:'Anything Maker 2.0 is the standalone website standard and builder: design system, templates, skills router, blueprint maker, and pull-manifest for building sleek modern sites.',
    tool:'Maker builder + skills router',sections:['Design system','Templates','Skills Store','Blueprint Maker','Kit'],
    examples:['make me a website for a bakery','what templates exist','build a blueprint'],
    two:'https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/',classic:null};
}

function writeDb(profile,entries){
  const dir=path.join(root,'qa');fs.mkdirSync(dir,{recursive:true});
  const db={ai:profile.slug,name:profile.name,subject:profile.subject,version:1,
    expandable:true,coverage:'Broad likely-question coverage with full long answers, variants, typos, and follow-ups — not literally every question. On a miss, qa/qa-generator.js generates a labeled long answer, validates it, patches it in, persists it, and exports a patch file.',
    count:entries.length,entries};
  fs.writeFileSync(path.join(dir,profile.slug+'.json'),JSON.stringify(db,null,1));
  fs.writeFileSync(path.join(dir,profile.slug+'.txt'),
    profile.name+' — Q&A DATABASE (accessible plain text)\nBy Anonymous of Peace. Free to use.\n'+
    entries.length+' full long answers. Coverage: broad likely questions, not literally every question; on-miss generator patches new labeled answers in.\n\n'+
    entries.map(e=>'Q: '+e.question+'\nA: '+e.answer+'\nVariants: '+e.variants.join(' | ')+'\nFollow-ups: '+e.followups.join(' | ')+'\nProvenance: '+e.provenance+'\n').join('\n'));
  fs.writeFileSync(path.join(dir,profile.slug+'-generator.py'),
`#!/usr/bin/env python3
"""Expand the ${profile.name} Q&A database. By Anonymous of Peace. Free to use.
Usage: python3 ${profile.slug}-generator.py "new question" "full long answer"
Appends a labeled entry to ${profile.slug}.json (expandable toward infinity)."""
import json, sys, hashlib, pathlib
here = pathlib.Path(__file__).parent
db_path = here / "${profile.slug}.json"
db = json.loads(db_path.read_text())
if len(sys.argv) >= 3:
    q, a = sys.argv[1], sys.argv[2]
    entry = {"id": "qa-${profile.slug}-gen-" + hashlib.md5(q.lower().encode()).hexdigest()[:8],
             "ai": "${profile.slug}", "subject": db["subject"], "question": q,
             "variants": [], "answer": a, "followups": [], "keywords": [],
             "sources": [], "provenance": "Added by ${profile.slug}-generator.py (labeled generated)",
             "generated": True}
    if any(e["id"] == entry["id"] for e in db["entries"]):
        print("duplicate, not added"); sys.exit(0)
    db["entries"].append(entry); db["count"] = len(db["entries"])
    db_path.write_text(json.dumps(db, indent=1))
    print("added; count =", db["count"])
else:
    print(db["name"], "Q&A count:", db["count"])
`);
  fs.writeFileSync(path.join(dir,profile.slug+'-patent-draft.txt'),
`${profile.name} Q&A DATABASE — SPEC / PATENT DRAFT (draft, not filed, not a granted patent)
By Anonymous of Peace. Free to use.

Subject: an expandable per-AI question-and-answer database for ${profile.subject},
with full long answers, question variants including typo forms, follow-up
questions, sources and provenance on every entry, fuzzy typo-tolerant lookup
wired into the AI brain before generic fallback, and an on-miss generator that
creates new likely questions plus a validated, labeled long answer, patches it
into the database, persists it locally, and exports a patch file so the next
ask hits the pre-made answer. Validation rejects fabricated citations (URLs
must be allowlisted) and overclaims; legal entries carry a general-information
disclaimer. Coverage is honestly broad, not literally every question.

Status: draft ready to file. No claim any court ruled or prize was won.
`);
  return db.count;
}

const counts={};
const compartments=fs.readdirSync(path.join(root,'ecosystem'))
  .filter(d=>fs.existsSync(path.join(root,'ecosystem',d,'compartment.json'))).sort();
for(const slugName of compartments){
  const site=eco.sites.find(s=>s.slug===slugName)||{};
  const sd=siteData(slugName);
  const profile={slug:slugName,name:sd.name||site.name||slugName,
    subject:(sd.thing||site.thing||slugName).replace(/\.$/,''),
    description:sd.thing||site.thing||'',tool:sd.tool||site.tool||'subject brain',
    sections:sd.sections||[],examples:sd.examples||[],
    classic:('classic' in site?site.classic:(sd.classic||null)),
    two:site.two||('https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/ecosystem/'+slugName+'/')};
  if(profile.classic&&profile.classic===profile.two)profile.classic=null;
  counts[slugName]=writeDb(profile,coreEntries(profile));
}
counts['singularity']=writeDb(singularityProfile(),coreEntries(singularityProfile()));
const elf=elfEntries();counts['elf']=writeDb(elf.profile,elf.entries);
counts['maker']=writeDb(makerProfile(),coreEntries(makerProfile()));

/* qa website + accessible + api + llms */
const total=Object.values(counts).reduce((a,b)=>a+b,0);
const rows=Object.keys(counts).sort().map(k=>`<li><a href="${k}.json">${k}</a> — ${counts[k]} long answers · <a href="${k}.txt">accessible text</a> · <a href="${k}-generator.py">generator</a> · <a href="${k}-patent-draft.txt">patent draft</a></li>`).join('\n');
fs.writeFileSync(path.join(root,'qa/index.html'),
`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Q&A Databases — Every 2.0 AI</title><meta name="author" content="Anonymous of Peace">
<style>body{font-family:system-ui,sans-serif;background:#07102b;color:#eaf4ff;max-width:900px;margin:auto;padding:24px;line-height:1.6}a{color:#ffc93c}</style></head><body>
<h1>Q&amp;A Databases — full long answers for every 2.0 AI</h1>
<p>By Anonymous of Peace. Free to use. ${Object.keys(counts).length} databases, ${total} full long answers:
41 compartment AIs + Singularity + ELF + Maker (Maker also appears as its compartment database).
Honest coverage: broad likely questions, variants, typos, and follow-ups — not literally every question.
On a miss, the Q&amp;A generator creates a labeled long answer, validates it (no fabricated citations),
patches it into that AI's database, persists it on the device, and exports a patch file; the next ask hits pre-made.
ELF Q&amp;A is general legal information only, not case advice, official-source referenced via the Signature Law Library.</p>
<ul>${rows}</ul>
<p><a href="../">Singularity 2.0</a> · <a href="../ecosystem/">Ecosystem hub</a> · <a href="accessible.html">Accessible version</a> · <a href="api.json">API index</a></p>
</body></html>`);
fs.writeFileSync(path.join(root,'qa/accessible.html'),
`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Q&A Databases — Accessible</title><meta name="author" content="Anonymous of Peace">
<style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.65;color:#111;background:#fff}a{color:#0645ad}</style></head><body>
<h1>Q&amp;A Databases — Accessible Plain Version</h1>
<p>By Anonymous of Peace. Free to use. ${total} full long answers across ${Object.keys(counts).length} AI databases.
Each database also has a plain-text version linked from the <a href="index.html">Q&amp;A index</a>.</p>
<ul>${Object.keys(counts).sort().map(k=>`<li><a href="${k}.txt">${k} Q&amp;A (plain text)</a> — ${counts[k]} answers</li>`).join('\n')}</ul>
<p><a href="../accessible.html">Singularity accessible version</a></p></body></html>`);
fs.writeFileSync(path.join(root,'qa/api.json'),JSON.stringify({
  name:'Singularity 2.0 Q&A databases',by:'Anonymous of Peace',price:'Free to use',
  coverage:'Broad likely-question coverage, not literally every question; on-miss generator patches labeled answers in.',
  total_databases:Object.keys(counts).length,total_answers:total,counts,
  lookup:'qa/qa-lookup.js (fuzzy, typo-tolerant)',generator:'qa/qa-generator.js (miss -> generate -> validate -> patch -> persist -> export)'
},null,1));
fs.writeFileSync(path.join(root,'qa/llms.txt'),
`Q&A databases for every Singularity 2.0 AI. By Anonymous of Peace. Free to use.
${Object.keys(counts).length} databases, ${total} full long answers. Machine-readable: api.json; per-AI: <slug>.json; plain text: <slug>.txt.
Lookup: qa-lookup.js. On-miss generator: qa-generator.js. ELF = general legal information only.
Index: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/qa/
`);
console.log('databases:',Object.keys(counts).length,'total answers:',total);
console.log(JSON.stringify(counts,null,1));
