/* Universal capability registry + black-hole collapse/expand +
   all-done bare-minimum checksum. Browser + Node.
   Honest: the seed/hash is identity + verification of the manifest;
   144 bits cannot contain the network — data lives in the registry,
   expansion regenerates the organized list from manifest + registry.
   Static = runs now on Pages. Non-static = backend spec ready,
   NOT deployed. Answers-only: never rewrites Singularity. */
(function (g) {
  'use strict';
  var SEED_REF = 'signature-seed-v1';
  var SEED_VECTOR = 'f92aba342db59887ed7c7d72e828c0ef2029bbb7e0baad484351795fd170ec88'; /* SHA-256("Anonymous of Peace|signature-seed-v1") */
  function fnv(str) {
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < str.length; i++) {
      h1 ^= str.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ str.charCodeAt(i), 0x85ebca6b) >>> 0;
    }
    return ('0000000' + h1.toString(16)).slice(-8) + ('0000000' + h2.toString(16)).slice(-8);
  }
  function sha256Sync(str) {
    try {
      if (typeof require !== 'undefined') {
        return require('crypto').createHash('sha256').update(str, 'utf8').digest('hex');
      }
    } catch (e) {}
    return null;
  }
  function canonicalLines(reg) {
    return (reg.capabilities || []).map(function (c) {
      return [c.id, c.category, c.status, c.runtime, (c.invocation && c.invocation.url) || ''].join('|');
    }).sort();
  }
  function countsBy(reg, key) {
    var out = {};
    (reg.capabilities || []).forEach(function (c) { out[c[key]] = (out[c[key]] || 0) + 1; });
    return out;
  }
  /* Bare-minimum criteria: the floor, not the finish. ALL DONE only
     when every category passes; otherwise exact remaining is named. */
  var CRITERIA = [
    { id: 'separation-five', label: 'Five separate things linked not same (Books/Math/Laws/Databases&Generators/Links)', need: function(m){return m.legal_laws_total>=23 && m.databases_generators_total>=1900;}, have: function(m){return 'legal '+(m.legal_laws_total||0)+' · db/gen '+(m.databases_generators_total||0);}, missing:'separation five incomplete' },
    { id: 'jobs-services', label: 'Jobs services (every occupation a doable service/product, guided fix + image/video chat)',
      need: function (m) { return (m.jobs_total || 0) >= 1858 && m.jobs_guided_fix === true && m.jobs_no_fake_employees === true; },
      have: function (m) { return (m.jobs_total || 0) + ' occupation pages'; }, missing: 'occupation pages below 1,858 or guided-fix/no-fake-employees missing' },
    { id: 'agents-bots', label: 'Agents + bots library (types + universal maker)',
      need: function (m) { return (m.agents_total || 0) >= 40 && m.agents_maker === true; },
      have: function (m) { return (m.agents_total || 0) + ' agent/bot types'; }, missing: 'agent/bot types below 40 or maker missing' },
    { id: 'website-types', label: 'Website types (static to non-static, all types)',
      need: function (m) { return (m.website_types || 0) >= 20; },
      have: function (m) { return (m.website_types || 0) + ' website types'; }, missing: 'website types below 20' },
    { id: 'capabilities', label: 'Capability registry (data/service/product/tool/app/lab/AI/generator/story-theme/standards/education/science/future-grade)',
      need: function (m, reg) { return (reg.capabilities || []).length >= 200; },
      have: function (m, reg) { return (reg.capabilities || []).length + ' capabilities registered'; }, missing: 'registered capabilities below 200' },
    { id: 'nothing', label: 'Nothing entries (nothing/void/zero/empty/null/blank/silence/none, working in-page)',
      need: function (m) { return (m.nothing_total || 0) >= 6; },
      have: function (m) { return (m.nothing_total || 0) + ' nothing entries'; }, missing: 'nothing entries below 6' },
    { id: 'static-nonstatic', label: 'Static vs non-static labeled, upgrade path spec-ready, no fake backend',
      need: function (m, reg) { return (reg.capabilities || []).every(function (c) { return c.runtime && c.upgrade; }); },
      have: function () { return 'every capability runtime-labeled'; }, missing: 'capabilities without runtime/upgrade label' },
    { id: 'original-2-0', label: 'Original + 2.0 version of each (jobs, agents, capabilities, activation, nothing), cross-linked, same data',
      need: function (m) { return m.original_and_2_0 === true; },
      have: function () { return 'original plain + 2.0 service-first, cross-linked'; }, missing: 'original/2.0 pair missing for some item (named in ledger)' },
    { id: 'phone-app', label: 'Phone app in all of them (PWA manifest+icons+SW offline, install, app nav, camera capture)',
      need: function (m) { return m.phone_app === true; },
      have: function () { return 'installable standalone, offline shell'; }, missing: 'PWA manifest/icons/SW/install missing' },
    { id: 'activation', label: 'Universal Signature Activation Package (doc + machine-readable spec)',
      need: function (m) { return m.activation === true; },
      have: function () { return 'activation package live'; }, missing: 'activation package missing' },
    { id: 'own-database', label: 'Own database for every website/section/service/agent (structured records file)',
      need: function (m) { return (m.databases_total || 0) >= 17 && (m.per_service_databases || 0) >= 1908; },
      have: function (m) { return (m.databases_total || 0) + ' section + ' + (m.per_service_databases || 0) + ' per-service/agent databases'; }, missing: 'section/per-service databases below floor (named in ledger)' },
    { id: 'database-ai', label: 'Database own AI (checks records, pulls, reorganizes, delivers; cloud labeled not deployed)',
      need: function (m) { return m.database_ai === true; },
      have: function () { return 'own AI chat on every database explorer'; }, missing: 'database AI missing' },
    { id: 'database-2-0', label: 'Database 2.0 version (original + 2.0 explorer, same records, cross-linked)',
      need: function (m) { return m.database_2_0 === true; },
      have: function () { return 'original plain + 2.0 database explorer each'; }, missing: 'database 2.0/original pair missing' },
    { id: 'networked', label: 'Networked all + Singularity AI (registry entry, solver route, works-with, collapse/checksum)',
      need: function (m) { return m.networked === true; },
      have: function () { return 'registry + solver + hub cross-links'; }, missing: 'networking missing for some item (named in ledger)' },
    { id: 'phone-app-linked', label: 'Phone app version linked from each (separate app identity, original/2.0 separate)',
      need: function (m) { return m.phone_app_linked === true; },
      have: function () { return 'separate manifest/package per database/section/service'; }, missing: 'phone-app link missing' },
    { id: 'links-library', label: 'Links library/database (4,577,377 organized/categorized/alphabetized, name+description every entry, auto-add)',
      need: function (m) { return (m.links_total || 0) >= 4577377 && m.links_library === true; },
      have: function (m) { return (m.links_total || 0) + ' unique URLs, ' + (m.links_curated || 0) + ' curated'; }, missing: 'links library below 4,577,377 or not published' },
    { id: 'registry-imports', label: 'Registry imports (Maker 453 entries covering 264 website types + 72 profession ELFs + 9 Signature network)',
      need: function (m) { return (m.website_types || 0) >= 264 && (m.profession_elfs || 0) >= 72 && (m.signature_network || 0) >= 9; },
      have: function (m) { return (m.website_types || 0) + ' types, ' + (m.profession_elfs || 0) + ' profession ELFs, ' + (m.signature_network || 0) + ' Signature entries'; }, missing: 'registry import incomplete' },
    { id: 'sectors-atlas', label: 'Sectors/industries/markets/economies atlas (past/present/future scenarios labeled)',
      need: function (m) { return (m.sectors_total || 0) >= 20 && (m.economies_total || 0) >= 16; },
      have: function (m) { return (m.sectors_total || 0) + ' sectors, ' + (m.industries_total || 0) + ' industries, ' + (m.markets_total || 0) + ' markets, ' + (m.economies_total || 0) + ' economies'; }, missing: 'sectors atlas incomplete' },
    { id: 'technologies-ways', label: 'Technologies + ways to use AI/websites + software/code types (dogfooded demos)',
      need: function (m) { return (m.technologies_total || 0) >= 16 && (m.ways_ai_total || 0) >= 12 && (m.software_total || 0) >= 16 && m.dogfood_demos === true; },
      have: function (m) { return (m.technologies_total || 0) + ' technologies, ' + (m.ways_ai_total || 0) + ' AI ways, ' + (m.ways_web_total || 0) + ' web ways, ' + (m.software_total || 0) + ' software types'; }, missing: 'technologies/ways/software atlas incomplete' },
    { id: 'visual-interactive', label: 'Visual + interactive (animated maps/charts/diagrams/icons on upgraded pages, reduced-motion safe)',
      need: function (m) { return m.visual_interactive === true; },
      have: function () { return 'constellation, timeline, atlas maps, charts, guided visuals'; }, missing: 'visual wave missing' },
    { id: 'ai-brain', label: 'AI Brain (memory graph real counts, six regions, ask-the-brain, learning log, original+2.0, own database+AI, separate apps)',
      need: function (m) { return m.brain === true && (m.brain_regions || 0) >= 6; },
      have: function (m) { return (m.brain_regions || 0) + ' brain regions linked to real parts'; }, missing: 'AI brain incomplete' },
    { id: 'boundless-upgrades', label: 'Boundless Upgrades database (all fields/types/data fields, most advanced binary possible, honest limits, universal maker)',
      need: function (m) { return (m.upgrades_total || 0) >= 200 && (m.upgrades_fields || 0) >= 20; },
      have: function (m) { return (m.upgrades_total || 0) + ' upgrades, ' + (m.upgrades_fields || 0) + ' fields, ' + (m.upgrades_signature_pair || 0) + ' Signature pair'; }, missing: 'boundless upgrades below 200 records / 20 fields' },
    { id: 'shared-brain-vault', label: 'Shared Brain Vault (vendor-agnostic markdown, interview builder, AGENTS.md, ZIP, sync guide, own database+AI+apps)',
      need: function (m) { return m.shared_brain_vault === true; },
      have: function () { return 'vault generator + interview + import/export live in Brain'; }, missing: 'shared brain vault missing' },
    { id: 'unified-agent-memory', label: 'Unified Agent Memory + research library (pull/store, relevance, context packs, connectors/pricing records sourced)',
      need: function (m) { return m.unified_agent_memory === true && (m.brain_research_records || 0) >= 15; },
      have: function (m) { return (m.brain_research_records || 0) + ' research, ' + (m.brain_connectors || 0) + ' connectors, ' + (m.brain_pricing_records || 0) + ' pricing records'; }, missing: 'unified memory / research library incomplete' },
    { id: 'lesson-archives', label: 'Lesson Archives (all subjects + PC lessons + textbook chapters, player/quiz/SM-2/paths/maker, original+2.0, own database+AI+apps)',
      need: function (m) { return m.lesson_archives === true && (m.lessons_total || 0) >= 200 && (m.pc_lessons || 0) >= 30 && (m.textbook_chapters || 0) >= 50; },
      have: function (m) { return (m.lessons_total || 0) + ' lessons, ' + (m.pc_lessons || 0) + ' PC, ' + (m.textbook_chapters || 0) + ' textbook chapters, ' + (m.lessons_subjects || 0) + ' subjects'; }, missing: 'lesson archives below 200 / PC below 30 / textbook below 50' }
    ,{ id: 'cool-programs', label: 'Cool Programs library (220 records, 24 live demos, Signature version + full rundown each, maker, own database+AI+apps)',
      need: function (m) { return (m.cool_programs_total || 0) >= 200 && (m.cool_programs_demos || 0) >= 24; },
      have: function (m) { return (m.cool_programs_total || 0) + ' cool programs, ' + (m.cool_programs_demos || 0) + ' live demos'; }, missing: 'cool programs below 200 records / 24 demos' },
    { id: 'future-grade-technology', label: 'Future-Grade Technology (220 records, civ ladder, make-or-replacement, speculative labeled, Signature versions)',
      need: function (m) { return (m.future_grade_total || 0) >= 200 && (m.future_grade_fields || 0) >= 10; },
      have: function (m) { return (m.future_grade_total || 0) + ' future-grade records, ' + (m.future_grade_fields || 0) + ' fields'; }, missing: 'future-grade below 200 records / 10 fields' },
    { id: 'ai-self-model-body', label: 'AI Self-Model Body (45 systems, science standard, components, possibilities, original+2.0+accessible+app, own database pair+AI, patch gate + links archive)',
      need: function (m) { return m.self_model === true && (m.self_model_systems || 0) >= 45 && (m.self_model_components || 0) >= 15 && m.patch_gate === true; },
      have: function (m) { return (m.self_model_systems || 0) + ' systems, ' + (m.self_model_possibilities || 0) + ' starter possibilities, wiring ' + (m.wiring_capabilities || 0) + ' capabilities'; }, missing: 'self-model / patch gate incomplete' }
    ,{ id: 'backup-system', label: 'Signature Backup System (3-2-1-1-0, restore sample 3/3, original+2.0+accessible+app, database pair+DB AI, honest full-restore/offline/backend gaps)',
      need: function (m) { return m.backup_system === true && (m.backup_records || 0) >= 24; },
      have: function (m) { return (m.backup_records || 0) + ' backup records, restore sample ' + (m.backup_restore_sample || '?'); }, missing: 'backup system incomplete' }
    ,{ id: 'checker-fleet', label: 'Checker Fleet (9 bots, 14/14 tests, pass/fail/gap, original+2.0+accessible+app, database pair+DB AI, honest fact scope)',
      need: function (m) { return m.checker_fleet === true && (m.checker_bots || 0) >= 9; },
      have: function (m) { return (m.checker_bots || 0) + ' checker bots, tests ' + (m.checker_tests || '?'); }, missing: 'checker fleet incomplete' }
  ];
  function checksum(reg) {
    var m = reg.meta || {};
    var rows = CRITERIA.map(function (c) {
      var pass = false; try { pass = !!c.need(m, reg); } catch (e) {}
      return { id: c.id, label: c.label, pass: pass, have: c.have(m, reg), missing: pass ? null : c.missing };
    });
    var passed = rows.filter(function (r) { return r.pass; }).length;
    return { rows: rows, passed: passed, total: rows.length,
      coverage_pct: Math.round(passed / rows.length * 100),
      all_done: passed === rows.length,
      remaining: rows.filter(function (r) { return !r.pass; }).map(function (r) { return r.id + ': ' + r.missing; }) };
  }
  function collapse(reg) {
    var lines = canonicalLines(reg);
    var canon = lines.join('\n');
    var sha = sha256Sync(canon);
    var cs = checksum(reg);
    return {
      record: 'BLACK-HOLE COLLAPSE — universal seed output record',
      version: reg.version, date: reg.updated,
      seed: { ref: SEED_REF, sha256_vector: SEED_VECTOR,
        note: 'Seed = identity/address + verification of this manifest. 144 bits cannot contain the network; the data lives in the registry and expansion regenerates the organized list from manifest + registry (manifest + generator expansion, labeled plainly).' },
      manifest_hash: sha || fnv(canon),
      hash_algorithm: sha ? 'SHA-256' : 'FNV-1a-64 (browser fallback; recompute SHA-256 from canonical lines to verify)',
      canonical_lines: lines.length,
      counts: { total: (reg.capabilities || []).length, by_category: countsBy(reg, 'category'),
        by_status: countsBy(reg, 'status'), by_runtime: countsBy(reg, 'runtime'), meta: reg.meta || {} },
      checksum: cs,
      expand: 'Say "expand" in the Solver or open capabilities/black-hole.html — the full organized list regenerates from this record + capabilities.json. Round-trip: collapse → expand → collapse = identical hash.'
    };
  }
  function expand(record, reg) {
    var groups = {};
    (reg.capabilities || []).slice().sort(function (a, b) {
      return (a.category + a.name).localeCompare(b.category + b.name);
    }).forEach(function (c) { (groups[c.category] = groups[c.category] || []).push(c); });
    var re = collapse(reg);
    return { groups: groups, total: (reg.capabilities || []).length,
      hash_matches: record ? (re.manifest_hash === record.manifest_hash || fnv(canonicalLines(reg).join('\n')) === record.manifest_hash) : null,
      recollapse_hash: re.manifest_hash, checksum: re.checksum };
  }
  function collapseText(reg) {
    var r = collapse(reg), L = [r.record, 'Version: ' + r.version + ' · Date: ' + r.date,
      'Seed: ' + r.seed.ref + ' · SHA-256 vector: ' + r.seed.sha256_vector, r.seed.note,
      'Manifest hash (' + r.hash_algorithm + '): ' + r.manifest_hash,
      'Canonical lines: ' + r.canonical_lines + ' · Capabilities: ' + r.counts.total,
      'By category: ' + JSON.stringify(r.counts.by_category),
      'By status: ' + JSON.stringify(r.counts.by_status),
      'By runtime: ' + JSON.stringify(r.counts.by_runtime), '',
      'ALL-DONE BARE-MINIMUM CHECKSUM: ' + r.checksum.passed + '/' + r.checksum.total +
      ' categories (' + r.checksum.coverage_pct + '%) — ' + (r.checksum.all_done ? 'ALL DONE (bare minimum)' : 'NOT all done')];
    r.checksum.rows.forEach(function (x) { L.push((x.pass ? '[PASS] ' : '[FAIL] ') + x.label + ' — ' + x.have); });
    if (r.checksum.remaining.length) L.push('Remaining: ' + r.checksum.remaining.join('; '));
    L.push('', r.expand, 'Free to use. By Anonymous of Peace.');
    return L.join('\n');
  }
  /* In-page invocation lanes (static, execute here, report used ids). */
  function invoke(id, input, reg) {
    input = String(input || '');
    if (id === 'solver-calculator') {
      var m = input.match(/([\d.]+)\s*%\s*of\s*([\d.]+)/i);
      if (m) return { ok: true, used: [id], text: m[1] + '% of ' + m[2] + ' = ' + m[2] + ' × ' + (parseFloat(m[1]) / 100) + ' = ' + (parseFloat(m[1]) / 100 * parseFloat(m[2])) + ' (work: ' + m[1] + '% = ' + m[1] + '/100 = ' + (parseFloat(m[1]) / 100) + ')' };
      var a = input.match(/^(-?[\d.]+)\s*([+\-*/x])\s*(-?[\d.]+)$/);
      if (a) { var x = +a[1], y = +a[3], r = { '+': x + y, '-': x - y, '*': x * y, x: x * y, '/': y ? x / y : NaN }[a[2]];
        return { ok: true, used: [id], text: input + ' = ' + r }; }
      return { ok: false, used: [id], text: 'Calculator lane: give me "15% of 240" or "12*9".' };
    }
    if (id === 'nothing-generator') {
      return { ok: true, used: [id], text: 'Nothing generated. Verified: 0 items, 0 bytes of content, empty by design. (Working in-page; nothing was uploaded, because there is nothing.)' };
    }
    if (id === 'black-hole-collapse') return { ok: true, used: [id], text: collapseText(reg) };
    if (id === 'black-hole-expand') {
      var ex = expand(null, reg);
      return { ok: true, used: [id], text: 'Expanded on beckon: ' + ex.total + ' capabilities in ' +
        Object.keys(ex.groups).length + ' categories. Full searchable list: capabilities/black-hole.html' };
    }
    if (id === 'backup-system' || id === 'backup-calculator') return { ok: true, used: [id], text: 'Signature Backup System — 3-2-1-1-0 (3 copies, 2 media, 1 offsite, 1 offline/immutable, 0 unverified errors). Sample restore 3/3 checksum-identical; full-workspace restore, physical offline copy, production export/delete backend NOT done/deployed (gaps named). Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/backups/ Database+AI: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/databases/database.html?db=backups Receipt: registry lane backup-system, answers-only.' };
    if (id === 'checker-fleet' || id === 'checker-fleet-runner') return { ok: true, used: [id], text: 'Checker Fleet — 9 bots (link, button, count, citation, fact, accessibility, security, backup/restore, gates), pass/fail/gap, nobody grades their own homework, unit tests 14/14. Fact scope: arithmetic/dates/comparisons/claim-vs-source; unsupported = GAP. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/checker/ Database+AI: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/databases/database.html?db=checker Receipt: registry lane checker-fleet, answers-only.' };
    if (id==='legal-laws') return {ok:true,used:[id],text:'3 LAWS (legal) — separate thing, linked not same. Statutes globally over time + precedents, official sources, legal information not a lawyer, ELF linked. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/legal-laws/'};
    if (id==='databases-generators') return {ok:true,used:[id],text:'4 DATABASES & GENERATORS — separate catalog/hub, linked not same. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/databases-generators/'};
    if (id==='signature-library') return {ok:true,used:[id],text:'1 BOOKS Library — books only, linked not same. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/library/'};
    if (id==='signature-laws-archive'||id==='universal-math-domain') return {ok:true,used:[id],text:'2 MATH — Math & Science Laws Archive + Universal Math, not legal laws. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/laws/ and https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/universal-math/'};
    if(id==='labs') return {ok:true,used:[id],text:'Labs — separate thing, linked not same. 30 records, own AI+generator. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/labs/'};
    if(id==='programs-code') return {ok:true,used:[id],text:'Programs / Code — separate thing, linked not same. 30 records, own AI+generator. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/programs-code/'};
    if(id==='tools') return {ok:true,used:[id],text:'Tools — separate thing, linked not same. 38 records, own AI+generator. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/tools/'};
    if(id==='patents-specks') return {ok:true,used:[id],text:'Patents / Specks — separate thing, linked not same. 24 records, own AI+generator. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/patents-specks/'};
    if(id==='all-things') return {ok:true,used:[id],text:'All Things Map — separate thing, linked not same. 56 records, own AI+generator. Open: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/all-things/'};
    var cap = (reg.capabilities || []).filter(function (c) { return c.id === id; })[0];
    if (!cap) return { ok: false, used: [], text: 'No such capability registered: ' + id };
    return { ok: true, used: [id], text: cap.name + ' [' + cap.status + ' · ' + cap.runtime + '] — ' + cap.description +
      (cap.invocation && cap.invocation.url ? '\nOpen: ' + cap.invocation.url : '') };
  }
  function search(reg, q, limit) {
    q = String(q || '').toLowerCase();
    return (reg.capabilities || []).filter(function (c) {
      return !q || (c.name + ' ' + c.category + ' ' + c.description).toLowerCase().indexOf(q) >= 0;
    }).slice(0, limit || 20);
  }
  var api = { collapse: collapse, expand: expand, checksum: checksum, collapseText: collapseText,
    canonicalLines: canonicalLines, invoke: invoke, search: search, CRITERIA: CRITERIA, fnv: fnv };
  g.SingularityRegistry = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
