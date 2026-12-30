/* Singularity Jobs Universe core — service/product pages, calculator,
   generator, service-network builder, guided-fix intake,
   universal new-need maker. Pure logic, browser + Node. Answers-only:
   generates artifacts for the user, never rewrites Singularity. */
(function (g) {
  'use strict';
  function expand(D, j) {
    var f = (D.families || {})[j.field + '|' + j.family] || {};
    return { id: j.id, title: j.title, field: j.field, family: j.family, calc: j.calc,
      works: j.works || [], tasks: f.tasks || [], tools: f.tools || [],
      outputs: f.outputs || [], org: f.org || '' };
  }
  function byId(D, id) {
    for (var i = 0; i < D.jobs.length; i++) if (D.jobs[i].id === id) return expand(D, D.jobs[i]);
    return productById(id);
  }
  function search(D, q, field) {
    q = (q || '').toLowerCase().trim();
    return D.jobs.filter(function (j) {
      if (field && j.field !== field) return false;
      if (!q) return true;
      return (j.title + ' ' + j.field + ' ' + j.family).toLowerCase().indexOf(q) >= 0;
    });
  }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function num(n, d) { var p = Math.pow(10, d == null ? 2 : d); return Math.round(n * p) / p; }

  var CALCS = {
    rate: { label: 'Rate / quote calculator', fields: [['hours','Hours',10],['rate','Rate per hour ($)',75],['materials','Materials / costs ($)',100],['markup','Markup %',15],['tax','Tax %',0]],
      run: function (v) { var labor=v.hours*v.rate, sub=labor+v.materials, mk=sub*v.markup/100, tax=(sub+mk)*v.tax/100, tot=sub+mk+tax;
        return { lines:['Labor: '+v.hours+' h × '+money(v.rate)+' = '+money(labor),'Materials/costs: '+money(v.materials),'Markup '+v.markup+'%: '+money(mk),'Tax '+v.tax+'%: '+money(tax)], total:tot, totalLabel:'Quote total', extra:'Effective per hour: '+money(v.hours?tot/v.hours:0) }; } },
    project: { label: 'Project time & cost calculator', fields: [['tasks','Tasks / items',20],['hrsEach','Hours per task',2],['people','People on it',2],['buffer','Buffer %',20],['rate','Blended rate / hour ($)',85]],
      run: function (v) { var base=v.tasks*v.hrsEach, hrs=base*(1+v.buffer/100), days=v.people?hrs/(v.people*8):0, cost=hrs*v.rate;
        return { lines:['Base work: '+num(base,1)+' hours','With '+v.buffer+'% buffer: '+num(hrs,1)+' hours','Calendar time at '+v.people+' people × 8 h/day: '+num(days,1)+' workdays'], total:cost, totalLabel:'Project cost', extra:'Staff-hours: '+num(hrs,1) }; } },
    caseload: { label: 'Caseload / capacity calculator', fields: [['cases','Cases / clients',30],['mins','Minutes per case',45],['hrsDay','Working hours per day',7],['daysWeek','Days per week',5]],
      run: function (v) { var hrs=v.cases*v.mins/60, capDay=v.mins?v.hrsDay*60/v.mins:0, days=capDay?v.cases/capDay:0;
        return { lines:['Total case time: '+num(hrs,1)+' hours','Capacity: '+num(capDay,1)+' cases/day, '+num(capDay*v.daysWeek,1)+' cases/week','Time to clear caseload: '+num(days,1)+' workdays ('+num(days/v.daysWeek,1)+' weeks)'], total:hrs, totalLabel:'Total hours', extra:'Leave buffer for notes, crises and follow-up — capacity above is case time only.' }; } },
    throughput: { label: 'Throughput calculator', fields: [['units','Units / orders',500],['perHr','Units per hour per person',25],['crew','Crew size',3],['defect','Defect / rework %',2]],
      run: function (v) { var rate=v.perHr*v.crew, hrs=rate?v.units/rate:0, good=v.units*(1-v.defect/100);
        return { lines:['Line rate: '+num(rate,1)+' units/hour with crew of '+v.crew,'Time for '+v.units+' units: '+num(hrs,1)+' hours ('+num(hrs/8,1)+' shifts)','Good units after '+v.defect+'% defect/rework: '+num(good,0)], total:hrs, totalLabel:'Hours needed', extra:'Units per 8 h shift: '+num(rate*8,0) }; } },
    materials: { label: 'Materials / coverage calculator', fields: [['area','Area / quantity to cover',1000],['coverage','Coverage per unit',350],['unitCost','Cost per unit ($)',45],['waste','Waste / extra %',10]],
      run: function (v) { var raw=v.coverage?v.area/v.coverage:0, units=Math.ceil(raw*(1+v.waste/100)), cost=units*v.unitCost;
        return { lines:['Raw units needed: '+num(raw,2),'With '+v.waste+'% waste, rounded up: '+units+' units','Materials cost: '+units+' × '+money(v.unitCost)], total:cost, totalLabel:'Materials total', extra:'Units to buy: '+units }; } },
    route: { label: 'Route / trip cost calculator', fields: [['miles','Miles',120],['mpg','Miles per gallon',18],['fuel','Fuel price / gallon ($)',3.6],['hrs','Hours on route',4],['rate','Rate per hour ($)',35]],
      run: function (v) { var gal=v.mpg?v.miles/v.mpg:0, fc=gal*v.fuel, labor=v.hrs*v.rate, tot=fc+labor;
        return { lines:['Fuel: '+num(gal,1)+' gal × '+money(v.fuel)+' = '+money(fc),'Time: '+v.hrs+' h × '+money(v.rate)+' = '+money(labor)], total:tot, totalLabel:'Route total', extra:'Cost per mile: '+money(v.miles?tot/v.miles:0) }; } },
    commission: { label: 'Commission / pay calculator', fields: [['sales','Sales ($)',50000],['pct','Commission %',8],['base','Base pay ($)',3000],['quota','Quota ($)',40000],['bonusPct','Bonus % over quota',2]],
      run: function (v) { var com=v.sales*v.pct/100, over=Math.max(0,v.sales-v.quota), bonus=over*v.bonusPct/100, tot=v.base+com+bonus;
        return { lines:['Commission '+v.pct+'% of '+money(v.sales)+': '+money(com),'Over-quota bonus on '+money(over)+': '+money(bonus),'Base: '+money(v.base)], total:tot, totalLabel:'Total pay', extra:'Quota attainment: '+(v.quota?num(v.sales/v.quota*100,1):0)+'%' }; } },
    'class': { label: 'Class / group calculator', fields: [['learners','Learners / members',24],['group','Group size',8],['sessions','Sessions',6],['mins','Minutes per session',60],['fee','Fee per learner ($)',120]],
      run: function (v) { var groups=v.group?Math.ceil(v.learners/v.group):0, hrs=groups*v.sessions*v.mins/60, rev=v.learners*v.fee;
        return { lines:['Groups needed: '+groups+' (max '+v.group+' each)','Teaching time: '+groups+' groups × '+v.sessions+' sessions × '+v.mins+' min = '+num(hrs,1)+' hours','Revenue: '+v.learners+' × '+money(v.fee)], total:rev, totalLabel:'Revenue', extra:'Revenue per teaching hour: '+money(hrs?rev/hrs:0) }; } }
  };
  function calc(kind, values) {
    var c = CALCS[kind] || CALCS.rate, v = {};
    c.fields.forEach(function (f) { var x = parseFloat(values && values[f[0]]); v[f[0]] = isFinite(x) ? x : f[2]; });
    var r = c.run(v); r.kind = CALCS[kind] ? kind : 'rate'; r.label = c.label; r.inputs = v;
    return r;
  }

  function hashId(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return 'JAH-JOB-' + ('000000' + h.toString(36).toUpperCase()).slice(-6);
  }
  function checklist(job, goal) {
    var L = [job.title + ' — work checklist', 'Field: ' + job.field + ' · Family: ' + job.family,
      'Goal: ' + (goal || 'Do the work well, safely, and prove it with the outputs below.'), serviceFor(job).headline, 'Free to use. No fake employees.', '', 'CORE TASKS'];
    job.tasks.forEach(function (t, i) { L.push('[ ] ' + (i + 1) + '. ' + t); });
    L.push('', 'TOOLS', job.tools.join(' · '), '', 'DELIVERABLES TO PRODUCE');
    job.outputs.forEach(function (o) { L.push('[ ] ' + o); });
    L.push('', 'BEFORE YOU START', '[ ] Confirm scope, deadline, price/terms in writing',
      '[ ] Check licensing/credential/insurance requirements where required',
      '[ ] Safety + privacy check for people, data and property',
      '', 'Filed in Singularity Jobs Universe · ' + hashId(job.id) + ' · Free to use · By Anonymous of Peace');
    return L.join('\n');
  }

  /* Dec 24 correction: a job website is a SERVICE the AI/program
     actually does in-page, or a PRODUCT website. No fake employees.
     Organization = network of doable services/products. All free.
     Static = runs now on Pages; non-static = backend upgrade path,
     spec ready, NOT deployed (honest label, no fake backend). */
  var PRODUCT_RE = /maker|manufactur|fabricat|chip|semiconductor|foundry|bakery|brew|distill|farm|grower|printer|publisher|studio|workshop/i;
  var PRODUCTS = [
    { id:'computer-chip-maker', title:'Computer Chip Maker', field:'Engineering', family:'Product website — chips & hardware', calc:'throughput',
      works:['semiconductor-engineer','semiconductor-fabrication-technician','embedded-software-engineer','operations-manager'],
      tasks:['Design the chip: purpose, pins/interfaces, power budget, process node target','Simulate logic + timing before any fabrication','Generate the spec/BOM/test plan package','Estimate yield, cost per good die, and throughput with the calculator','Document bring-up tests and failure modes'],
      tools:['HDL + simulator','Spec generator on this page','Throughput calculator','Singularity speck maker','Test-plan checklist'],
      outputs:['Chip specification (speck)','Bill of materials','Yield/cost estimate','Bring-up test plan'],
      org:'Product center — design service + fabrication partners network', product:true },
    { id:'nothing-maker', title:'Nothing Maker', field:'Creator, Gig & AI-Era', family:'Product website — nothing/void/zero', calc:'rate',
      works:['operations-manager','accountant'],
      tasks:['Generate certified nothing: empty file, blank page, zero record','Measure nothing: count, weigh and verify emptiness','Design empty states that help instead of confuse','Void/zero specification on request'],
      tools:['Nothing generator on this page','Zero calculator','Empty-state checklist'],
      outputs:['Empty artifact + verification record','Zero/void specification','Empty-state design'],
      org:'Product center — nothing, done properly', product:true }
  ];
  function productById(id){ for(var i=0;i<PRODUCTS.length;i++) if(PRODUCTS[i].id===id) return PRODUCTS[i]; return null; }
  function serviceFor(job){
    var product = !!job.product || PRODUCT_RE.test(job.title+' '+job.family);
    return { kind: product?'product':'service',
      headline: product ? job.title+' — product website: design it, price it, spec it, make the package here.'
                        : job.title+' — service the program does with you here: diagnose, calculate, generate, guide.',
      doesNow:['Guided fix / guided work flow with safety + escalation','Working calculator (real math, your numbers)',
        'Checklist + spec generator (downloadable)','Image/video chat intake (on-device preview, guided questions)',
        'AI help route with this occupation as context','Full speck on request'],
      runtime:'static', runtimeLabel:'Static — runs now in this page, free, works offline after first load.',
      upgrade:'Non-static upgrade path (spec ready, NOT deployed): cloud vision for photo/video diagnosis, saved cases, live specialist handoff — API contract in the capability registry; nothing is sent anywhere today.' };
  }
  var SAFETY = [
    [/plumb|pipe|water|drain|sewer/i,'Shut off the water at the fixture valve or main before opening anything. Relieve pressure, drain into a bucket, keep electrics dry. Sewage/gas smell = stop, ventilate, call emergency/licensed pro.'],
    [/electric|power|wiring|lineman|solar/i,'Turn power OFF at the breaker and verify dead with a tester before touching conductors. Never work live. Panel/service work and permits = licensed electrician.'],
    [/gas|hvac|furnace|boiler|refriger/i,'Gas smell or CO alarm = leave, call emergency from outside. Shut gas/power only if safe. Refrigerant and gas-line work = licensed professional.'],
    [/health|nurse|medical|clinic|patient|dental|therapy/i,'Emergency symptoms (chest pain, breathing trouble, severe bleeding, stroke signs) = call emergency services first. This service organizes and guides; it does not diagnose or treat.'],
    [/law|legal|court|police|security/i,'Imminent danger = emergency services first. This service organizes facts and documents; it is not a lawyer and never auto-sends anything.'],
    [/vehicle|auto|truck|brake|tire/i,'Park level, brake on, wheels chocked; never go under a vehicle on a jack alone — use stands. Brake/steering faults = do not drive; tow to a shop.'],
    [/roof|ladder|height|scaffold|tree/i,'Falls kill: stable ladder/footing, three points of contact, no roof work in wind/rain/dark. Steep/high work = licensed pro with fall protection.'],
    [/software|computer|data|network|security|ai/i,'Back up first. Never paste passwords/keys into chat. Test on a copy; production/irreversible changes need a rollback plan.'],
    [/food|cook|kitchen|farm|animal/i,'Wash hands/surfaces, separate raw/cooked, respect temperatures and allergies. Sick animals/people = vet/doctor, not guesswork.'],
    [/child|teach|school|care/i,'Child safety first: supervision, allergies/meds, safeguarding rules. Abuse/neglect concern = report through official channels.']
  ];
  function safetyFor(job){
    var hay=job.title+' '+job.field+' '+job.family;
    for(var i=0;i<SAFETY.length;i++) if(SAFETY[i][0].test(hay)) return SAFETY[i][1];
    return 'Safety first: stop if anyone could be hurt, power/pressure/heat is uncontrolled, or the work needs a license/permit. When in doubt, escalate to a licensed professional or emergency services.';
  }
  var SYMPTOMS = [
    [/plumb|pipe|drain/i,['Leak (where exactly? drip or spray?)','No water / low pressure','Clog / slow drain','Running toilet','Water heater issue','Sewer smell / backup']],
    [/electric/i,['No power in one area','Breaker keeps tripping','Flickering lights','Dead outlet/switch','Burning smell / sparks (emergency)']],
    [/software|computer|app|web|data|ai/i,['Error message (exact text)','Slow / freezing','Data wrong or missing','Login/access problem','New feature needed']],
    [/health|nurse|medical/i,['New symptom (when did it start?)','Medication question','Appointment/records help','Care plan organization','Emergency signs?']],
    [/vehicle|auto|mechanic/i,['Won\\u2019t start','Noise/vibration','Warning light','Leak','Brake/steering feel (do not drive)']]
  ];
  function symptomsFor(job){
    var hay=job.title+' '+job.field+' '+job.family;
    for(var i=0;i<SYMPTOMS.length;i++) if(SYMPTOMS[i][0].test(hay)) return SYMPTOMS[i][1];
    return ['What is broken / needed, in one sentence?','When did it start / when is it due?','What changed right before?','What does done look like?','Any safety, license or deadline constraint?'];
  }
  function guidedFix(D, job, input){
    input=input||{}; var svc=serviceFor(job);
    var problem=(input.problem||'').trim()||'(describe the problem in the chat box)';
    var media=input.media||[];
    var L=[job.title+' — guided '+(svc.kind==='product'?'make':'fix')+' plan (ready to go, self-sufficient)',
      svc.headline,'Free to use. No fake employees — this page does the work with you.',
      svc.runtimeLabel, svc.upgrade,'',
      '1) IDENTIFY THE PROBLEM','Problem as described: '+problem];
    if(media.length){ L.push('Photo/video intake (stays on your device; preview only — cloud vision is NOT deployed, so the program guides from your description + answers, never a fake vision claim):');
      media.forEach(function(m){ L.push('  - '+m.name+' ('+m.type+', '+Math.round((m.size||0)/1024)+' KB)'+(m.width?' '+m.width+'x'+m.height:'')); }); }
    else L.push('Photo/video: none attached yet — add one on the page for your own before/after record; it stays on your device.');
    L.push('Answer these so the fix fits your case:');
    symptomsFor(job).forEach(function(q){ L.push('  [ ] '+q); });
    L.push('','2) SAFETY FIRST',safetyFor(job),'',
      '3) TOOLS & PARTS (price them with the calculator on this page)');
    job.tools.forEach(function(t){ L.push('  [ ] '+t); });
    L.push('  [ ] Parts/materials for: '+problem,'  [ ] Phone camera for before/during/after record','',
      '4) STEP BY STEP');
    job.tasks.forEach(function(t,i){ L.push('  [ ] Step '+(i+1)+': '+t); });
    L.push('  [ ] Work in small checkable steps; photograph each stage','  [ ] If a step needs a license, permit, or special tool you do not have — stop and escalate (below)','',
      '5) TEST / VERIFY','  [ ] Run/operate it the normal way; check for leaks, errors, heat, noise, smell',
      '  [ ] Compare against the deliverables: '+job.outputs.join('; '),'  [ ] Repeat the test twice; write down the result','',
      '6) DOCUMENT','  [ ] Save before/after photos with this plan','  [ ] Note parts, costs (calculator), time, and what fixed it',
      '  [ ] File: '+hashId(job.id+':'+problem),'',
      '7) ESCALATE — LICENSED PROFESSIONAL / EMERGENCY WHEN:',
      '  - Anyone is in danger, or gas/fire/flood/electrical hazard is uncontrolled: emergency services first.',
      '  - The work legally needs a license/permit (gas lines, panel/service electrical, structural, refrigerant, medical/legal decisions).',
      '  - The fix fails twice, damage is spreading, or cost/risk outgrows DIY — bring this plan + photos to a licensed pro; it saves them time and you money.',
      '','Static service: this plan was generated in your browser, free, no account. Saved cases work on-device only; non-static upgrades (cloud vision, cloud-synced cases, live handoff) are spec-ready in the capability registry, not deployed — nothing was uploaded.',
      'By Anonymous of Peace.');
    return L.join('\\n');
  }
  function orgPlan(D, job, size) {
    size = Math.max(1, Math.min(50, parseInt(size, 10) || 5));
    var team = [job], seen = {}; seen[job.id] = 1;
    var queue = (job.works || []).slice();
    while (team.length < size && queue.length) {
      var id = queue.shift(); if (seen[id]) continue; seen[id] = 1;
      var j = byId(D, id); if (!j) continue;
      team.push(j); (j.works || []).forEach(function (w) { if (!seen[w]) queue.push(w); });
    }
    var L = ['Organization plan — service network built around ' + job.title,
      'Field: ' + job.field + ' · Services/products in network: ' + team.length,
      'Free to use. No fake employees — every entry below is a service the AI/program does in-page or a product website; an organization is covered by networking those services, not by pretending people are hired.', '',
      'SERVICE NETWORK (cover needs in this order)'];
    team.forEach(function (j, i) {
      var sv = serviceFor(j);
      L.push((i + 1) + '. ' + j.title + ' [' + sv.kind + ' · static, free] — ' + (j.org || j.family));
      L.push('   Does now: guided flow + calculator + generator + AI help. Outputs: ' + j.outputs.slice(0, 2).join('; '));
      L.push('   Page: job.html?id=' + j.id);
    });
    L.push('', 'HOW THE NETWORK COVERS THE ORGANIZATION',
      '- ' + job.title + ' is the center service; each connected service hands off through its deliverables above.',
      '- Daily: run the checklists. Weekly: numbers, quality, next need. Add services from the works-with network as demand proves out.',
      '- Human/licensed help is escalated honestly where law or safety requires it — never faked.',
      '', 'FIRST 30 DAYS', '[ ] Week 1: offers, prices (calculators), tools, checklists live',
      '[ ] Week 2: first customers/cases through the service pages, measure time and quality',
      '[ ] Week 3: fix the biggest bottleneck, document the process',
      '[ ] Week 4: review money, safety, satisfaction; decide next service to add',
      '', 'Filed in Singularity Jobs Universe · ' + hashId(job.id + ':' + size) + ' · Free to use · By Anonymous of Peace');
    return { text: L.join('\n'), team: team, services: team };
  }
  function specSheet(D, job) {
    var L = [job.title + ' — ' + serviceFor(job).kind + ' website specification', serviceFor(job).headline, 'Filed: ' + hashId(job.id),
      'Field: ' + job.field + ' · Family: ' + job.family + ' · Organization role: ' + job.org, '',
      'WHAT THIS JOB DOES', job.tasks.map(function (t) { return '- ' + t; }).join('\n'), '',
      'TOOLS', job.tools.join(' · '), '', 'GENERATOR OUTPUTS', job.outputs.map(function (o) { return '- ' + o; }).join('\n'), '',
      'CALCULATOR', (CALCS[job.calc] || CALCS.rate).label + ' — real math on the job page, your numbers in, answer out.', '',
      'WORKS WITH (service network — organization coverage)'];
    (job.works || []).forEach(function (id) { var j = byId(D, id); if (j) L.push('- ' + j.title + ' (job.html?id=' + id + ')'); });
    L.push('', 'AI HELP', 'Ask Singularity with this job as context from the job page; answers-only, questions stay on device.',
      '', 'HONEST LABEL', 'Template-derived starting point to tailor. No salary/employment statistics. Check licensing where required.',
      'Free to use · By Anonymous of Peace');
    return L.join('\n');
  }
  var NEED_RULES = [
    [/code|software|app|web|data|ai|computer|developer|engineer/i, 'Software & IT', 'project'],
    [/health|nurse|patient|clinic|care|medical|therapy/i, 'Healthcare', 'caseload'],
    [/build|repair|install|construct|trade|fix/i, 'Trades & Construction', 'materials'],
    [/teach|tutor|school|learn|train/i, 'Education', 'class'],
    [/sell|market|brand|social|content|video|design/i, 'Media, Arts & Design', 'commission'],
    [/money|tax|book|finance|insurance|bank/i, 'Business, Finance & Operations', 'rate'],
    [/drive|deliver|ship|warehouse|route|freight/i, 'Transportation & Logistics', 'route'],
    [/food|farm|animal|garden|cook/i, 'Agriculture, Food & Animals', 'materials'],
    [/law|legal|court|permit|safety|security/i, 'Law, Government & Public Safety', 'caseload']
  ];
  function makeNeed(D, title, field, need) {
    title = (title || 'New Job').trim() || 'New Job'; need = (need || '').trim();
    var calcKind = 'rate';
    if (!field) {
      for (var i = 0; i < NEED_RULES.length; i++) {
        if (NEED_RULES[i][0].test(title + ' ' + need)) { field = NEED_RULES[i][1]; calcKind = NEED_RULES[i][2]; break; }
      }
      if (!field) field = 'Creator, Gig & AI-Era';
    } else {
      for (var k = 0; k < NEED_RULES.length; k++) if (NEED_RULES[k][1] === field) calcKind = NEED_RULES[k][2];
    }
    var id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new-job';
    var anchors = search(D, '', field).slice(0, 3).map(function (j) { return j.id; });
    ['operations-manager', 'accountant'].forEach(function (a) { if (byId(D, a) && anchors.indexOf(a) < 0) anchors.push(a); });
    var job = { id: id, title: title, field: field, family: 'New need — generated on the spot', calc: calcKind,
      works: anchors.slice(0, 5),
      tasks: ['Define the offer: who it helps, what done looks like' + (need ? ' — need stated: ' + need : ''),
        'Do the core work in small, checkable steps', 'Price it with the calculator; confirm scope in writing',
        'Deliver, document, and ask for feedback', 'Improve the checklist every job; automate repeats'],
      tools: ['Phone/computer', 'Checklist + calendar', 'Calculator on this page', 'Singularity AI help', 'Payment/invoice tool'],
      outputs: ['Written offer + price', 'Work checklist', 'Delivered result + proof', 'Follow-up / next-step note'],
      org: 'New service — center of its own service network' };
    var text = specSheet(D, job) + '\n\nGENERATED ON THE SPOT\nThis job was not in the directory, so the universal generator made its full website spec now.\nFiled locally as ' + hashId(id + ':' + need) + '. Hourly coverage adds it to the directory permanently.\nSpeck route: ask Singularity "Make a ' + title + ' speck" for the full specification.';
    return { job: job, text: text, filedId: hashId(id + ':' + need) };
  }

  /* Hourly queue #2/#3: specialty depth + task-level mini-services.
     Specialties open through the universal generator (same guided shell)
     until hourly coverage files them permanently — labeled generated. */
  var SPECIALTY = [
    [/nurse|nursing/i, ['ICU','ER','OR / perioperative','Oncology','Pediatrics','Home health','School','Telehealth']],
    [/teacher|tutor|instructor/i, ['Early childhood','Elementary','Middle school','High school','Special education','ESL','Online','Test prep']],
    [/electrician/i, ['Residential','Commercial','Industrial','Solar / EV charging','Low voltage','Service & repair']],
    [/plumber|pipefitter/i, ['Residential service','Drain & sewer','Water heaters','New construction','Backflow','Gas piping (licensed)']],
    [/engineer/i, ['Design','Field / site','Test & commissioning','Maintenance & reliability','Project delivery','Research']],
    [/developer|programmer|software/i, ['Frontend','Backend','Mobile','APIs & integrations','DevOps / cloud','AI features','Accessibility']],
    [/mechanic|technician/i, ['Diagnostics','Preventive maintenance','Repair & rebuild','Inspection','Emergency callout']],
    [/farmer|grower|rancher/i, ['Soil & irrigation','Livestock','Equipment','Harvest & storage','Direct sales']],
    [/attorney|lawyer|paralegal/i, ['Intake & evidence','Documents & filing','Negotiation support','Court preparation','Compliance']]
  ];
  var FIELD_SPECIALTY = {
    'Healthcare':['Acute care','Outpatient','Home / community','Telehealth','Prevention'],
    'Education':['In person','Online','Special needs','Adult learners','Assessment'],
    'Trades & Construction':['Residential','Commercial','Industrial','Repair & maintenance','New build'],
    'Software & IT':['Web','Mobile','Cloud','Data / AI','Security','Accessibility'],
    'Engineering':['Design','Build','Test','Operate & maintain','Research'],
    'Business, Finance & Operations':['Small business','Enterprise','Nonprofit','Freelance / gig','Compliance'],
    'Manufacturing & Production':['Prototype','Small batch','Production line','Quality','Repair'],
    'Transportation & Logistics':['Local','Long haul','Warehouse','Last mile','Fleet'],
    'Agriculture, Food & Animals':['Small farm','Commercial','Direct-to-customer','Organic / regenerative','Processing']
  };
  function specialtiesFor(job){
    var mods=null;
    for(var i=0;i<SPECIALTY.length;i++) if(SPECIALTY[i][0].test(job.title)){ mods=SPECIALTY[i][1]; break; }
    if(!mods) mods=FIELD_SPECIALTY[job.field]||['Beginner-friendly','Professional','Emergency / urgent','Online / remote','Business / organization'];
    return mods.map(function(m){
      var title=job.title+' — '+m;
      return { title:title, modifier:m, generated:true,
        href:'job.html?need='+encodeURIComponent(title)+'&field='+encodeURIComponent(job.field)+'&about='+encodeURIComponent('Specialty of '+job.title+': '+m+'. Same guided photo/video fix shell, calculator, generator, service network.') };
    });
  }
  function taskPlan(D, job, index, goal){
    var task=(job.tasks||[])[index]||(job.tasks||[])[0]||'Do the core work';
    var L=[job.title+' — task mini-service: '+task,
      serviceFor(job).headline,'Free to use. No fake employees. Goal: '+((goal||'').trim()||'finish this task safely and prove it'),'',
      '1) SAFETY FIRST',safetyFor(job),'',
      '2) TOOLS / INPUTS'];
    (job.tools||[]).forEach(function(t){ L.push('  [ ] '+t); });
    L.push('  [ ] Price/time check: '+(CALCS[job.calc]||CALCS.rate).label+' on this page, your real numbers','',
      '3) DO IT IN CHECKABLE STEPS',
      '  [ ] Define done for this task in one sentence; photo/video the starting state (stays on your device)',
      '  [ ] '+task,
      '  [ ] Work small; check after each sub-step; if reality differs from the plan, stop and re-describe the problem in the guided-fix box above',
      '  [ ] Photo/video the result; note parts, costs, time','',
      '4) VERIFY','  [ ] Test under normal use, twice','  [ ] Deliverables touched: '+(job.outputs||[]).join('; '),'',
      '5) RECORD & ESCALATE','  [ ] Save this plan with before/after media and receipts · Filed: '+hashId(job.id+':task:'+index),
      '  [ ] License/permit/emergency line crossed = stop, licensed professional or emergency services, bring this plan',
      '','By Anonymous of Peace.');
    return L.join('\n');
  }

  /* Hourly queue #4/#5 (2026-12-28): organization TYPES + industry
     verticals. Corrected framing: an organization type is a bundle of
     doable in-page services/products with budget math and a 30/60/90
     operating plan — never a fake staff/hire chart. Human/licensed
     roles are escalation points, labeled. Industry verticals reuse the
     same guided shell, generated on the spot, labeled template. */
  var ORG_TYPES = [
    ['startup','Startup','entrepreneur','Validate an offer, price it, ship the first version, measure.'],
    ['software-product','Software product company','product-manager-software','Roadmap, build, QA, support and pricing services for one product.'],
    ['clinic','Clinic / health practice','clinic-manager','Intake, scheduling, records organization, follow-up. Care itself is licensed-human work.'],
    ['restaurant','Restaurant / cafe','restaurant-manager','Menu costing, prep checklists, ordering, service flow, food safety.'],
    ['bakery-food','Bakery / food production','bakery-production-worker','Batch planning, costing, food-safety and sell-through tracking.'],
    ['factory','Factory / manufacturing plant','manufacturing-engineer','Throughput, quality, maintenance and safety services for a line.'],
    ['workshop','Workshop / maker studio','art-director','Design, spec, make, price and sell physical products.'],
    ['agency','Agency / consultancy','marketing-manager','Client intake, deliverables, pricing and reporting services.'],
    ['nonprofit','Nonprofit / community org','nonprofit-program-manager','Programs, grants, volunteers coordination and impact records.'],
    ['school','School / training center','school-administrator-public','Classes, scheduling, learner records and assessment services.'],
    ['childcare','Childcare center','childcare-provider','Daily care routines, safety, family communication. Licensing is real and local.'],
    ['farm','Farm / food business','farm-manager','Planting/livestock plans, inputs, harvest and direct-sales math.'],
    ['retail-shop','Retail shop','store-manager','Stock, pricing, display, sales and restock services.'],
    ['ecommerce','E-commerce store','sales-manager','Listings, pricing, fulfillment checklists and returns flow.'],
    ['construction','Construction firm','general-contractor','Estimating, scheduling, safety and subcontractor coordination.'],
    ['trades-service','Trades service company','plumber','Dispatch-style intake, guided fix, quoting and invoicing checklists.'],
    ['repair-shop','Repair shop','auto-mechanic','Diagnosis intake, estimate, repair record and verify steps.'],
    ['law-office','Law office','attorney','Intake, evidence organization, documents and deadlines. Advice is licensed-human work.'],
    ['logistics','Logistics / fleet operation','fleet-manager','Routes, loads, maintenance and delivery proof services.'],
    ['hotel','Hotel / lodging','hotel-manager','Booking, housekeeping, maintenance and guest-service flows.'],
    ['real-estate','Real estate brokerage','real-estate-broker','Listings, showings, offers paperwork organization, closing checklist.'],
    ['gym','Gym / fitness studio','gym-manager','Classes, memberships, programming and safety services.'],
    ['events','Event company','event-planner','Run-of-show, vendors, budget and day-of checklists.'],
    ['research-lab','Research lab','laboratory-manager','Experiments, records, safety and reporting services.'],
    ['creator-business','Creator business','content-creator','Content pipeline, offers, audience and revenue tracking.'],
    ['government-office','Government / public office','city-manager-support','Permits, records, public requests and meeting organization.'],
    ['energy-service','Energy / utility service','electrician','Install, inspect, maintain and document energy systems safely.'],
    ['general-business','General small business','business-owner','Offer, money, operations and customer services in one bundle.']
  ].map(function(o){ return { id:o[0], title:o[1], center:o[2], does:o[3] }; });
  function orgTypeById(id){ for(var i=0;i<ORG_TYPES.length;i++) if(ORG_TYPES[i].id===id) return ORG_TYPES[i]; return null; }
  function orgTypePlan(D, typeId, input){
    var t = orgTypeById(typeId) || ORG_TYPES[ORG_TYPES.length-1];
    input = input || {};
    function n(k,d){ var x=parseFloat(input[k]); return isFinite(x)&&x>=0?x:d; }
    var fixed=n('fixed',3000), varCost=n('varCost',20), price=n('price',80), customers=n('customers',60), setup=n('setup',5000);
    var margin=price-varCost, breakEven=margin>0?Math.ceil(fixed/margin):0;
    var rev=price*customers, costs=fixed+varCost*customers, profit=rev-costs;
    var center=byId(D,t.center), net=center?orgPlan(D,center,8):null;
    var L=[t.title+' — organization service bundle (ready to go, self-sufficient)',
      'What it does: '+t.does,
      'Free to use. No fake employees — every function below is a service/product page that does the work in-page with you; licensed/human roles are escalation points, never faked.',
      'Center service: '+(center?center.title+' (job.html?id='+center.id+')':t.center),'',
      'BUDGET / BREAK-EVEN (your numbers, real math)',
      '  One-time setup: '+money(setup),
      '  Monthly fixed costs: '+money(fixed)+' · Variable cost per customer: '+money(varCost)+' · Price per customer: '+money(price),
      '  Margin per customer: '+money(margin),
      margin>0 ? '  Break-even: '+breakEven+' customers/month ('+breakEven+' x '+money(margin)+' covers '+money(fixed)+' fixed)'
               : '  Break-even: NEVER at this price — price must exceed variable cost per customer.',
      '  At '+customers+' customers/month: revenue '+money(rev)+' - costs '+money(costs)+' = '+(profit>=0?'profit ':'loss ')+money(Math.abs(profit))+'/month',
      profit>0 ? '  Setup payback at that rate: '+num(setup/profit,1)+' months' : '  Setup payback: not until monthly profit is positive.','',
      'SERVICE NETWORK (functions, in cover order)'];
    if(net) net.services.forEach(function(j,i){ L.push('  '+(i+1)+'. '+j.title+' ['+serviceFor(j).kind+'] — job.html?id='+j.id+' — outputs: '+j.outputs.slice(0,2).join('; ')); });
    L.push('','30 / 60 / 90 DAY OPERATING PLAN',
      '[ ] Days 1-30: offer + prices written, tools/checklists live, first customers/cases through the service pages, safety + licensing check done',
      '[ ] Days 31-60: fix the biggest bottleneck, document repeat work as checklists, track break-even weekly against the math above',
      '[ ] Days 61-90: quality + money review, add the next service from the network only where demand proved out, decide scale/stay/pivot','',
      'DAILY / WEEKLY',
      '[ ] Daily: intake, guided-fix/service queue, money in/out, safety check',
      '[ ] Weekly: numbers vs break-even, quality spot-check, next need from the universal generator','',
      'HONEST LABELS',
      '- Template bundle to tailor; no revenue, salary or market statistics claimed. Your inputs drive every number above.',
      '- Permits, licensing, tax and employment law are local and real — verify before operating; this plan organizes, it does not authorize.',
      '- Static: generated in your browser, free, nothing uploaded. Photo/video intake on each service page stays on device; cloud vision not deployed.',
      'Filed: '+hashId('org:'+t.id)+' · By Anonymous of Peace.');
    return { text:L.join('\n'), type:t, breakEven:breakEven, profit:profit, revenue:rev, costs:costs };
  }
  var INDUSTRIES = ['Healthcare','Finance & insurance','Manufacturing','Construction','Retail & e-commerce','Hospitality & food','Education','Government & public sector','Energy & utilities','Transportation & logistics','Agriculture & food','Media & entertainment','Real estate','Legal services','Nonprofit & community','Technology & software','Sports & fitness','Home & personal services'];
  function industriesFor(job){
    return INDUSTRIES.map(function(ind){
      var title=job.title+' in '+ind;
      return { industry:ind, title:title, generated:true,
        href:'job.html?need='+encodeURIComponent(title)+'&field='+encodeURIComponent(job.field)+'&about='+encodeURIComponent('Industry vertical: '+job.title+' working in '+ind+'. Same guided photo/video shell, calculator, generator, service network. What changes: customers, vocabulary, compliance, tools, metrics, safety.') };
    });
  }
  function industryPlan(D, job, industry){
    industry=(industry||'').trim()||INDUSTRIES[0];
    var L=[job.title+' in '+industry+' — industry vertical plan (generated, same guided shell)',
      serviceFor(job).headline,'Free to use. No fake employees, no fake credentials.',
      '','WHAT CHANGES IN '+industry.toUpperCase(),
      '[ ] Customers/users here: name them, their words for the problem, what done looks like to them',
      '[ ] Vocabulary + documents: learn the forms, records and handoffs this industry actually uses',
      '[ ] Compliance: list licenses/permits/privacy/safety rules that apply here — verify locally, never assume',
      '[ ] Tools: '+(job.tools||[]).join(' · ')+' — mark which change for '+industry,
      '[ ] Metrics: pick 3 numbers (time, cost, quality) and track them weekly with the calculator on this page',
      '','DO THE WORK','  Safety: '+safetyFor(job)];
    (job.tasks||[]).forEach(function(t,i){ L.push('  [ ] '+(i+1)+'. '+t+' — adapted for '+industry); });
    L.push('','VERIFY + RECORD','[ ] Deliverables: '+(job.outputs||[]).join('; '),
      '[ ] Photo/video before-after stays on device; cloud vision not deployed, no fake vision claim',
      '[ ] Escalate licensed/emergency lines to real professionals with this plan attached',
      '','Filed: '+hashId(job.id+':industry:'+industry)+' · Template to tailor, no industry statistics claimed · By Anonymous of Peace.');
    return L.join('\n');
  }

  /* Hourly queue #6 (2026-12-28): complete-set package per occupation.
     Live in-page generator for every job: database pair records,
     generator, calculator, AI context, speck/patent draft, official-
     version spec, app + accessible parity. Catalog merge of these
     packages stays Justin's call (package-only); nothing here claims
     a filed patent, researched depth, or a merged catalog entry. */
  function completeSet(D, job){
    var svc=serviceFor(job), calcDef=CALCS[job.calc]||CALCS.rate;
    var works=(job.works||[]).map(function(id){ var j=byId(D,id);
      return j?{id:j.id,title:j.title,href:'job.html?id='+j.id}:null; }).filter(Boolean);
    var components=[
      ['service-website-2.0','live','job.html?id='+job.id],
      ['original-plain-website','live','job-original.html?id='+job.id],
      ['public-database-record','generated-in-page','databases/database.html?db=job:'+job.id],
      ['signature-database-record','generated-in-page','databases/database-original.html?db=job:'+job.id],
      ['generator','live-in-page','checklist + spec + task + guided-fix generators on this page'],
      ['calculator','live-in-page',calcDef.label],
      ['ai-context','live-route','Singularity solver with this job as context; answers-only'],
      ['speck-patent-draft','generated-draft-not-filed','full speck route: Make a '+job.title+' speck'],
      ['official-version-spec','generated-in-page','this package, official-version section'],
      ['separate-app-package','generated-in-page',job.id+'-app-package.json'],
      ['accessible-parity','live','accessible.html + accessible.txt']];
    var record={ id:job.id, title:job.title, field:job.field, family:job.family,
      kind:svc.kind, tasks:job.tasks, tools:job.tools, outputs:job.outputs,
      organizationRole:job.org, calculator:job.calc, worksWith:works,
      specialties:specialtiesFor(job).map(function(s){return s.title;}),
      industries:INDUSTRIES.slice(), safety:safetyFor(job),
      symptoms:symptomsFor(job) };
    var manifest={ packageId:hashId('complete:'+job.id), job:job.id, title:job.title,
      field:job.field, family:job.family, kind:svc.kind, free:true,
      catalogMerge:'package-only — merge is Justin\'s call, not merged by this generator',
      components:components.map(function(c){return {name:c[0],status:c[1],where:c[2]};}),
      publicRecord:record,
      signatureRecord:{ id:'SIG-'+job.id, source:job.id,
        note:'Signature edition: same facts, Signature presentation; generated, labeled, never reduced.',
        record:record },
      generator:{ inputs:['goal','problem description','photo/video on-device','calculator numbers'],
        outputs:['checklist','spec sheet','task plan','guided fix plan','organization plan','this complete-set package'] },
      ai:{ route:'Singularity solver, job context attached', answersOnly:true,
        cloudVision:'not deployed — photo/video stays on device, no fake vision claim' },
      speckDraft:{ title:job.title+' — service speck (draft, not filed)',
        sections:['purpose','inputs','safety + escalation','tools/parts','steps','calculator','verify','record','failure modes'] },
      officialVersion:{ name:'The Signature '+job.title+' Service',
        rule:'official version = this package + live page; template-derived until researched depth lands' },
      honestLabels:['template-derived family starting point, not per-job researched depth',
        'no salary/employment statistics','no fake employees, credentials, or vision',
        'licensing/permits verified locally where required','patent/speck is a draft, not filed'] };
    manifest.checksum=hashId(JSON.stringify([manifest.packageId,job.id,job.title,job.tasks,job.tools,job.outputs,works.map(function(w){return w.id;})]));
    var L=[job.title+' — COMPLETE-SET PACKAGE (ready to go, self-sufficient)',
      svc.headline,'Free to use. No fake employees. Package: '+manifest.packageId+' · Checksum: '+manifest.checksum,
      'Field: '+job.field+' · Family: '+job.family+' · Kind: '+svc.kind,'',
      'COMPONENTS (honest status each)'];
    components.forEach(function(c,i){ L.push('  '+(i+1)+'. '+c[0]+' ['+c[1]+'] — '+c[2]); });
    L.push('','DATABASE PAIR','  Public record: '+job.id+' — tasks/tools/outputs/works-with below, full file, never reduced.',
      '  Signature record: SIG-'+job.id+' — same facts, Signature presentation, generated + labeled.',
      '  Catalog merge: package-only — merging into the master catalog is Justin\'s call; this download does not merge anything.','',
      'TASKS'); (job.tasks||[]).forEach(function(t){ L.push('  - '+t); });
    L.push('','TOOLS','  '+(job.tools||[]).join(' · '),'','DELIVERABLES');
    (job.outputs||[]).forEach(function(o){ L.push('  - '+o); });
    L.push('','GENERATOR','  Give: goal / problem / photo-video (on-device) / numbers. Get: checklist, spec, task plan, guided fix, organization plan, this package — downloadable .txt + .json.',
      '','CALCULATOR','  '+calcDef.label+' — real math, your numbers, on this page.','',
      'AI','  Singularity solver with job context, answers-only. Cloud vision not deployed; no fake vision claim.','',
      'SPECK / PATENT DRAFT (not filed)','  Sections: purpose · inputs · safety+escalation · tools/parts · steps · calculator · verify · record · failure modes.',
      '  Full route: ask Singularity "Make a '+job.title+' speck".','',
      'OFFICIAL VERSION','  The Signature '+job.title+' Service = live page + this package.','',
      'WORKS-WITH SERVICE NETWORK');
    works.forEach(function(w){ L.push('  - '+w.title+' — job.html?id='+w.id); });
    L.push('','SAFETY + ESCALATION','  '+safetyFor(job),
      '  License/permit/emergency line crossed = stop, licensed professional or emergency services, bring this package.','',
      'HONEST LABELS');
    manifest.honestLabels.forEach(function(h){ L.push('  - '+h); });
    L.push('','Filed: '+manifest.packageId+' · By Anonymous of Peace.');
    return { text:L.join('\n'), manifest:manifest, json:JSON.stringify(manifest,null,1),
      components:components, checksum:manifest.checksum };
  }

  /* Hourly queue #7/#8/#9 (2026-12-28): per-job depth profile,
     emerging-jobs watch, plain-language + Spanish shell, screen-reader
     pass. Depth is a structured research/work profile generated from
     the family record — honest label: NOT per-job researched fact, no
     invented licensing, salary, or credential claims; it tells the
     user exactly what to verify and where (official board, maker
     manual, local code) before relying on it. */
  function depthProfile(D, job){
    var svc=serviceFor(job), calcDef=CALCS[job.calc]||CALCS.rate;
    var works=(job.works||[]).map(function(id){ var j=byId(D,id); return j?j.title+' (job.html?id='+id+')':null; }).filter(Boolean);
    var L=[job.title+' — DEPTH PROFILE (ready to go, self-sufficient)',
      svc.headline,'Free to use. No fake employees, credentials, or vision.',
      'Field: '+job.field+' · Family: '+job.family+' · Kind: '+svc.kind,'',
      'HONEST LABEL','  Structured depth profile generated from this occupation record.',
      '  It is a work/research scaffold, not per-job researched fact and not a credential.',
      '  Verify licensing, permits, codes and credentials with the official source for your place before paid or regulated work.','',
      'A WORKING DAY / WEEK','  [ ] Intake: describe the need, photo/video on device, deadline, budget, safety/license limits',
      '  [ ] Plan: pick the task mini-service, run the calculator ('+calcDef.label+'), list tools/parts'];
    (job.tasks||[]).forEach(function(t,i){ L.push('  [ ] Core work '+(i+1)+': '+t); });
    L.push('  [ ] Verify: test the normal way twice; compare deliverables: '+(job.outputs||[]).join('; '),
      '  [ ] Record: before/after photos, costs, time, what worked, next maintenance/follow-up',
      '  [ ] Weekly: review numbers, quality, complaints, safety near-misses; fix the biggest bottleneck','',
      'TOOLS — DEEPEN THIS LIST WITH YOUR REAL KIT');
    (job.tools||[]).forEach(function(t){ L.push('  [ ] '+t+' — own / rent / substitute? condition? calibration or expiry?'); });
    L.push('  [ ] Safety gear for this work; first aid; phone/camera; backup of records','',
      'QUALITY CHECKS (done means all true)',
      '  [ ] Deliverables complete: '+(job.outputs||[]).join('; '),
      '  [ ] No new damage, leak, error, hazard, or unresolved warning sign',
      '  [ ] Customer/user can operate or use the result and knows the limits',
      '  [ ] Price, time, parts and warranty/follow-up written down, not remembered','',
      'COMMON FAILURE MODES — CHECK BEFORE THEY COST YOU',
      '  - Skipping safety/license check; wrong part/spec; no backup or before-photo',
      '  - Quoting without the calculator; scope creep with no written change',
      '  - Declaring done without the verify step; no record for the next person','',
      'ENTRY PATH — VERIFY, DO NOT ASSUME',
      '  [ ] Official licensing/credential board for your state/country: is a license required for this exact work?',
      '  [ ] Training routes that exist locally (school, apprenticeship, employer, self-study) — compare cost/time yourself',
      '  [ ] Practice on low-risk work first; portfolio/record of finished, verified jobs',
      '  [ ] Insurance, permits, taxes, contracts: check local rules before charging money',
      '  No salary or employment statistics are claimed here.','',
      'RESEARCH CHECKLIST — SOURCES THAT OUTRANK THIS PAGE',
      '  [ ] Official licensing board / local code / permit office for regulated steps',
      '  [ ] Manufacturer manual for the exact model/material you are touching',
      '  [ ] Safety data / professional association guidance for hazards in: '+job.family,
      '  [ ] Write the source + date next to anything you rely on; this profile never invents a citation','',
      'SAFETY + ESCALATION','  '+safetyFor(job),
      '  Emergency, license, or permit line crossed = stop; licensed professional or emergency services; bring this profile + photos.','',
      'WORKS-WITH SERVICE NETWORK');
    works.forEach(function(w){ L.push('  - '+w); });
    L.push('','Filed: '+hashId('depth:'+job.id)+' · By Anonymous of Peace.');
    return L.join('\n');
  }
  var EMERGING=[
    ['AI Agent Auditor','Creator, Gig & AI-Era','Checks AI agents for errors, unsafe actions and wasted cost before they run live.'],
    ['AI Workflow Designer','Creator, Gig & AI-Era','Turns a business process into checked AI + human steps with fallbacks.'],
    ['Prompt Systems Librarian','Software & IT','Keeps reusable prompts, tests and versions organized and measured.'],
    ['Heat Pump Retrofit Coordinator','Energy, Environment & Utilities','Plans home heat-pump conversions: load, ducts, rebates paperwork, installer handoff.'],
    ['Home Battery Installer Assistant','Energy, Environment & Utilities','Site prep, checklist and commissioning support for home batteries (licensed lines escalated).'],
    ['EV Charger Site Planner','Energy, Environment & Utilities','Surveys parking/power and plans charger installs with permits checklist.'],
    ['Orbital Debris Tracker','Science & Research','Tracks published conjunction data and writes plain-language risk briefs.'],
    ['Drone Roof Inspector','Trades & Construction','Photo/video roof surveys with guided defect checklist; no fake vision.'],
    ['Synthetic Biology Safety Reviewer','Science & Research','Reviews lab plans against biosafety checklists; design-study only, no pathogen work.'],
    ['Telehealth Care Coordinator','Healthcare','Schedules, intake forms and follow-up tracking for remote care.'],
    ['Remote Patient Monitoring Coach','Healthcare','Helps patients use home monitors and escalates readings honestly.'],
    ['Climate Resilience Planner','Energy, Environment & Utilities','Flood/heat/storm readiness plans for homes, farms and small towns.'],
    ['Water Reuse Systems Technician','Energy, Environment & Utilities','Greywater/rainwater system checks with local-code verification.'],
    ['Battery Recycling Sorter','Manufacturing & Production','Safe intake, sorting and records for used batteries.'],
    ['Robot Fleet Tender','Manufacturing & Production','Watches warehouse/service robots, swaps batteries, logs faults.'],
    ['Digital Twin Modeler','Engineering','Builds simple live models of buildings/machines from measured data.'],
    ['Accessibility Auditor (Web)','Software & IT','Screen-reader, keyboard and contrast checks with fix lists.'],
    ['Plain-Language Editor','Media, Arts & Design','Rewrites forms and instructions so anyone can follow them.'],
    ['Short-Form Video Producer','Creator, Gig & AI-Era','Scripts, shoots and edits short videos with captions.'],
    ['Livestream Shopping Host','Creator, Gig & AI-Era','Live product demos with honest specs and order checklists.'],
    ['Gig Route Optimizer','Transportation & Logistics','Plans delivery routes, fuel and time with real calculator math.'],
    ['Last-Mile Cargo Bike Courier','Transportation & Logistics','Bike delivery planning, load safety and proof-of-delivery records.'],
    ['Vertical Farm Grower Assistant','Agriculture, Food & Animals','Light/water/nutrient logs and harvest checklists for indoor farms.'],
    ['Food Waste Recovery Coordinator','Agriculture, Food & Animals','Matches surplus food to kitchens with safety/time records.'],
    ['Senior Tech Companion','Social, Nonprofit & Community','Patient phone/computer help, scam checks and family update notes.'],
    ['Disaster Recovery Case Manager','Social, Nonprofit & Community','Forms, deadlines and document tracking after storms/fires.'],
    ['Microgrid Operator Assistant','Energy, Environment & Utilities','Monitors small grids, logs outages, escalates faults.'],
    ['3D Print Farm Operator','Manufacturing & Production','Queues prints, maintains machines, quality-checks parts.'],
    ['Chip Packaging Technician','Manufacturing & Production','Assembly/test support for semiconductor packaging lines.'],
    ['Space Tourism Safety Briefer','Hospitality, Retail & Personal Services','Plain-language safety briefings and readiness checklists (speculative field, labeled).'],
    ['Virtual Event Producer','Media, Arts & Design','Runs online events: speakers, captions, recording, backup plan.'],
    ['AI Tutor Supervisor','Education','Checks AI tutoring answers, sets guardrails, tracks learner progress.'],
    ['Care Robot Companion Operator','Healthcare','Supervises assistive robots in homes; human care lines never faked.'],
    ['Carbon Accounting Assistant','Business, Finance & Operations','Collects energy/fuel records and builds auditable totals.'],
    ['Circular Design Consultant','Engineering','Designs products for repair, reuse and disassembly.'],
    ['Neighborhood Repair Cafe Organizer','Social, Nonprofit & Community','Runs fix-it events: intake, safety, parts, records.']
  ].map(function(e){ return { title:e[0], field:e[1], about:e[2], generated:true,
    href:'job.html?need='+encodeURIComponent(e[0])+'&field='+encodeURIComponent(e[1])+'&about='+encodeURIComponent(e[2]+' Emerging-jobs watch: same guided photo/video shell, calculator, generator, service network.') }; });
  function plainSummary(job, lang){
    var tasks=(job.tasks||[]).slice(0,4), outs=(job.outputs||[]).slice(0,3);
    if(lang==='es'){
      return [job.title+' — resumen en lenguaje sencillo',
        'Este servicio es gratis. No hay empleados falsos: esta pagina hace el trabajo contigo.',
        'Puedes mostrar una foto o video. El archivo se queda en tu telefono; no se sube nada.',
        'Describe el problema con tus palabras. La pagina te guia paso a paso: seguridad primero, herramientas, pasos, prueba final y registro.',
        'Trabajo principal: '+tasks.join('; ')+'.',
        'Resultado: '+outs.join('; ')+'.',
        'Seguridad: si hay peligro, llama a emergencias. Si el trabajo necesita licencia o permiso, busca un profesional con licencia.',
        'Nota honesta: el titulo del oficio y las tareas vienen del registro en ingles; esta plantilla en espanol cubre el servicio. Verifica licencias en tu lugar.',
        'Por Anonymous of Peace.'].join('\n');
    }
    if(lang==='fr'){
      return [job.title+' — résumé en langage simple',
        'Ce service est gratuit. Il n\'y a pas de faux employés : cette page fait le travail avec vous.',
        'Vous pouvez montrer une photo ou une vidéo. Le fichier reste sur votre téléphone ; rien n\'est envoyé.',
        'Décrivez le problème avec vos mots. La page vous guide étape par étape : sécurité d\'abord, outils, étapes, test final et registre.',
        'Travail principal : '+tasks.join('; ')+'.',
        'Résultat : '+outs.join('; ')+'.',
        'Sécurité : en cas de danger, appelez les urgences. Si le travail exige une licence ou un permis, cherchez un professionnel agréé.',
        'Note honnête : le titre du métier et les tâches viennent du registre en anglais ; ce modèle en français couvre le service. Vérifiez les licences chez vous.',
        'Par Anonymous of Peace.'].join('\n');
    }
    if(lang==='pt'){
      return [job.title+' — resumo em linguagem simples',
        'Este serviço é gratuito. Não há funcionários falsos: esta página faz o trabalho com você.',
        'Você pode mostrar uma foto ou vídeo. O arquivo fica no seu telefone; nada é enviado.',
        'Descreva o problema com suas palavras. A página guia você passo a passo: segurança primeiro, ferramentas, passos, teste final e registro.',
        'Trabalho principal: '+tasks.join('; ')+'.',
        'Resultado: '+outs.join('; ')+'.',
        'Segurança: se houver perigo, chame a emergência. Se o trabalho precisa de licença ou permissão, procure um profissional licenciado.',
        'Nota honesta: o título da profissão e as tarefas vêm do registro em inglês; este modelo em português cobre o serviço. Verifique licenças no seu lugar.',
        'Por Anonymous of Peace.'].join('\n');
    }
    if(lang==='de'){
      return [job.title+' — Zusammenfassung in einfacher Sprache',
        'Dieser Dienst ist kostenlos. Es gibt keine falschen Mitarbeiter: diese Seite erledigt die Arbeit mit Ihnen.',
        'Sie können ein Foto oder Video zeigen. Die Datei bleibt auf Ihrem Telefon; nichts wird hochgeladen.',
        'Beschreiben Sie das Problem in Ihren Worten. Die Seite führt Sie Schritt für Schritt: Sicherheit zuerst, Werkzeuge, Schritte, Endtest und Protokoll.',
        'Hauptarbeit: '+tasks.join('; ')+'.',
        'Ergebnis: '+outs.join('; ')+'.',
        'Sicherheit: Bei Gefahr rufen Sie den Notruf. Braucht die Arbeit eine Lizenz oder Genehmigung, suchen Sie einen lizenzierten Fachbetrieb.',
        'Ehrlicher Hinweis: Berufsname und Aufgaben stammen aus dem englischen Register; diese deutsche Vorlage deckt den Dienst ab. Prüfen Sie Lizenzen vor Ort.',
        'Von Anonymous of Peace.'].join('\n');
    }
    return [job.title+' — plain-language summary',
      'This service is free. There are no fake employees: this page does the work with you.',
      'You can show a photo or video. The file stays on your phone; nothing is uploaded.',
      'Say the problem in your own words. The page guides you step by step: safety first, tools, steps, final test, and a record.',
      'Main work: '+tasks.join('; ')+'.',
      'You get: '+outs.join('; ')+'.',
      'Safety: if anyone is in danger, call emergency services. If the work needs a license or permit, get a licensed professional.',
      'Honest note: this is a starting point to tailor, not a credential. Check licensing where you live.',
      'By Anonymous of Peace.'].join('\n');
  }
  /* Hourly 2026-12-28 06:12: coverage audit fields>families>
     occupations>specialties>tasks + website-types map, and plain
     summaries in French/Portuguese/German beside English/Spanish.
     Counts are computed from the live directory, never hand-claimed;
     generated pages are labeled generated; gaps named, not hidden. */
  var WEBSITE_TYPES=[
    ['service','Do-it service page','guided fix + image/video intake + checklist, in-page'],
    ['product','Product website','design/price/spec/package a thing made, in-page'],
    ['calculator','Calculator page','tailored real-math calculator on every job page'],
    ['generator','Generator page','checklist/spec/complete-set downloads generated on the spot'],
    ['database','Database pair','public + Signature records via complete-set + own database link'],
    ['ai','AI chat page','Singularity solver route with job context, answers-only'],
    ['organization','Organization bundle','service-network coverage plan, no fake staff'],
    ['accessible','Accessible / plain page','plain html + txt parity, plain summaries en/es/fr/pt/de'],
    ['app','Separate app package','standalone app identity/spec download per job, labeled'],
    ['speck','Speck / patent-draft page','full speck route + complete-set draft, not filed'],
    ['original','Original-version page','plain original beside the 2.0 page'],
    ['universal','Universal new-need page','any missing job/need generated same shell, filed JAH-JOB']];
  function coverageAudit(D){
    var fields={}, families={}, spec=0, tasks=0;
    D.jobs.forEach(function(j){
      fields[j.field]=(fields[j.field]||0)+1;
      families[j.field+'|'+j.family]=1;
      var e=expand(D,j); spec+=specialtiesFor(e).length; tasks+=(e.tasks||[]).length;
    });
    var counts={ fields:Object.keys(fields).length, families:Object.keys(families).length,
      occupations:D.jobs.length, specialties:spec, taskServices:tasks,
      industryPages:D.jobs.length*INDUSTRIES.length, industries:INDUSTRIES.length,
      orgTypes:ORG_TYPES.length, emerging:EMERGING.length, products:PRODUCTS.length,
      websiteTypes:WEBSITE_TYPES.length, languages:5 };
    var L=['JOBS UNIVERSE — COVERAGE AUDIT (computed live from the directory)',
      'Free to use. No fake employees, credentials, vision, or statistics.','',
      'FIELDS > FAMILIES > OCCUPATIONS > SPECIALTIES > TASKS',
      '  Fields: '+counts.fields+' · Families: '+counts.families+' · Occupations: '+counts.occupations,
      '  Specialty pages (generated, same guided shell): '+counts.specialties,
      '  Task mini-services (one per core task): '+counts.taskServices,
      '  Industry verticals (generated): '+counts.occupations+' x '+counts.industries+' = '+counts.industryPages,
      '  Organization-type bundles: '+counts.orgTypes+' · Emerging-jobs watch (generated): '+counts.emerging,
      '  Product websites: '+counts.products+' · Plain-summary languages: en/es/fr/pt/de','',
      'OCCUPATIONS BY FIELD'];
    Object.keys(fields).sort(function(a,b){return fields[b]-fields[a];}).forEach(function(f){
      L.push('  '+f+': '+fields[f]); });
    L.push('','WEBSITE TYPES — EVERY OCCUPATION MAPPED TO EACH TYPE');
    WEBSITE_TYPES.forEach(function(t){ L.push('  ['+t[0]+'] '+t[1]+' — '+t[2]); });
    L.push('','HONEST GAPS — NOT DONE, NOT CLAIMED',
      '  - Master-catalog merge of complete-sets: package-only, Justin\'s call.',
      '  - Per-job researched depth: depth profiles are generated scaffolds to verify, not researched fact.',
      '  - Plain summaries: service template translated; job titles/tasks stay from the English record.',
      '  - Phone + screen-reader verdict: Justin\'s phone is ground truth, still owed.',
      '  - Cloud vision / cloud-synced cases / live handoff: spec-ready, not deployed. Saved cases work on-device only (localStorage, export + import/restore, bring-to-a-pro handoff packet).',
      '','Filed: '+hashId('coverage:'+counts.occupations+':'+counts.specialties+':'+counts.taskServices)+' · By Anonymous of Peace.');
    return { counts:counts, byField:fields, websiteTypes:WEBSITE_TYPES, text:L.join('\n') };
  }
  function jobCoverageMap(D, job){
    var spec=specialtiesFor(job), ind=industriesFor(job);
    var L=[job.title+' — COVERAGE MAP','Free to use. No fake employees.','',
      'WHERE THIS JOB SITS',
      '  Field: '+job.field,'  Family: '+job.family,'  Occupation: '+job.title+' (job.html?id='+job.id+')',
      '  Specialties (generated, same shell): '+spec.map(function(s){return s.modifier;}).join(' · '),
      '  Task mini-services: '+(job.tasks||[]).join(' · '),
      '  Industry verticals (generated): '+ind.map(function(v){return v.industry;}).join(' · '),'',
      'WEBSITE TYPES FOR THIS JOB'];
    WEBSITE_TYPES.forEach(function(t){ L.push('  ['+t[0]+'] '+t[1]+' — '+t[2]); });
    L.push('','PLAIN SUMMARIES: en/es/fr/pt/de on this page (template translated, titles/tasks from English record).',
      'Filed: '+hashId('covermap:'+job.id)+' · By Anonymous of Peace.');
    return L.join('\n');
  }
  /* Hourly 2026-12-28 07:12: saved cases, on-device only. A case holds
     the goal/problem/symptoms/media METADATA (never file content) + the
     generated plan + status/notes, so any occupation service can be
     paused and resumed. Storage is the browser's localStorage in the
     page layer; nothing is uploaded, no account, no cloud sync claim.
     Export (.txt/.json) is the backup; clearing browser data deletes. */
  var CASE_STATUSES=['open','in-progress','waiting-parts','waiting-licensed-pro','done','escalated'];
  function clip(s,max){ s=String(s==null?'':s); return s.length>max?s.slice(0,max):s; }
  function caseRecord(job, input){
    input=input||{};
    var status=CASE_STATUSES.indexOf(input.status)>=0?input.status:'open';
    var media=(input.media||[]).slice(0,20).map(function(m){
      return { name:clip(m&&m.name,120), type:clip(m&&m.type,60),
        size:Math.max(0,parseInt(m&&m.size,10)||0),
        width:Math.max(0,parseInt(m&&m.width,10)||0),
        height:Math.max(0,parseInt(m&&m.height,10)||0) }; });
    var rec={ kind:'jah-job-case', version:1,
      jobId:job.id, jobTitle:job.title, field:job.field, family:job.family,
      goal:clip(input.goal,500), problem:clip(input.problem,2000),
      symptoms:(input.symptoms||[]).slice(0,30).map(function(x){return clip(x,200);}),
      media:media, plan:clip(input.plan,20000), notes:clip(input.notes,2000),
      status:status, savedAt:clip(input.savedAt,40)||'',
      storage:'on-device only (browser localStorage); not uploaded, no account, no cloud sync',
      mediaNote:'photo/video file content is never stored or sent; metadata only' };
    rec.caseId=hashId('case:'+rec.jobId+':'+rec.problem+':'+rec.savedAt+':'+rec.goal);
    rec.checksum=hashId(JSON.stringify([rec.caseId,rec.jobId,rec.problem,rec.status,rec.plan.length]));
    return rec;
  }
  function validateCase(rec){
    if(!rec||rec.kind!=='jah-job-case') return {ok:false,reason:'not a jah-job-case record'};
    if(!rec.jobId||!rec.caseId) return {ok:false,reason:'missing jobId/caseId'};
    if(CASE_STATUSES.indexOf(rec.status)<0) return {ok:false,reason:'unknown status'};
    var expect=hashId(JSON.stringify([rec.caseId,rec.jobId,rec.problem,rec.status,(rec.plan||'').length]));
    if(expect!==rec.checksum) return {ok:false,reason:'checksum mismatch — record altered or corrupt'};
    return {ok:true,reason:'valid on-device case record'};
  }
  function caseText(rec){
    var v=validateCase(rec);
    var L=[rec.jobTitle+' — SAVED CASE '+rec.caseId,
      'Free to use. No fake employees. Saved on this device only — not uploaded, no account, no cloud sync.',
      'Status: '+rec.status+' · Saved: '+(rec.savedAt||'(no timestamp)')+' · Checksum: '+rec.checksum+' ('+v.reason+')','',
      'GOAL: '+(rec.goal||'(none written)'),'PROBLEM: '+(rec.problem||'(none written)')];
    if(rec.symptoms&&rec.symptoms.length) L.push('SYMPTOMS CHECKED: '+rec.symptoms.join('; '));
    if(rec.media&&rec.media.length){ L.push('PHOTO/VIDEO (metadata only, files never stored or sent):');
      rec.media.forEach(function(m){ L.push('  - '+m.name+' · '+m.type+' · '+Math.round(m.size/1024)+' KB'+(m.width?' · '+m.width+'x'+m.height:'')); }); }
    if(rec.notes) L.push('','NOTES: '+rec.notes);
    if(rec.plan) L.push('','GUIDED PLAN AT SAVE TIME:','',rec.plan);
    L.push('','RESUME: open job.html?id='+rec.jobId+' and use Saved cases on this device -> Resume.',
      'BACKUP: download this .txt or the .json export; clearing browser data deletes on-device cases.',
      'Safety: danger now = emergency services. Licensed/permitted work = licensed pro; bring this record.',
      'By Anonymous of Peace.');
    return L.join('\n');
  }
  /* Hourly 2026-12-28 08:12: case import/restore + handoff packet.
     Export existed (07:12) but a backup you cannot restore is half a
     backup: importCase(s) accepts the exported .json (one record or an
     array), checksum-validates every record, whitelists fields and
     strips any media file content, and reports rejects honestly.
     handoffPacket is the LOCAL half of handoff: a printable summary to
     bring to a licensed pro / landlord / agency. No live handoff, no
     booking, no sending is claimed — the user carries it. */
  function importCase(input){
    var rec=input;
    if(typeof input==='string'){ try{ rec=JSON.parse(input); }
      catch(e){ return {ok:false,reason:'not valid JSON — import the exported .json file'}; } }
    var v=validateCase(rec);
    if(!v.ok) return {ok:false,reason:v.reason};
    var clean={ kind:'jah-job-case', version:1,
      jobId:clip(rec.jobId,120), jobTitle:clip(rec.jobTitle,200),
      field:clip(rec.field,120), family:clip(rec.family,120),
      goal:clip(rec.goal,500), problem:clip(rec.problem,2000),
      symptoms:(Array.isArray(rec.symptoms)?rec.symptoms:[]).slice(0,30)
        .map(function(x){return clip(x,200);}),
      media:(Array.isArray(rec.media)?rec.media:[]).slice(0,20).map(function(m){
        return { name:clip(m&&m.name,120), type:clip(m&&m.type,60),
          size:Math.max(0,parseInt(m&&m.size,10)||0),
          width:Math.max(0,parseInt(m&&m.width,10)||0),
          height:Math.max(0,parseInt(m&&m.height,10)||0) }; }),
      plan:clip(rec.plan,20000), notes:clip(rec.notes,2000),
      status:rec.status, savedAt:clip(rec.savedAt,40),
      storage:'on-device only (browser localStorage); not uploaded, no account, no cloud sync',
      mediaNote:'photo/video file content is never stored or sent; metadata only',
      caseId:rec.caseId, checksum:rec.checksum };
    var v2=validateCase(clean);
    if(!v2.ok) return {ok:false,reason:'record failed validation after field cleanup: '+v2.reason};
    return {ok:true,reason:'imported valid case record',record:clean};
  }
  function importCases(input){
    var parsed=input;
    if(typeof input==='string'){ try{ parsed=JSON.parse(input); }
      catch(e){ return {ok:false,records:[],rejected:[{reason:'not valid JSON'}],
        reason:'not valid JSON — import an exported .json file'}; } }
    var list=Array.isArray(parsed)?parsed:[parsed];
    if(list.length>100) list=list.slice(0,100);
    var records=[], rejected=[];
    list.forEach(function(item,i){ var r=importCase(item);
      if(r.ok) records.push(r.record); else rejected.push({index:i,reason:r.reason}); });
    return { ok:records.length>0, records:records, rejected:rejected,
      reason:records.length+' imported, '+rejected.length+' rejected' };
  }
  function handoffPacket(rec){
    var v=validateCase(rec);
    var L=[rec.jobTitle+' — HANDOFF PACKET (bring this to a licensed pro)',
      'Free to use. No fake employees. This packet was generated on your device;',
      'nothing was sent or booked for you — you carry/show it yourself.',
      'Case '+rec.caseId+' · Status: '+rec.status+' · Saved: '+(rec.savedAt||'(no timestamp)')+
        ' · Checksum: '+rec.checksum+' ('+v.reason+')','',
      'THE JOB: '+rec.jobTitle+' ('+rec.field+' / '+rec.family+')',
      'GOAL: '+(rec.goal||'(none written)'),
      'PROBLEM: '+(rec.problem||'(none written)')];
    if(rec.symptoms&&rec.symptoms.length) L.push('SYMPTOMS CHECKED: '+rec.symptoms.join('; '));
    if(rec.media&&rec.media.length){ L.push('PHOTO/VIDEO I CAN SHOW (files stay on my device):');
      rec.media.forEach(function(m){ L.push('  - '+m.name+' · '+m.type+' · '+Math.round(m.size/1024)+' KB'+(m.width?' · '+m.width+'x'+m.height:'')); }); }
    if(rec.notes) L.push('','MY NOTES: '+rec.notes);
    L.push('','QUESTIONS TO ASK BEFORE WORK STARTS',
      '  [ ] Are you licensed/insured for this work here? License number?',
      '  [ ] Is a permit needed, and who pulls it?',
      '  [ ] Written estimate: parts, labor, total, and what could change it?',
      '  [ ] Timeline, warranty, and what is NOT included?',
      '  [ ] What should I shut off / move / prepare before you start?','',
      'SAFETY: danger now = emergency services first. Licensed/permitted work = licensed pro.');
    if(rec.plan) L.push('','GUIDED PLAN I ALREADY RAN (for reference, not a diagnosis):','',rec.plan);
    L.push('','By Anonymous of Peace.');
    return L.join('\n');
  }
  /* Hourly 2026-12-28 09:12: quote/estimate comparator. The handoff
     packet (08:12) tells the user what to ask; this closes the next
     step: compare the written estimates they bring back, apples to
     apples, on-device. Only the user's own numbers are used — no
     market prices, salary or rate claims are invented. Flags name
     what is missing (license info, permit, warranty, written quote,
     high deposit) without claiming any law; cheapest is reported,
     never recommended as best. */
  function qnum(x,max){ var n=parseFloat(x); if(!isFinite(n)||n<0) return 0;
    return Math.min(n, max||100000000); }
  function normalizeQuote(input, index){
    input=input||{};
    var licensed=['yes','no','unknown'].indexOf(input.licensed)>=0?input.licensed:'unknown';
    var permit=['included','not-included','not-needed','unknown'].indexOf(input.permit)>=0?input.permit:'unknown';
    var q={ name:clip(input.name,80)||('Quote '+((index||0)+1)),
      parts:qnum(input.parts), labor:qnum(input.labor),
      permitFees:qnum(input.permitFees), other:qnum(input.other),
      taxPct:qnum(input.taxPct,100), depositPct:qnum(input.depositPct,100),
      warrantyDays:Math.round(qnum(input.warrantyDays,36500)),
      startDays:Math.round(qnum(input.startDays,3650)),
      durationDays:Math.round(qnum(input.durationDays,3650)),
      licensed:licensed, permit:permit, written:!!input.written,
      notes:clip(input.notes,500) };
    q.subtotal=num(q.parts+q.labor+q.permitFees+q.other);
    q.tax=num(q.subtotal*q.taxPct/100);
    q.total=num(q.subtotal+q.tax);
    q.depositDue=num(q.total*q.depositPct/100);
    q.balance=num(q.total-q.depositDue);
    q.flags=[];
    if(q.total<=0) q.flags.push('no price entered yet');
    if(!q.written) q.flags.push('not a written estimate — get it in writing before paying');
    if(q.licensed==='unknown') q.flags.push('license/insurance not confirmed — ask for the number and verify it with the official source');
    if(q.licensed==='no') q.flags.push('says not licensed — licensed/permitted work belongs to a licensed pro');
    if(q.permit==='unknown') q.flags.push('permit need unknown — ask whether a permit is needed and who pulls it');
    if(q.permit==='not-included') q.flags.push('permit fees not included — the real total will be higher');
    if(q.warrantyDays<=0) q.flags.push('no warranty stated — ask what is covered and for how long');
    if(q.depositPct>50) q.flags.push('deposit over half the total — verify the business and consider staged payments tied to finished work');
    q.complete=q.total>0&&q.written&&q.licensed==='yes'&&q.warrantyDays>0&&
      (q.permit==='included'||q.permit==='not-needed');
    return q;
  }
  function compareQuotes(job, quotes){
    var rows=(Array.isArray(quotes)?quotes:[]).slice(0,8)
      .map(function(q,i){ return normalizeQuote(q,i); })
      .filter(function(q){ return q.total>0||q.flags.length; });
    var priced=rows.filter(function(q){ return q.total>0; });
    var sorted=priced.slice().sort(function(a,b){ return a.total-b.total; });
    var cheapest=sorted.length?sorted[0]:null;
    var median=null;
    if(sorted.length){ var m=Math.floor(sorted.length/2);
      median=sorted.length%2?sorted[m].total:num((sorted[m-1].total+sorted[m].total)/2); }
    var spread=sorted.length>1?num(sorted[sorted.length-1].total-sorted[0].total):0;
    var complete=sorted.filter(function(q){ return q.complete; });
    var bestComplete=complete.length?complete[0]:null;
    var L=[job.title+' — QUOTE COMPARISON (your numbers, compared on this device)',
      'Free to use. No fake employees. Nothing sent or booked. Only the estimates',
      'you entered are compared — no market price, rate or salary claim is made.',''];
    if(!rows.length) L.push('No quotes entered yet. Get 2-3 written estimates, then enter',
      'parts, labor, permit/other fees, tax, deposit, warranty and start time for each.');
    rows.forEach(function(q,i){
      L.push((i+1)+'. '+q.name+' — TOTAL '+money(q.total)+
        (cheapest&&q===cheapest&&priced.length>1?' (lowest entered)':'')+
        (bestComplete&&q===bestComplete?' (lowest complete quote)':''),
        '   Parts '+money(q.parts)+' · Labor '+money(q.labor)+
        ' · Permit/fees '+money(q.permitFees)+' · Other '+money(q.other)+
        ' · Tax '+q.taxPct+'% = '+money(q.tax),
        '   Deposit '+q.depositPct+'% = '+money(q.depositDue)+' · Balance '+money(q.balance)+
        ' · Warranty '+(q.warrantyDays?q.warrantyDays+' days':'none stated')+
        ' · Starts in '+q.startDays+'d · Takes '+q.durationDays+'d',
        '   Licensed/insured: '+q.licensed+' · Permit: '+q.permit+
        ' · Written estimate: '+(q.written?'yes':'no'));
      if(q.notes) L.push('   Notes: '+q.notes);
      q.flags.forEach(function(f){ L.push('   ! '+f); });
      L.push('');
    });
    if(priced.length===1) L.push('Only one priced quote — one number cannot show whether a price',
      'is fair. Get at least one more written estimate for the same scope.','');
    if(priced.length>1){
      L.push('Median entered total: '+money(median)+' · Spread low-to-high: '+money(spread)+'.');
      if(spread>0&&cheapest&&spread>cheapest.total*0.5)
        L.push('The spread is wide — check the quotes cover the SAME scope (parts quality,',
          'permit, warranty, cleanup) before treating the lowest as the best deal.');
      if(bestComplete) L.push('Lowest COMPLETE quote (written, licensed, warranty, permit settled): '+
        bestComplete.name+' at '+money(bestComplete.total)+'. Cheapest overall is not always best value.');
      else L.push('No quote is complete yet (written + licensed + warranty + permit settled) —',
        'close those gaps before choosing; the flags above name what is missing.');
      L.push('');
    }
    L.push('BEFORE YOU SIGN OR PAY',
      '  [ ] Same scope in writing on every quote you compare',
      '  [ ] License/insurance number verified with the official source',
      '  [ ] Permit need settled, and who pulls it',
      '  [ ] Payment schedule tied to finished stages, final payment after verify',
      '  [ ] Warranty in writing: what is covered, how long, who honors it','',
      'Safety: danger now = emergency services first. Licensed/permitted work = licensed pro.',
      'By Anonymous of Peace.');
    return { rows:rows, cheapest:cheapest, median:median, spread:spread,
      bestComplete:bestComplete, text:L.join('\n') };
  }
  /* Hourly 2026-12-28 10:12: job tracker. Quote comparison (09:12)
     ends at choosing; this closes the next gap: track the actual
     job to done — contract total, written change orders (+/-),
     payments made, percent complete vs percent paid, final-verify
     checklist before the last payment, and warranty end date.
     User numbers/dates only, on-device; no price, law or deadline
     claim is invented, nothing is sent, booked or paid here. */
  function signedNum(x){ var n=parseFloat(x); if(!isFinite(n)) return 0;
    return Math.max(-100000000, Math.min(n,100000000)); }
  function isoDate(s){ s=clip(s,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var d=new Date(s+'T00:00:00Z');
    return isNaN(d.getTime())||d.toISOString().slice(0,10)!==s?null:d; }
  function trackJob(job, input){
    input=input||{};
    var contract=qnum(input.contractTotal);
    var changes=(Array.isArray(input.changeOrders)?input.changeOrders:[]).slice(0,12)
      .map(function(c,i){ c=c||{}; return { label:clip(c.label,80)||('Change '+(i+1)),
        amount:num(signedNum(c.amount)), written:!!c.written }; })
      .filter(function(c){ return c.amount!==0; });
    var payments=(Array.isArray(input.payments)?input.payments:[]).slice(0,24)
      .map(function(p,i){ p=(p&&typeof p==='object')?p:{amount:p};
        return { label:clip(p.label,80)||('Payment '+(i+1)), amount:qnum(p.amount) }; })
      .filter(function(p){ return p.amount>0; });
    var changeTotal=num(changes.reduce(function(a,c){return a+c.amount;},0));
    var adjusted=num(Math.max(0,contract+changeTotal));
    var paid=num(payments.reduce(function(a,p){return a+p.amount;},0));
    var balance=num(adjusted-paid);
    var pctComplete=qnum(input.percentComplete,100);
    var earned=num(adjusted*pctComplete/100);
    var pctPaid=adjusted>0?num(paid/adjusted*100,1):0;
    var verify={ scopeDone:!!input.scopeDone, tested:!!input.tested,
      cleanup:!!input.cleanup, docs:!!input.docs, permitClosed:!!input.permitClosed };
    var verifyDone=Object.keys(verify).filter(function(k){return verify[k];}).length;
    var allVerified=verifyDone===5;
    var warrantyDays=Math.round(qnum(input.warrantyDays,36500));
    var doneDate=isoDate(input.completionDate);
    var warrantyEnd=null;
    if(doneDate&&warrantyDays>0){ var e=new Date(doneDate.getTime()+warrantyDays*86400000);
      warrantyEnd=e.toISOString().slice(0,10); }
    var flags=[];
    if(contract<=0) flags.push('no contract total entered — enter the agreed written total first');
    changes.forEach(function(c){ if(!c.written) flags.push('change order not in writing: '+c.label+' — get the new price signed before that extra work is done'); });
    if(balance<0) flags.push('paid more than the adjusted total by '+money(-balance)+' — check for a missing change order or an overpayment');
    if(adjusted>0&&paid>earned&&pctComplete<100)
      flags.push('paid ahead of progress: '+pctPaid+'% paid vs '+pctComplete+'% complete — tie the next payment to finished, verified stages');
    if(balance<=0&&adjusted>0&&!allVerified)
      flags.push('fully paid but final verify is not complete ('+verifyDone+'/5) — finish the checklist below and keep records for warranty claims');
    if(pctComplete>=100&&!allVerified)
      flags.push('marked 100% complete but final verify is '+verifyDone+'/5 — verify before final payment');
    if(warrantyDays>0&&!doneDate)
      flags.push('warranty length entered but no completion date — add the finish date to get the warranty end date');
    if(doneDate&&warrantyDays<=0)
      flags.push('no warranty length entered — ask what is covered, for how long, and get it in writing');
    var L=[job.title+' — JOB TRACKER (your numbers, tracked on this device)',
      'Free to use. No fake employees. Nothing sent, booked or paid here. Only the',
      'contract, changes and payments you entered are tracked — no price or law claim.','',
      'Contract total: '+money(contract),
      'Change orders: '+(changes.length?changes.map(function(c){
        return c.label+' '+(c.amount>=0?'+':'-')+money(Math.abs(c.amount))+(c.written?' (written)':' (NOT written)');
      }).join('; '):'none entered')+' = '+(changeTotal>=0?'+':'-')+money(Math.abs(changeTotal)),
      'Adjusted total: '+money(adjusted),
      'Payments: '+(payments.length?payments.map(function(p){
        return p.label+' '+money(p.amount); }).join('; '):'none entered'),
      'Paid so far: '+money(paid)+' ('+pctPaid+'% of adjusted total)',
      'Balance remaining: '+money(Math.max(0,balance))+(balance<0?' (overpaid '+money(-balance)+')':''),
      'Progress: '+pctComplete+'% complete · value of finished work at contract price: '+money(earned),''];
    if(doneDate) L.push('Completion date entered: '+doneDate.toISOString().slice(0,10)+
      (warrantyEnd?' · Warranty '+warrantyDays+' days ends: '+warrantyEnd:''));
    L.push('','FINAL VERIFY BEFORE LAST PAYMENT ('+verifyDone+'/5)',
      '  ['+(verify.scopeDone?'x':' ')+'] Everything in the written scope is done',
      '  ['+(verify.tested?'x':' ')+'] Tested / tried it working, with photos or video kept',
      '  ['+(verify.cleanup?'x':' ')+'] Area clean, old parts/debris handled as agreed',
      '  ['+(verify.docs?'x':' ')+'] Receipts, manuals, warranty and license info received',
      '  ['+(verify.permitClosed?'x':' ')+'] Permit/inspection closed where one was required','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('RECORDS TO KEEP','  [ ] Signed contract + every written change order',
      '  [ ] Proof of every payment (never cash without a receipt)',
      '  [ ] Before / during / after photos or video',
      '  [ ] Warranty paper with start and end dates','',
      'Safety: danger now = emergency services first. Licensed/permitted work = licensed pro.',
      'By Anonymous of Peace.');
    return { contract:contract, changes:changes, payments:payments,
      changeTotal:changeTotal, adjusted:adjusted, paid:paid, balance:balance,
      pctComplete:pctComplete, pctPaid:pctPaid, earned:earned,
      verify:verify, verifyDone:verifyDone, allVerified:allVerified,
      warrantyDays:warrantyDays, warrantyEnd:warrantyEnd, flags:flags,
      text:L.join('\n') };
  }
  /* Hourly 2026-12-28 11:12: aftercare planner. Job tracker (10:12)
     ends at done + warranty end date; this closes the lifecycle:
     is the warranty still active, when is maintenance next due,
     what service history/cost so far, and a warranty-claim packet
     if something failed. User dates/numbers only, on-device; no
     coverage, law or deadline claim is invented — the warranty
     paper and manual win — and nothing is sent or filed here. */
  function planAftercare(job, input){
    input=input||{};
    function addDays(d,n){ return new Date(d.getTime()+n*86400000); }
    function iso(d){ return d?d.toISOString().slice(0,10):null; }
    var done=isoDate(input.completionDate);
    var today=isoDate(input.today);
    var warrantyDays=Math.round(qnum(input.warrantyDays,36500));
    var warrantyEnd=(done&&warrantyDays>0)?addDays(done,warrantyDays):null;
    var daysLeft=(warrantyEnd&&today)?Math.round((warrantyEnd-today)/86400000):null;
    var warrantyStatus=!warrantyEnd?'unknown':(daysLeft==null?'dated':(daysLeft>=0?'active':'expired'));
    var intervalDays=Math.round(qnum(input.intervalDays,3650));
    var lastService=isoDate(input.lastServiceDate)||done;
    var nextDue=(lastService&&intervalDays>0)?addDays(lastService,intervalDays):null;
    var schedule=[];
    if(nextDue){ for(var i=0;i<6;i++) schedule.push(iso(addDays(nextDue,i*intervalDays))); }
    var daysOverdue=(nextDue&&today&&nextDue<today)?Math.round((today-nextDue)/86400000):0;
    var tasks=(Array.isArray(input.tasks)?input.tasks:[]).slice(0,8)
      .map(function(t){ return clip(t&&typeof t==='object'?t.label:t,100); })
      .filter(function(t){ return t.trim(); });
    var genericTasks=!tasks.length;
    if(genericTasks) tasks=['Inspect for wear, damage, leaks or loose parts',
      'Clean / clear filters, vents, drains or moving parts as the manual says',
      'Test it working through its normal cycle; note anything odd',
      'Check fasteners, seals and safety devices; replace worn consumables',
      'Write the date + what you did in the service history below'];
    var history=(Array.isArray(input.history)?input.history:[]).slice(0,24)
      .map(function(h){ h=h||{}; return { date:iso(isoDate(h.date)),
        label:clip(h.label,80), cost:qnum(h.cost) }; })
      .filter(function(h){ return h.date||h.label||h.cost>0; });
    var historyCost=num(history.reduce(function(a,h){return a+h.cost;},0));
    var issue=clip(input.issue,300);
    var noticed=isoDate(input.noticedDate);
    var ev=input.evidence||{};
    var evidence={ photos:!!ev.photos, receipts:!!ev.receipts,
      warrantyPaper:!!ev.warrantyPaper, contract:!!ev.contract };
    var evidenceDone=Object.keys(evidence).filter(function(k){return evidence[k];}).length;
    var flags=[];
    if(!done) flags.push('no completion date entered — warranty and maintenance dates need the finish/install date');
    if(done&&warrantyDays<=0) flags.push('warranty length unknown — ask what is covered, for how long, and get it in writing');
    if(warrantyStatus==='expired') flags.push('warranty ended '+iso(warrantyEnd)+' ('+(-daysLeft)+' days ago, by your dates) — a claim may still be worth asking about, but coverage is not promised here');
    if(warrantyStatus==='active'&&daysLeft<=30) flags.push('warranty ends in '+daysLeft+' days ('+iso(warrantyEnd)+') — report any problem in writing before it ends');
    if(!intervalDays) flags.push('no maintenance interval entered — check the manual/warranty paper; skipped maintenance can void some warranties');
    if(daysOverdue>0) flags.push('maintenance overdue by '+daysOverdue+' days (was due '+iso(nextDue)+') — do the checklist below or book service');
    if(issue&&noticed&&warrantyEnd&&noticed>warrantyEnd) flags.push('issue noticed '+iso(noticed)+', after warranty end '+iso(warrantyEnd)+' — keep proof of when it started; coverage is the warrantor call, not promised here');
    if(issue&&evidenceDone<4) flags.push('claim packet evidence '+evidenceDone+'/4 — gather the missing items below before contacting the warrantor');
    if(issue&&!noticed) flags.push('issue entered but no date noticed — add it; when it started matters for any claim');
    var L=[job.title+' — AFTERCARE PLAN (your dates, planned on this device)',
      'Free to use. No fake employees. Nothing sent or filed here. Only the dates,',
      'tasks and costs you entered are used — your warranty paper and manual win',
      'over this plan; no coverage or law claim is made.','',
      'WARRANTY',
      '  Completion date entered: '+(iso(done)||'not entered'),
      '  Warranty: '+(warrantyDays>0?warrantyDays+' days':'length not entered')+
        (warrantyEnd?' · ends '+iso(warrantyEnd):'')+
        (daysLeft!=null?' · '+(daysLeft>=0?daysLeft+' days left':'expired '+(-daysLeft)+' days ago')+' as of '+iso(today):''),
      '','MAINTENANCE',
      '  Interval: '+(intervalDays>0?'every '+intervalDays+' days':'not entered')+
        ' · last service/finish: '+(iso(lastService)||'not entered'),
      '  Next due: '+(iso(nextDue)||'—')+(daysOverdue>0?' (OVERDUE '+daysOverdue+' days)':''),
      '  Upcoming: '+(schedule.length?schedule.join(', '):'enter interval + a date to get the schedule'),'',
      (genericTasks?'MAINTENANCE CHECKLIST (generic starting point — manual wins)':'MAINTENANCE CHECKLIST (your tasks)')];
    tasks.forEach(function(t){ L.push('  [ ] '+t); });
    L.push('','SERVICE HISTORY ('+history.length+' entries, '+money(historyCost)+' entered)');
    if(history.length) history.forEach(function(h){
      L.push('  '+(h.date||'no date')+' · '+(h.label||'service')+' · '+money(h.cost)); });
    else L.push('  none entered yet — log every service, repair and part here');
    L.push('','WARRANTY CLAIM PACKET (gather, then contact the warrantor yourself)',
      '  Issue: '+(issue||'none entered'),
      '  Date noticed: '+(iso(noticed)||'not entered'),
      '  ['+(evidence.photos?'x':' ')+'] Photos/video of the problem (kept on your device)',
      '  ['+(evidence.receipts?'x':' ')+'] Receipts / proof of payment',
      '  ['+(evidence.warrantyPaper?'x':' ')+'] Warranty paper with start and end dates',
      '  ['+(evidence.contract?'x':' ')+'] Signed contract / scope of work',
      '  Evidence ready: '+evidenceDone+'/4',
      '  Ask in writing: is it covered, who fixes it, by when, at what cost to you?','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Safety: danger now = emergency services first. Licensed/permitted work = licensed pro.',
      'By Anonymous of Peace.');
    return { warrantyDays:warrantyDays, warrantyEnd:iso(warrantyEnd),
      warrantyStatus:warrantyStatus, daysLeft:daysLeft,
      intervalDays:intervalDays, nextDue:iso(nextDue), schedule:schedule,
      daysOverdue:daysOverdue, tasks:tasks, genericTasks:genericTasks,
      history:history, historyCost:historyCost, issue:issue,
      noticedDate:iso(noticed), evidence:evidence, evidenceDone:evidenceDone,
      flags:flags, text:L.join('\n') };
  }
  /* Hourly 2026-12-28 16:12: problem-resolution packet. Aftercare
     (11:12, live 15:12) ends at gathering a claim packet; this closes
     the next stage when a problem is refused, ignored or unresolved:
     an ordered evidence timeline, amount at stake, evidence score,
     a copy-ready written message built only from user entries, and a
     generic escalation ladder. User facts/dates/amounts only,
     on-device; nothing is sent or filed here, this is not legal
     advice, and any deadline or agency must be verified with the
     official source — no deadline, law or outcome is invented. */
  var RESOLUTION_STAGES=['not-contacted','waiting-response','no-response','refused','partial-offer','agency-or-third-party'];
  function resolveProblem(job, input){
    input=input||{};
    function iso(d){ return d?d.toISOString().slice(0,10):null; }
    var issue=clip(input.issue,500);
    var otherParty=clip(input.otherParty,120);
    var desired=clip(input.desiredOutcome,300);
    var stage=RESOLUTION_STAGES.indexOf(input.stage)>=0?input.stage:'not-contacted';
    var paid=qnum(input.amountPaid);
    var claimed=qnum(input.amountClaimed);
    var atStake=num(claimed>0?claimed:paid);
    var today=isoDate(input.today);
    var deadline=isoDate(input.deadlineDate);
    var deadlineDays=(deadline&&today)?Math.round((deadline-today)/86400000):null;
    var events=(Array.isArray(input.events)?input.events:[]).slice(0,12)
      .map(function(e){ e=e||{}; return { date:isoDate(e.date), label:clip(e.label,200) }; })
      .filter(function(e){ return e.date||e.label; })
      .sort(function(a,b){ if(!a.date) return 1; if(!b.date) return -1; return a.date-b.date; });
    var dated=events.filter(function(e){ return e.date; });
    var firstEvent=dated.length?dated[0].date:null;
    var lastEvent=dated.length?dated[dated.length-1].date:null;
    var daysOpen=(firstEvent&&today)?Math.round((today-firstEvent)/86400000):null;
    var daysSinceLast=(lastEvent&&today)?Math.round((today-lastEvent)/86400000):null;
    var ev=input.evidence||{};
    var evidence={ photos:!!ev.photos, receipts:!!ev.receipts,
      contract:!!ev.contract, messages:!!ev.messages,
      warrantyPaper:!!ev.warrantyPaper, inspection:!!ev.inspection };
    var evidenceDone=Object.keys(evidence).filter(function(k){return evidence[k];}).length;
    var written=!!input.writtenContact;
    var flags=[];
    if(!issue) flags.push('no issue written yet — one plain sentence: what is wrong, since when');
    if(!desired) flags.push('no desired outcome written — repair, redo, refund or other; a clear ask gets answered faster');
    if(!events.length) flags.push('no timeline events entered — dates in order are the backbone of any complaint');
    if(events.some(function(e){ return !e.date; })) flags.push('some timeline events have no date — add dates; undated claims are easy to dispute');
    if(!written&&stage!=='not-contacted') flags.push('contact so far is not in writing — put it in writing (email/letter) and keep a copy; phone calls are hard to prove');
    if(stage==='no-response'&&daysSinceLast!=null&&daysSinceLast>=14)
      flags.push('no response for '+daysSinceLast+' days since your last dated event — a written follow-up with a reply-by date is the usual next step');
    if(stage==='refused') flags.push('refused — ask for the refusal and reason in writing, then work the escalation ladder below one rung at a time');
    if(deadlineDays!=null&&deadlineDays<0) flags.push('your entered deadline passed '+(-deadlineDays)+' days ago ('+iso(deadline)+') — verify what that deadline controls with the official source; it is not verified here');
    if(deadlineDays!=null&&deadlineDays>=0&&deadlineDays<=14) flags.push('your entered deadline is in '+deadlineDays+' days ('+iso(deadline)+') — verify it officially and act before it; not verified here');
    if(evidenceDone<6) flags.push('evidence '+evidenceDone+'/6 — gather the missing items below; originals stay with you, send copies');
    if(atStake<=0) flags.push('no amount entered — add what you paid / are claiming so the packet states the stakes');
    var draft=['Hello'+(otherParty?' '+otherParty:'')+',','',
      'I am writing about: '+(issue||'[describe the problem in one sentence]'),
      dated.length?('Timeline: '+dated.map(function(e){
        return iso(e.date)+(e.label?' — '+e.label:''); }).join('; ')+'.'):'Timeline: [dates in order].',
      atStake>0?('Amount involved: '+money(atStake)+'.'):'Amount involved: [what you paid / are claiming].',
      'What I am asking for: '+(desired||'[repair / redo / refund / other]')+'.',
      'Please reply in writing'+(deadline?' by '+iso(deadline):' with a date')+
        ' saying whether you will do this, and if not, why not.',
      'I have kept copies of my records and can share them. Thank you.'];
    var L=[job.title+' — PROBLEM-RESOLUTION PACKET (your facts, built on this device)',
      'Free to use. No fake employees. Nothing sent or filed here — you send it.',
      'Only facts, dates and amounts you entered are used. This is not legal',
      'advice and no deadline, law or outcome is promised; verify any deadline',
      'or agency with the official source.','',
      'ISSUE: '+(issue||'not written yet'),
      'OTHER PARTY (as you entered it): '+(otherParty||'not entered'),
      'STAGE: '+stage,
      'DESIRED OUTCOME: '+(desired||'not written yet'),
      'AMOUNT PAID: '+money(paid)+' · AMOUNT CLAIMED: '+money(claimed)+
        ' · AT STAKE: '+money(atStake),
      'OPEN: '+(daysOpen==null?'enter dated events + today':daysOpen+' days since first dated event')+
        (daysSinceLast==null?'':' · '+daysSinceLast+' days since last dated event'),
      'YOUR ENTERED DEADLINE: '+(iso(deadline)||'none entered')+
        (deadlineDays==null?'':' ('+(deadlineDays>=0?deadlineDays+' days left':'passed '+(-deadlineDays)+' days ago')+'; verify officially)'),'',
      'TIMELINE (in date order)'];
    if(events.length) events.forEach(function(e){
      L.push('  '+(iso(e.date)||'no date')+' · '+(e.label||'(no label)')); });
    else L.push('  none entered yet — add: hired/paid, problem noticed, each contact, each reply');
    L.push('','EVIDENCE ('+evidenceDone+'/6 — originals stay with you, send copies)',
      '  ['+(evidence.photos?'x':' ')+'] Photos/video of the problem (dated if possible)',
      '  ['+(evidence.receipts?'x':' ')+'] Receipts / proof of payment',
      '  ['+(evidence.contract?'x':' ')+'] Signed contract / scope / written quote',
      '  ['+(evidence.messages?'x':' ')+'] Messages/emails with the other party',
      '  ['+(evidence.warrantyPaper?'x':' ')+'] Warranty paper',
      '  ['+(evidence.inspection?'x':' ')+'] Independent inspection / second opinion in writing',
      '','COPY-READY MESSAGE (edit before sending; send it yourself)','');
    draft.forEach(function(d){ L.push('  '+d); });
    L.push('','ESCALATION LADDER (one rung at a time, keep copies of everything)',
      '  1. Written ask to the other party with a reply-by date (draft above)',
      '  2. Manufacturer / warrantor, if a product or warranty is involved',
      '  3. Licensing board or consumer-protection office — verify the right',
      '     office and its rules with the official source before filing',
      '  4. Mediation, if offered where you live',
      '  5. Court options are legal questions — get legal advice; none is given here','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Safety: danger now = emergency services first. Licensed/permitted work = licensed pro.',
      'By Anonymous of Peace.');
    return { issue:issue, otherParty:otherParty, desiredOutcome:desired,
      stage:stage, amountPaid:paid, amountClaimed:claimed, atStake:atStake,
      events:events.map(function(e){ return { date:iso(e.date), label:e.label }; }),
      daysOpen:daysOpen, daysSinceLast:daysSinceLast,
      deadlineDate:iso(deadline), deadlineDays:deadlineDays,
      evidence:evidence, evidenceDone:evidenceDone, writtenContact:written,
      draft:draft.join('\n'), flags:flags, text:L.join('\n') };
  }
  /* Hourly 2026-12-28 17:12: DIY-vs-pro readiness check. The guided
     fix says how; quotes/tracker/aftercare/resolution cover after a
     pro is hired. The missing front stage is whether to start at all:
     danger, license and permit overrides first (they beat any score),
     then a readiness score from the user's own skill/tools/time, and
     DIY-vs-pro cost math from user-entered numbers only. Planning aid
     only — no license/permit rule, price or safety outcome is claimed;
     verify requirements with the official source. */
  var READINESS_STATES=['not-needed','unknown','needed-obtained','needed-not-obtained'];
  function assessReadiness(job, input){
    input=input||{};
    var task=clip(input.task,300);
    var dangerNow=!!input.dangerNow;
    var license=READINESS_STATES.indexOf(input.license)>=0?input.license:'unknown';
    var permit=READINESS_STATES.indexOf(input.permit)>=0?input.permit:'unknown';
    var skill=Math.max(1,Math.min(5,Math.round(qnum(input.skill)||1)));
    var doneBefore=!!input.doneBefore;
    var toolsPct=Math.max(0,Math.min(100,qnum(input.toolsPercent)));
    var estHours=qnum(input.estHours,10000);
    var hoursAvail=qnum(input.hoursAvailable,10000);
    var helper=!!input.helper;
    var reversible=!!input.reversible;
    var parts=qnum(input.diyParts), toolCost=qnum(input.diyTools);
    var diyTotal=num(parts+toolCost);
    var proQuote=qnum(input.proQuote);
    var savings=proQuote>0?num(proQuote-diyTotal):null;
    var savingsPerHour=(savings!=null&&estHours>0)?num(savings/estHours):null;
    var timeRatio=estHours>0?hoursAvail/estHours:null;
    var score=Math.round(skill/5*25+(doneBefore?15:0)+toolsPct/100*20+
      (timeRatio==null?0:Math.min(1,timeRatio)*15)+(helper?10:0)+(reversible?15:0));
    var verdict, verdictWhy;
    if(dangerNow){ verdict='STOP — danger now';
      verdictWhy='Danger beats every score: emergency services / licensed pro first, do not start.'; }
    else if(license==='needed-not-obtained'||license==='needed-obtained'){
      verdict='LICENSED PRO — license required as you entered it';
      verdictWhy='You entered that this work needs a license; a licensed pro does it, this page helps you prepare, compare quotes and track it.'; }
    else if(permit==='needed-not-obtained'){ verdict='PERMIT FIRST — do not start yet';
      verdictWhy='You entered a permit is needed and not obtained; get it (or hire a pro who pulls it) before starting.'; }
    else if(license==='unknown'||permit==='unknown'){ verdict='CHECK FIRST — license/permit unknown';
      verdictWhy='Verify license and permit requirements with the official source (city/county/state) before starting; unknown is not the same as not needed.'; }
    else if(score>=75&&timeRatio!=null&&timeRatio>=1){ verdict='DIY READY — with the guided plan';
      verdictWhy='Your entered skill, tools and time clear the bar; still work the guided plan and stop conditions below.'; }
    else if(score>=50){ verdict='DIY WITH CAUTION — close the gaps first';
      verdictWhy='Partway ready: close the flagged gaps (tools, time, helper, practice step) before starting, or bring in a pro for the hard part.'; }
    else { verdict='PRO RECOMMENDED — readiness is low';
      verdictWhy='Your entered skill/tools/time are well under the job; a pro, or learning on a smaller practice job first, is the safer spend.'; }
    var flags=[];
    if(!task) flags.push('no task written yet — one plain sentence: what exactly will be done');
    if(skill<=2) flags.push('skill '+skill+'/5 — first attempts belong on small, reversible practice work, not the real thing');
    if(!doneBefore) flags.push('never done this before — watch/read the full method first and plan a test step');
    if(toolsPct<100) flags.push('tools '+toolsPct+'% on hand — list the missing tools; borrowing/renting counts, improvising safety tools does not');
    if(estHours<=0) flags.push('no time estimate entered — estimate honestly, then double it for a first attempt');
    else if(hoursAvail<estHours) flags.push('time short: '+hoursAvail+'h available vs '+estHours+'h estimated — rushing is how injuries and rework happen; split it or reschedule');
    if(!helper) flags.push('no helper — heavy, high, live-system or two-person steps need a second person or a pro');
    if(!reversible) flags.push('not easily reversible — a mistake cannot just be undone; photograph everything and consider a pro for the irreversible step');
    if(proQuote>0&&diyTotal>=proQuote) flags.push('DIY cost '+money(diyTotal)+' is not under the pro quote '+money(proQuote)+' you entered — DIY only wins here if learning it is the point');
    if(savingsPerHour!=null&&savingsPerHour>0&&savingsPerHour<10)
      flags.push('savings work out to '+money(savingsPerHour)+'/hour of your time — decide if that trade is worth it');
    if(license==='unknown') flags.push('license requirement unknown — verify officially; some work is licensed-only by law');
    if(permit==='unknown') flags.push('permit requirement unknown — verify officially before starting; unpermitted work can mean fines and tear-out');
    var L=[job.title+' — DIY-vs-PRO READINESS CHECK (your answers, built on this device)',
      'Free to use. No fake employees. Planning aid only: no license/permit',
      'rule, price or safety outcome is claimed — verify requirements with',
      'the official source. Danger, license and permit answers override','the score.','',
      'TASK: '+(task||'not written yet'),
      'VERDICT: '+verdict,
      'WHY: '+verdictWhy,
      'READINESS SCORE: '+score+'/100 (skill '+skill+'/5'+(doneBefore?', done before':', never done')+
        ', tools '+toolsPct+'%, time '+(timeRatio==null?'not estimated':hoursAvail+'h for ~'+estHours+'h')+
        (helper?', helper yes':', no helper')+(reversible?', reversible':', not easily reversible')+')',
      'LICENSE (as you entered): '+license+' · PERMIT (as you entered): '+permit,
      'COSTS (your numbers only): DIY parts '+money(parts)+' + tools/rental '+money(toolCost)+
        ' = '+money(diyTotal)+(proQuote>0?' · pro quote entered '+money(proQuote)+
        ' · difference '+money(savings)+(savingsPerHour==null?'':' ('+money(savingsPerHour)+'/hour of DIY time)'):' · no pro quote entered'),'',
      'BEFORE STARTING (any verdict)',
      '  [ ] '+safetyFor(job),
      '  [ ] License/permit verified with the official source, not guessed',
      '  [ ] Photo/video record of how it looks now (intake on this page)',
      '  [ ] Tools and parts actually on hand, safety gear included',
      '  [ ] Shutoffs/rollback known and tested before opening anything',
      '  [ ] Time block with margin; someone knows you are doing this','',
      'STOP AND ESCALATE IF',
      '  - Danger appears or grows (gas, fire, flood, live power, collapse, injury): emergency services first',
      '  - You find work that needs a license/permit you do not have',
      '  - The job is bigger, deeper or different than the plan assumed',
      '  - The fix fails twice, or damage/cost starts spreading',''];
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: guided fix plan (how), written-quote comparator',
      '(pro prices), job tracker, aftercare planner, resolution packet.',
      'By Anonymous of Peace.');
    return { task:task, dangerNow:dangerNow, license:license, permit:permit,
      skill:skill, doneBefore:doneBefore, toolsPercent:toolsPct,
      estHours:estHours, hoursAvailable:hoursAvail, helper:helper,
      reversible:reversible, diyTotal:diyTotal, proQuote:proQuote,
      savings:savings, savingsPerHour:savingsPerHour, score:score,
      verdict:verdict, flags:flags, text:L.join('\n') };
  }
  /* Hourly 2026-12-28 18:12: schedule planner. Readiness (17:12) says
     whether to start and the guided fix says how, but nothing turned
     that into dated sessions. This closes the planning stage: start
     date/time + work hours + hours per day + buffer -> work sessions
     (optionally skipping weekends), prep-by / midpoint / finish /
     follow-up milestones, flags, and a real .ics calendar file the
     user can import. User dates only, built on-device; nothing is
     booked, sent or reminded by this page — the .ics is theirs. */
  var DAYNAMES=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function parseDay(s){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));
    if(!m) return null; var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12));
    return (d.getUTCFullYear()===+m[1]&&d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3])?d:null; }
  function fmtDay(d){ return d.toISOString().slice(0,10); }
  function addDays(d,n){ return new Date(d.getTime()+n*86400000); }
  function parseTime(s){ var m=/^(\d{1,2}):(\d{2})$/.exec(String(s||''));
    if(!m) return null; var h=+m[1], mi=+m[2];
    return (h<=23&&mi<=59)?{h:h,m:mi}:null; }
  function fmtTime(t){ return (t.h<10?'0':'')+t.h+':'+(t.m<10?'0':'')+t.m; }
  function addHoursTime(t,hrs){ var total=t.h*60+t.m+Math.round(hrs*60);
    return { time:{h:Math.floor(total/60)%24,m:total%60}, extraDays:Math.floor(total/1440) }; }
  function icsEsc(s){ return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;')
    .replace(/,/g,'\\,').replace(/\n/g,'\\n'); }
  function icsStamp(day,t){ return fmtDay(day).replace(/-/g,'')+'T'+fmtTime(t).replace(':','')+'00'; }
  function planSchedule(job, input){
    input=input||{};
    var task=clip(input.task,300);
    var start=parseDay(input.startDate);
    var startTime=parseTime(input.startTime)||{h:9,m:0};
    var workHours=qnum(input.workHours,100000);
    var hoursPerDay=Math.min(16,qnum(input.hoursPerDay,16)||8);
    var bufferPct=Math.min(200,qnum(input.bufferPct,200));
    var prepDays=Math.round(qnum(input.prepDaysBefore,365));
    var followUpDays=Math.round(qnum(input.followUpDaysAfter,3650));
    var skipWeekends=!!input.skipWeekends;
    var today=parseDay(input.today)||parseDay(fmtDay(new Date()));
    var bufferedHours=num(workHours*(1+bufferPct/100));
    var workDays=workHours>0?Math.max(1,Math.ceil(bufferedHours/hoursPerDay)):0;
    var flags=[], sessions=[], milestones=[];
    if(!task) flags.push('no task written yet — name what these sessions are for');
    if(!start) flags.push('no valid start date entered (YYYY-MM-DD) — milestones and calendar need one');
    if(workHours<=0) flags.push('no work hours entered — estimate honestly; first attempts usually run long');
    if(bufferPct===0&&workHours>0) flags.push('no buffer — one surprise eats the whole plan; 20-50% is a common planning cushion, your call');
    if(hoursPerDay>12) flags.push(hoursPerDay+' hours/day is a very long day — fatigue is where mistakes and injuries happen; consider splitting');
    var prepBy=null, finish=null, finishTime=null, followUp=null, midpoint=null;
    if(start&&workDays>0){
      var d=start, guard=0;
      while(sessions.length<workDays&&guard++<workDays*3+14){
        var dow=d.getUTCDay();
        if(skipWeekends&&(dow===0||dow===6)){ d=addDays(d,1); continue; }
        var left=num(bufferedHours-sessions.length*hoursPerDay);
        var hrs=Math.min(hoursPerDay,left);
        var end=addHoursTime(startTime,hrs);
        sessions.push({ date:fmtDay(d), weekday:DAYNAMES[dow], hours:hrs,
          start:fmtTime(startTime), end:fmtTime(end.time) });
        d=addDays(d,1);
      }
      prepBy=addDays(start,-prepDays);
      finish=parseDay(sessions[sessions.length-1].date);
      finishTime=sessions[sessions.length-1].end;
      midpoint=sessions[Math.ceil(workDays/2)-1];
      followUp=addDays(finish,followUpDays);
      milestones=[
        {label:'Prep done by (tools/parts/permits on hand)',date:fmtDay(prepBy),weekday:DAYNAMES[prepBy.getUTCDay()]},
        {label:'Start',date:fmtDay(start),weekday:DAYNAMES[start.getUTCDay()],time:fmtTime(startTime)},
        {label:'Midpoint check (half the sessions done — still on plan?)',date:midpoint.date,weekday:midpoint.weekday},
        {label:'Finish + verify it works (photo/video record)',date:fmtDay(finish),weekday:DAYNAMES[finish.getUTCDay()],time:finishTime},
        {label:'Follow-up check (still working? warranty/aftercare dates)',date:fmtDay(followUp),weekday:DAYNAMES[followUp.getUTCDay()]}];
      if(today&&start<today) flags.push('start date '+fmtDay(start)+' is in the past — pick a real future date');
      if(today&&prepDays>0&&prepBy<today&&start>=today)
        flags.push('prep-by date '+fmtDay(prepBy)+' is already past — prep now or move the start');
      if(workDays===1&&bufferedHours>10) flags.push('one very long session ('+bufferedHours+'h with buffer) — splitting across days usually beats one marathon');
      if(workDays>60) flags.push(workDays+' sessions — the .ics includes the first 60 session events plus milestones; re-plan in phases');
    }
    var title=job.title+(task?' — '+task:'');
    var icsLines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Anonymous of Peace//Jobs Schedule//EN','CALSCALE:GREGORIAN'];
    function icsEvent(uid,day,t0,t1,summary,desc){
      icsLines.push('BEGIN:VEVENT','UID:'+uid+'@jobs-singularity',
        'DTSTAMP:'+(start?fmtDay(start).replace(/-/g,''):'19700101')+'T000000Z',
        'DTSTART:'+icsStamp(day,t0),'DTEND:'+icsStamp(day,t1),
        'SUMMARY:'+icsEsc(summary),'DESCRIPTION:'+icsEsc(desc),'END:VEVENT'); }
    if(start&&workDays>0){
      if(prepDays>0) icsEvent(hashId(job.id+':prep:'+fmtDay(start)),prepBy,{h:9,m:0},{h:10,m:0},
        'Prep: '+title,'Tools, parts, permits and safety gear on hand. '+safetyFor(job));
      sessions.slice(0,60).forEach(function(s,i){
        icsEvent(hashId(job.id+':session:'+fmtDay(start)+':'+i),parseDay(s.date),
          parseTime(s.start),parseTime(s.end),
          title+' (session '+(i+1)+'/'+workDays+')',
          'Guided plan on the job page. Stop conditions apply. '+safetyFor(job)); });
      if(followUpDays>0) icsEvent(hashId(job.id+':followup:'+fmtDay(start)),followUp,{h:9,m:0},{h:9,m:30},
        'Follow-up check: '+title,'Still working? Check warranty/aftercare dates on the job page.');
    }
    icsLines.push('END:VCALENDAR');
    var L=[job.title+' — SCHEDULE PLAN (your dates, built on this device)',
      'Free to use. No fake employees. Nothing is booked, sent or reminded',
      'by this page — import the .ics into your own calendar if you want',
      'reminders. Times are local floating time, as entered.','',
      'TASK: '+(task||'not written yet'),
      'WORK: '+workHours+'h + '+bufferPct+'% buffer = '+bufferedHours+'h planned, '+
        hoursPerDay+'h/day = '+workDays+' session(s)'+(skipWeekends?', weekends skipped':'')];
    if(milestones.length){ L.push('','MILESTONES');
      milestones.forEach(function(m){ L.push('  '+m.date+' ('+m.weekday+')'+(m.time?' '+m.time:'')+' — '+m.label); }); }
    if(sessions.length){ L.push('','SESSIONS');
      sessions.slice(0,60).forEach(function(s,i){ L.push('  '+(i+1)+'. '+s.date+' ('+s.weekday+') '+
        s.start+'-'+s.end+' · '+s.hours+'h'); });
      if(sessions.length>60) L.push('  ... and '+(sessions.length-60)+' more session(s)'); }
    L.push('','BEFORE THE FIRST SESSION','  [ ] '+safetyFor(job),
      '  [ ] Readiness check above passed (danger/license/permit)',
      '  [ ] Tools/parts on hand by the prep-by date',
      '  [ ] Someone knows the plan and the stop conditions','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: guided fix plan (how), quote comparator,',
      'job tracker, aftercare planner, resolution packet.',
      'By Anonymous of Peace.');
    return { task:task, startDate:start?fmtDay(start):null, startTime:fmtTime(startTime),
      workHours:workHours, hoursPerDay:hoursPerDay, bufferPct:bufferPct,
      bufferedHours:bufferedHours, workDays:workDays, skipWeekends:skipWeekends,
      sessions:sessions, milestones:milestones, flags:flags,
      finishDate:finish?fmtDay(finish):null, text:L.join('\n'),
      ics:icsLines.join('\r\n')+'\r\n' };
  }
  /* Hourly 2026-12-28 19:12: parts & materials planner. Readiness
     (17:12) decides, schedule (18:12) dates it, guided fix does it —
     but nothing turned "tools/parts on hand by prep-by" into an
     actual buy list. This closes the prep stage: user item lines
     (name | needed | have | unit cost | unit) + waste allowance +
     tax + budget -> buy quantities, have-vs-buy split, totals,
     over-budget flag, one-trip shopping list + CSV. User numbers
     only, on-device; no prices are looked up, nothing is ordered,
     no store is recommended — verify sizes/fit before buying. */
  function planParts(job, input){
    input=input||{};
    var task=clip(input.task,300);
    var wastePct=Math.min(100,qnum(input.wastePct,100));
    var taxPct=Math.min(50,qnum(input.taxPct,50));
    var budget=qnum(input.budget,100000000);
    var raw=String(input.items==null?'':input.items).split('\n');
    var items=[], flags=[], seen={};
    raw.forEach(function(line){
      line=line.trim(); if(!line) return;
      var p=line.split('|').map(function(x){return x.trim();});
      var name=clip(p[0]||'',120); if(!name) return;
      var needed=qnum(p[1],1000000), have=qnum(p[2],1000000),
          unitCost=qnum(p[3],1000000), unit=clip(p[4]||'',20);
      var spares=Math.round(needed*wastePct/100);
      var withWaste=needed+spares;
      var buy=Math.max(0,Math.ceil(withWaste-have-1e-9));
      var key=name.toLowerCase();
      if(seen[key]) flags.push('duplicate item "'+name+'" — merge the lines so quantities are not double-counted');
      seen[key]=true;
      if(needed<=0) flags.push('"'+name+'" has no needed quantity — check the line');
      if(buy>0&&unitCost<=0) flags.push('"'+name+'" needs buying but has no unit cost — total will be low');
      items.push({ name:name, needed:needed, have:have, unitCost:unitCost,
        unit:unit, buy:buy, lineCost:num(buy*unitCost),
        haveValue:num(Math.min(have,withWaste)*unitCost),
        covered:buy===0&&needed>0 });
    });
    var buyCount=items.filter(function(i){return i.buy>0;}).length;
    var coveredCount=items.filter(function(i){return i.covered;}).length;
    var subtotal=num(items.reduce(function(a,i){return a+i.lineCost;},0));
    var tax=num(subtotal*taxPct/100), total=num(subtotal+tax);
    var haveValue=num(items.reduce(function(a,i){return a+i.haveValue;},0));
    var overBudget=budget>0&&total>budget;
    if(!task) flags.push('no task written yet — name what these parts are for');
    if(!items.length) flags.push('no items entered — one per line: name | needed | have | unit cost | unit');
    if(items.length&&buyCount===0) flags.push('everything is already on hand — double-check sizes/fit before the start date, not during');
    if(overBudget) flags.push('over budget by '+num(total-budget)+' — trim quantities, reuse what you have, or raise the budget honestly');
    if(wastePct===0&&items.length) flags.push('no waste/spare allowance — one cut wrong or one dropped screw means another trip; 10% is a common planning cushion, your call');
    function money(n){ return n.toFixed(2); }
    var L=[job.title+' — PARTS & MATERIALS PLAN (your numbers, built on this device)',
      'Free to use. No fake employees. No prices are looked up and nothing',
      'is ordered for you — enter real store prices, verify sizes and fit',
      'against the actual job before buying, and keep receipts for returns.','',
      'TASK: '+(task||'not written yet'),
      'WASTE/SPARE ALLOWANCE: '+wastePct+'% · TAX: '+taxPct+'%'+(budget>0?' · BUDGET: '+money(budget):'')];
    if(items.length){
      L.push('','ONE-TRIP SHOPPING LIST (buy these)');
      var any=false;
      items.forEach(function(i){ if(i.buy>0){ any=true;
        L.push('  [ ] '+i.buy+(i.unit?' '+i.unit:'')+' × '+i.name+
          (i.unitCost>0?' @ '+money(i.unitCost)+' = '+money(i.lineCost):' (no price entered)')); } });
      if(!any) L.push('  (nothing to buy — all covered)');
      L.push('','ALREADY ON HAND (check size/fit, do not re-buy)');
      any=false;
      items.forEach(function(i){ if(i.have>0){ any=true;
        L.push('  [ ] '+i.have+(i.unit?' '+i.unit:'')+' × '+i.name+(i.covered?' — covered':' — still short, see list above')); } });
      if(!any) L.push('  (nothing on hand yet)');
      L.push('','TOTALS',
        '  Items: '+items.length+' ('+buyCount+' to buy, '+coveredCount+' fully covered)',
        '  Subtotal to buy: '+money(subtotal),
        '  Tax ('+taxPct+'%): '+money(tax),
        '  TOTAL TO BUY: '+money(total),
        '  Value already on hand: '+money(haveValue));
      if(budget>0) L.push('  Budget: '+money(budget)+' — '+(overBudget?'OVER by '+money(total-budget):'under by '+money(budget-total)));
    }
    L.push('','BEFORE YOU BUY','  [ ] '+safetyFor(job),
      '  [ ] Measure the actual job (photo with a tape/ruler in frame helps)',
      '  [ ] Check what you already own before the trip, not after',
      '  [ ] Keep unopened spares + receipts until the job verifies done','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: schedule planner (prep-by date), guided fix',
      'plan (how), quote comparator, job tracker, aftercare planner.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,needed,have,buy,unit,unit_cost,line_cost'].concat(items.map(function(i){
      return [i.name,i.needed,i.have,i.buy,i.unit,i.unitCost,i.lineCost].map(csvCell).join(',');
    })).join('\n')+'\n';
    return { task:task, wastePct:wastePct, taxPct:taxPct, budget:budget,
      items:items, buyCount:buyCount, coveredCount:coveredCount,
      subtotal:subtotal, tax:tax, total:total, haveValue:haveValue,
      overBudget:overBudget, flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-28 20:12: measurement & quantity worksheet.
     Parts planner (19:12) needs quantities, but nothing turned
     actual dimensions into those quantities. This closes the
     measure stage before it: user lines (name | shape | a | b |
     c | openings | coverage per unit | unit cost) in the user's
     own unit (ft/m/in/cm) -> gross/net area, volume, linear run,
     circle area/circumference, units to buy with waste allowance,
     cost, metric conversion, and paste-ready lines for the parts
     planner. User measurements only, on-device; coverage figures
     come off the user's product label, never invented here —
     measure twice, verify fit/coverage before buying. */
  function measureJob(job, input){
    input=input||{};
    var task=clip(input.task,300);
    var unit=['ft','m','in','cm'].indexOf(input.unit)>=0?input.unit:'ft';
    var toM={ft:0.3048,m:1,in:0.0254,cm:0.01}[unit];
    var wastePct=Math.min(100,qnum(input.wastePct,100));
    var raw=String(input.lines==null?'':input.lines).split('\n');
    var items=[], flags=[], seen={};
    var totalArea=0,totalVolume=0,totalLinear=0,totalCost=0;
    raw.forEach(function(line){
      line=line.trim(); if(!line) return;
      var p=line.split('|').map(function(x){return x.trim();});
      var name=clip(p[0]||'',120); if(!name) return;
      var shape=String(p[1]||'rect').toLowerCase();
      if(['rect','wall','volume','linear','circle'].indexOf(shape)<0){
        flags.push('"'+name+'" shape "'+shape+'" not known — treated as rect (use rect, wall, volume, linear, or circle)');
        shape='rect';
      }
      var a=qnum(p[2],1000000), b=qnum(p[3],1000000), c=qnum(p[4],1000000),
          openings=qnum(p[5],1000000), coverage=qnum(p[6],1000000),
          unitCost=qnum(p[7],1000000);
      var gross=0, net=0, kind='area', extra='';
      if(shape==='rect'||shape==='wall'){ gross=a*b; kind='area'; }
      else if(shape==='volume'){ gross=a*b*c; kind='volume'; }
      else if(shape==='linear'){ gross=a*Math.max(1,Math.round(b||1)); kind='linear'; }
      else if(shape==='circle'){ gross=Math.PI*Math.pow(a/2,2); kind='area';
        extra='circumference '+num(Math.PI*a)+' '+unit; }
      net=gross;
      if(kind==='area'&&openings>0){
        net=Math.max(0,gross-openings);
        if(openings>=gross&&gross>0) flags.push('"'+name+'" openings ('+num(openings)+') meet or exceed the whole surface ('+num(gross)+') — re-measure');
      }
      if(a<=0||((shape==='rect'||shape==='wall'||shape==='volume')&&b<=0)||(shape==='volume'&&c<=0))
        flags.push('"'+name+'" is missing a dimension — quantity will be wrong until all sides are measured');
      var key=name.toLowerCase();
      if(seen[key]) flags.push('duplicate line "'+name+'" — merge or rename so quantities are not double-counted');
      seen[key]=true;
      var units=0;
      if(coverage>0&&net>0) units=Math.ceil(net*(1+wastePct/100)/coverage-1e-9);
      else if(net>0) flags.push('"'+name+'" has no coverage-per-unit — enter the figure from the product label to get units to buy');
      var cost=num(units*unitCost);
      if(units>0&&unitCost<=0) flags.push('"'+name+'" needs '+units+' unit(s) but has no unit cost — total will be low');
      if(kind==='area') totalArea+=net;
      else if(kind==='volume') totalVolume+=net;
      else totalLinear+=net;
      totalCost+=cost;
      items.push({ name:name, shape:shape, a:a, b:b, c:c, openings:openings,
        coverage:coverage, unitCost:unitCost, kind:kind, extra:extra,
        gross:num(gross), net:num(net), units:units, cost:cost });
    });
    totalArea=num(totalArea); totalVolume=num(totalVolume);
    totalLinear=num(totalLinear); totalCost=num(totalCost);
    if(!task) flags.push('no task written yet — name what you are measuring for');
    if(!items.length) flags.push('no lines entered — one per line: name | shape | a | b | c | openings | coverage per unit | unit cost');
    if(wastePct===0&&items.length) flags.push('no waste allowance — cuts, spills, and mistakes happen; 10% is a common planning cushion, your call');
    function money(n){ return n.toFixed(2); }
    var sq='sq '+unit, cu='cu '+unit;
    var L=[job.title+' — MEASUREMENT & QUANTITY WORKSHEET (your measurements, built on this device)',
      'Free to use. No fake employees. Coverage figures come from the',
      'product label you enter — none are invented here. Measure twice,',
      'verify size, fit, and coverage against the actual job before buying.','',
      'TASK: '+(task||'not written yet'),
      'UNIT: '+unit+' · WASTE ALLOWANCE: '+wastePct+'%'];
    if(items.length){
      L.push('','MEASURED LINES');
      items.forEach(function(i){
        var dims=i.shape==='circle'?('diameter '+i.a+' '+unit):
          i.shape==='linear'?('run '+i.a+' '+unit+' × '+Math.max(1,Math.round(i.b||1))):
          (i.a+' × '+i.b+(i.shape==='volume'?' × '+i.c:'')+' '+unit);
        var q=i.kind==='area'?sq:i.kind==='volume'?cu:unit;
        L.push('  '+i.name+' ('+i.shape+', '+dims+'): gross '+i.gross+' '+q+
          (i.openings>0&&i.kind==='area'?', openings −'+i.openings+', net '+i.net+' '+q:'')+
          (i.extra?', '+i.extra:'')+
          (i.units>0?' → buy '+i.units+' unit(s)'+(i.unitCost>0?' @ '+money(i.unitCost)+' = '+money(i.cost):' (no price entered)'):''));
      });
      L.push('','TOTALS (net, after openings)');
      if(totalArea>0) L.push('  Area: '+totalArea+' '+sq+' = '+num(totalArea*toM*toM)+' sq m');
      if(totalVolume>0) L.push('  Volume: '+totalVolume+' '+cu+' = '+num(totalVolume*Math.pow(toM,3)*1000)+' litres');
      if(totalLinear>0) L.push('  Linear: '+totalLinear+' '+unit+' = '+num(totalLinear*toM)+' m');
      L.push('  Estimated material cost (units × your prices): '+money(totalCost));
      var paste=items.filter(function(i){return i.units>0;});
      if(paste.length){
        L.push('','PASTE INTO THE PARTS PLANNER BELOW (name | needed | have | unit cost | unit)');
        paste.forEach(function(i){
          L.push('  '+i.name+' material | '+i.units+' | 0 | '+money(i.unitCost)+' | unit');
        });
      }
    }
    L.push('','MEASURE RIGHT','  [ ] '+safetyFor(job),
      '  [ ] Measure the actual job twice; photo with a tape/ruler in frame helps',
      '  [ ] Subtract doors/windows/openings from wall area, not from floor area',
      '  [ ] Read coverage off the real product label — surfaces and coats change it','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: parts & materials planner (paste the lines',
      'above), schedule planner, guided fix plan, quote comparator.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,shape,kind,gross,openings,net,unit,coverage_per_unit,units_to_buy,unit_cost,cost'].concat(items.map(function(i){
      return [i.name,i.shape,i.kind,i.gross,i.openings,i.net,unit,i.coverage,i.units,i.unitCost,i.cost].map(csvCell).join(',');
    })).join('\n')+'\n';
    return { task:task, unit:unit, wastePct:wastePct, items:items,
      totalArea:totalArea, totalVolume:totalVolume, totalLinear:totalLinear,
      totalCost:totalCost, flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-28 21:12: tool & safety-gear readiness /
     rental-vs-buy planner. Measure (20:12) and parts (19:12)
     cover quantities and materials, but nothing decided the
     tools and safety gear themselves: own/borrow/rent/buy/
     missing per item, rent total vs buy price with break-even
     days, refundable deposits kept separate from cost,
     contingency + budget check, and a hard readiness gate —
     missing/expired/replace safety gear means do not start.
     User prices/rates only, on-device; nothing is rented,
     bought, reserved, or booked here, and no rental-shop
     availability or price is claimed. */
  function planTools(job, input){
    input=input||{};
    var task=clip(input.task,300);
    var budget=qnum(input.budget,100000000);
    var contingencyPct=Math.min(100,qnum(input.contingencyPct,100));
    var raw=String(input.lines==null?'':input.lines).split('\n');
    var items=[], flags=[], seen={};
    var chosenCost=0, deposits=0, readyNow=0, planned=0, blocked=0, safetyCount=0;
    raw.forEach(function(line){
      line=line.trim(); if(!line) return;
      var p=line.split('|').map(function(x){return x.trim();});
      var name=clip(p[0]||'',120); if(!name) return;
      var kind=String(p[1]||'tool').toLowerCase();
      if(['tool','safety','consumable'].indexOf(kind)<0){
        flags.push('"'+name+'" kind "'+kind+'" not known — treated as tool (use tool, safety, or consumable)');
        kind='tool';
      }
      var status=String(p[2]||'missing').toLowerCase();
      if(['own','borrow','rent','buy','missing'].indexOf(status)<0){
        flags.push('"'+name+'" status "'+status+'" not known — treated as missing (use own, borrow, rent, buy, or missing)');
        status='missing';
      }
      var days=Math.round(qnum(p[3],3650));
      var rentPerDay=qnum(p[4],1000000), buyPrice=qnum(p[5],1000000),
          deposit=qnum(p[6],1000000);
      var condition=String(p[7]||'ok').toLowerCase();
      if(['ok','check','replace','expired'].indexOf(condition)<0){
        flags.push('"'+name+'" condition "'+condition+'" not known — treated as check (use ok, check, replace, or expired)');
        condition='check';
      }
      if(kind==='safety') safetyCount++;
      var rentTotal=(days>0&&rentPerDay>0)?num(days*rentPerDay):0;
      var breakEven=(rentPerDay>0&&buyPrice>0)?num(buyPrice/rentPerDay,1):null;
      var cheaper=null;
      if(rentTotal>0&&buyPrice>0) cheaper=rentTotal<buyPrice?'rent':(buyPrice<rentTotal?'buy':'either');
      else if(rentTotal>0) cheaper='rent';
      else if(buyPrice>0) cheaper='buy';
      var cost=0, depositDue=0, state='';
      if(status==='own'||status==='borrow'){
        if(condition==='ok'){ state='ready'; readyNow++; }
        else { state='blocked'; blocked++;
          flags.push('"'+name+'" is on hand but condition is "'+condition+'" — '+
            (kind==='safety'?'safety gear in that state means do not start until it is replaced':'repair/replace or plan a rental before starting')); }
      } else if(status==='rent'){
        state='planned'; planned++; cost=rentTotal; depositDue=deposit;
        if(days<=0) flags.push('"'+name+'" marked rent but no days needed entered — rent total will be wrong');
        if(rentPerDay<=0) flags.push('"'+name+'" marked rent but no rent-per-day entered — enter the rate you were quoted');
        if(cheaper==='buy') flags.push('"'+name+'" renting '+days+' day(s) costs '+rentTotal+' vs buying at '+buyPrice+' — buying is cheaper on your numbers (break-even '+breakEven+' days)');
      } else if(status==='buy'){
        state='planned'; planned++; cost=buyPrice;
        if(buyPrice<=0) flags.push('"'+name+'" marked buy but no buy price entered — total will be low');
        if(cheaper==='rent') flags.push('"'+name+'" buying costs '+buyPrice+' vs renting '+days+' day(s) at '+rentTotal+' — renting is cheaper on your numbers (break-even '+breakEven+' days)');
      } else { /* missing */
        state='blocked'; blocked++;
        if(cheaper==='rent'){ cost=rentTotal; depositDue=deposit; }
        else if(cheaper==='buy'||cheaper==='either'){ cost=buyPrice; }
        flags.push('"'+name+'" is missing — '+(cheaper?
          'cheaper on your numbers: '+cheaper+' ('+(cheaper==='rent'?rentTotal:buyPrice)+'); decide and reserve/buy before the prep-by date':
          'enter rent-per-day + days and/or a buy price to compare rent vs buy'));
        if(kind==='safety') flags.push('SAFETY GATE: "'+name+'" is safety gear and missing — do not start without it; never improvise safety gear');
      }
      if(kind==='safety'&&(condition==='expired'||condition==='replace')&&status!=='own'&&status!=='borrow')
        flags.push('SAFETY GATE: "'+name+'" condition is "'+condition+'" — only start with in-date, working safety gear in hand');
      var key=name.toLowerCase();
      if(seen[key]) flags.push('duplicate line "'+name+'" — merge or rename so costs are not double-counted');
      seen[key]=true;
      chosenCost+=cost; deposits+=depositDue;
      items.push({ name:name, kind:kind, status:status, days:days,
        rentPerDay:rentPerDay, buyPrice:buyPrice, deposit:deposit,
        condition:condition, rentTotal:rentTotal, breakEvenDays:breakEven,
        cheaper:cheaper, cost:num(cost), depositDue:num(depositDue), state:state });
    });
    chosenCost=num(chosenCost); deposits=num(deposits);
    var contingency=num(chosenCost*contingencyPct/100);
    var grandTotal=num(chosenCost+contingency);
    var cashUpFront=num(grandTotal+deposits);
    var overBudget=budget>0&&grandTotal>budget;
    var readinessPct=items.length?Math.round((readyNow+planned)/items.length*100):0;
    var canStart=items.length>0&&blocked===0;
    if(!task) flags.push('no task written yet — name what these tools are for');
    if(!items.length) flags.push('no lines entered — one per line: name | kind tool/safety/consumable | status own/borrow/rent/buy/missing | days | rent per day | buy price | deposit | condition ok/check/replace/expired');
    if(items.length&&safetyCount===0) flags.push('no safety gear listed — add the safety items for this job (eye/ear/hand/respiratory/fall protection as the task needs) before starting');
    if(overBudget) flags.push('over budget by '+num(grandTotal-budget)+' on your numbers — rent instead of buy, borrow, or raise the budget');
    function money(n){ return n.toFixed(2); }
    var L=[job.title+' — TOOL & SAFETY-GEAR PLANNER (your prices, built on this device)',
      'Free to use. No fake employees. Nothing is rented, bought,',
      'reserved, or booked here, and no shop availability or price',
      'is claimed — rates are the ones you entered. Deposits are',
      'refundable cash held, kept separate from cost below.','',
      'TASK: '+(task||'not written yet'),
      'READINESS: '+readinessPct+'% ('+readyNow+' ready now, '+planned+
        ' planned rent/buy, '+blocked+' blocked of '+items.length+') — '+
        (canStart?'every listed item is ready or planned; still inspect gear in hand before starting':
          'NOT ready to start until blocked items are resolved')];
    if(items.length){
      L.push('','ITEMS');
      items.forEach(function(i){
        L.push('  ['+(i.state==='ready'?'x':i.state==='planned'?'~':' ')+'] '+i.name+
          ' ('+i.kind+', '+i.status+(i.condition!=='ok'?', condition '+i.condition:'')+')'+
          (i.rentTotal>0?' rent '+i.days+'d = '+money(i.rentTotal):'')+
          (i.buyPrice>0?' buy '+money(i.buyPrice):'')+
          (i.breakEvenDays!=null?' break-even '+i.breakEvenDays+'d':'')+
          (i.cost>0?' → planned cost '+money(i.cost):'')+
          (i.depositDue>0?' + refundable deposit '+money(i.depositDue):''));
      });
      L.push('','TOTALS (your numbers only)',
        '  Planned rent/buy cost: '+money(chosenCost),
        '  Contingency '+contingencyPct+'%: '+money(contingency),
        '  Grand total cost: '+money(grandTotal)+
          (budget>0?' (budget '+money(budget)+(overBudget?', OVER by '+money(grandTotal-budget):', within budget')+')':''),
        '  Refundable deposits held: '+money(deposits),
        '  Cash needed up front (total + deposits): '+money(cashUpFront));
    } else if((job.tools||[]).length){
      L.push('','START FROM THIS JOB\'S TOOL LIST (mark each own/borrow/rent/buy/missing)');
      job.tools.forEach(function(t){ L.push('  [ ] '+t+' | tool | missing | 1 | 0 | 0 | 0 | ok'); });
      L.push('  [ ] Safety gear for this task | safety | missing | 1 | 0 | 0 | 0 | ok');
    }
    L.push('','BEFORE YOU START','  [ ] '+safetyFor(job),
      '  [ ] Inspect every tool and safety item in hand; check expiry dates',
      '  [ ] Confirm rental pickup/return times against the schedule planner',
      '  [ ] Photo the gear laid out — proves condition before and after rental','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: schedule planner (prep-by date), DIY-vs-pro',
      'readiness, guided fix plan, parts & materials planner.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,kind,status,condition,days,rent_per_day,rent_total,buy_price,break_even_days,cheaper,planned_cost,deposit_due,state'].concat(items.map(function(i){
      return [i.name,i.kind,i.status,i.condition,i.days,i.rentPerDay,i.rentTotal,i.buyPrice,
        i.breakEvenDays==null?'':i.breakEvenDays,i.cheaper||'',i.cost,i.depositDue,i.state].map(csvCell).join(',');
    })).join('\n')+'\n';
    return { task:task, items:items, readyNow:readyNow, planned:planned,
      blocked:blocked, safetyCount:safetyCount, readinessPct:readinessPct,
      canStart:canStart, chosenCost:chosenCost, contingencyPct:contingencyPct,
      contingency:contingency, grandTotal:grandTotal, deposits:deposits,
      cashUpFront:cashUpFront, budget:budget, overBudget:overBudget,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-28 22:12: permit, inspection & sign-off
     planner. Readiness (17:12) asks whether a permit/license
     may be needed, but nothing tracked the actual approvals:
     one line per permit/inspection/license/approval/document
     with status, user-entered fee, due date and authority,
     a do-not-start gate on to-check/failed/expired items,
     overdue + due-soon flags, fee totals and a CSV. Rules
     vary by place and change: this never decides whether a
     permit is required, never files/books anything, and is
     not legal advice — verify with the authority named. */
  function planPermits(job, input){
    input=input||{};
    var task=clip(input.task,300), place=clip(input.place,200);
    function day(s){ s=String(s||'').trim();
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if(!m) return null;
      var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
      return (d.getUTCFullYear()===+m[1]&&d.getUTCMonth()===+m[2]-1&&
        d.getUTCDate()===+m[3])?d:null; }
    function isoOf(d){ return d?d.toISOString().slice(0,10):''; }
    var today=day(input.today)||day(isoOf(new Date()));
    var start=day(input.startDate);
    var raw=String(input.lines==null?'':input.lines).split('\n');
    var items=[], flags=[], seen={};
    var fees=0, cleared=0, pending=0, blocked=0, notNeeded=0;
    raw.forEach(function(line){
      line=line.trim(); if(!line) return;
      var p=line.split('|').map(function(x){return x.trim();});
      var name=clip(p[0]||'',120); if(!name) return;
      var kind=String(p[1]||'permit').toLowerCase();
      if(['permit','inspection','license','approval','document'].indexOf(kind)<0){
        flags.push('"'+name+'" kind "'+kind+'" not known — treated as permit (use permit, inspection, license, approval, or document)');
        kind='permit';
      }
      var status=String(p[2]||'to-check').toLowerCase();
      if(['not-needed','to-check','applied','approved','scheduled','passed','failed','expired'].indexOf(status)<0){
        flags.push('"'+name+'" status "'+status+'" not known — treated as to-check (use not-needed, to-check, applied, approved, scheduled, passed, failed, or expired)');
        status='to-check';
      }
      var fee=qnum(p[3],1000000);
      var dueRaw=String(p[4]||'').trim(), due=day(dueRaw);
      if(dueRaw&&!due) flags.push('"'+name+'" due date "'+dueRaw+'" is not a real YYYY-MM-DD date — ignored');
      var authority=clip(p[5]||'',160);
      var state='';
      if(status==='not-needed'){ state='not-needed'; notNeeded++;
        if(!authority) flags.push('"'+name+'" marked not-needed with no authority/source noted — write who or what confirmed that, rules vary by place');
      } else if(status==='approved'||status==='passed'){ state='cleared'; cleared++; fees+=fee;
      } else if(status==='applied'||status==='scheduled'){ state='pending'; pending++; fees+=fee;
        if(!due) flags.push('"'+name+'" is '+status+' but has no due/expected date — add one so it cannot silently slip');
      } else { state='blocked'; blocked++; fees+=fee;
        flags.push('DO NOT START on work needing "'+name+'" while it is '+status+
          (status==='to-check'?' — confirm with the authority whether it is required first':
           status==='failed'?' — fix the cited items and re-inspect/re-apply':
           ' — renew it before starting'));
      }
      var daysLeft=due?Math.round((due-today)/86400000):null;
      if(due&&state!=='cleared'&&state!=='not-needed'){
        if(daysLeft<0) flags.push('"'+name+'" was due '+isoOf(due)+' ('+(-daysLeft)+' day(s) ago) and is still '+status+' — overdue');
        else if(daysLeft<=14) flags.push('"'+name+'" is due '+isoOf(due)+' in '+daysLeft+' day(s) — due soon');
      }
      if(start&&due&&due>start&&state==='blocked')
        flags.push('"'+name+'" due '+isoOf(due)+' is after the planned start '+isoOf(start)+' but still '+status+' — move the start or clear it first');
      if(fee>0&&status==='not-needed')
        flags.push('"'+name+'" has a fee entered but is marked not-needed — fee left out of totals');
      var key=name.toLowerCase();
      if(seen[key]) flags.push('duplicate line "'+name+'" — merge or rename so fees are not double-counted');
      seen[key]=true;
      items.push({ name:name, kind:kind, status:status, fee:num(fee),
        due:isoOf(due), daysLeft:daysLeft, authority:authority, state:state });
    });
    items.sort(function(a,b){
      var rank={blocked:0,pending:1,cleared:2,'not-needed':3};
      if(rank[a.state]!==rank[b.state]) return rank[a.state]-rank[b.state];
      if(a.due&&b.due) return a.due<b.due?-1:1;
      return a.due?-1:(b.due?1:0); });
    fees=num(fees);
    var applicable=items.length-notNeeded;
    var readinessPct=applicable?Math.round(cleared/applicable*100):(items.length?100:0);
    var canStart=items.length>0&&blocked===0&&pending===0;
    if(!task) flags.push('no task written yet — name what these approvals are for');
    if(!place) flags.push('no place/jurisdiction written — permit and license rules are local; name the city/county/state you checked');
    if(!items.length) flags.push('no lines entered — one per line: name | kind permit/inspection/license/approval/document | status not-needed/to-check/applied/approved/scheduled/passed/failed/expired | fee | due YYYY-MM-DD | authority or source');
    if(items.length&&applicable===0) flags.push('every line is marked not-needed — keep the authority/source for each; this planner cannot confirm that for you');
    function money(n){ return n.toFixed(2); }
    var L=[job.title+' — PERMIT, INSPECTION & SIGN-OFF PLANNER (your entries, built on this device)',
      'Free to use. No fake employees. Nothing is filed, booked,',
      'paid, or sent here, and this is not legal advice. Whether',
      'a permit or license is required depends on the place and',
      'the exact work — verify every line with the authority',
      'named, officially, before starting.','',
      'TASK: '+(task||'not written yet'),
      'PLACE / JURISDICTION: '+(place||'not written yet'),
      'PLANNED START: '+(start?isoOf(start):'not entered'),
      'CLEARANCE: '+readinessPct+'% cleared ('+cleared+' approved/passed, '+
        pending+' applied/scheduled, '+blocked+' blocked, '+notNeeded+
        ' not-needed of '+items.length+') — '+
        (canStart?'no blocked or pending approvals on your list; still verify officially before starting':
          'NOT clear to start on work needing blocked/pending items')];
    if(items.length){
      L.push('','APPROVALS (blocked first, then by due date)');
      items.forEach(function(i){
        L.push('  ['+(i.state==='cleared'?'x':i.state==='pending'?'~':
            i.state==='not-needed'?'-':' ')+'] '+i.name+' ('+i.kind+', '+i.status+')'+
          (i.fee>0&&i.state!=='not-needed'?' fee '+money(i.fee):'')+
          (i.due?' due '+i.due+(i.daysLeft!=null&&i.state!=='cleared'&&i.state!=='not-needed'?
            ' ('+(i.daysLeft<0?(-i.daysLeft)+'d overdue':'in '+i.daysLeft+'d')+')':''):'')+
          (i.authority?' — '+i.authority:''));
      });
      L.push('','FEES (your numbers only, not-needed lines excluded)',
        '  Total entered fees: '+money(fees));
    } else {
      L.push('','START BY CHECKING (mark each not-needed/to-check/applied/approved/scheduled/passed/failed/expired)',
        '  [ ] Building/trade permit for this exact work | permit | to-check | 0 |  | local building department',
        '  [ ] Licensed-pro requirement for this work | license | to-check | 0 |  | state/local licensing board',
        '  [ ] Rough-in / mid-work inspection (if any) | inspection | to-check | 0 |  | inspector / authority',
        '  [ ] Final inspection / sign-off | inspection | to-check | 0 |  | inspector / authority',
        '  [ ] HOA / landlord / owner approval (if any) | approval | to-check | 0 |  | approver',
        '  [ ] Plans, photos and product documents on file | document | to-check | 0 |  | where filed');
    }
    L.push('','BEFORE YOU START','  [ ] '+safetyFor(job),
      '  [ ] Verify each requirement with the named authority, officially — not a forum or a guess',
      '  [ ] Keep permit/license numbers and inspection cards with the job tracker',
      '  [ ] Photo every approval and inspection sign-off; export a backup','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: DIY-vs-pro readiness, schedule planner,',
      'guided fix plan, job tracker (final verify), aftercare planner.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,kind,status,fee,due,days_left,authority,state'].concat(items.map(function(i){
      return [i.name,i.kind,i.status,i.fee,i.due,i.daysLeft==null?'':i.daysLeft,
        i.authority,i.state].map(csvCell).join(',');
    })).join('\n')+'\n';
    return { task:task, place:place, startDate:isoOf(start), items:items,
      cleared:cleared, pending:pending, blocked:blocked, notNeeded:notNeeded,
      readinessPct:readinessPct, canStart:canStart, fees:fees,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-28 23:12: cleanup, disposal & recycling
     planner. The shell planned the work and tracked it to
     done, but nothing closed the site out: leftover parts,
     packaging, offcuts and old material had no sorted plan.
     One line per leftover with category (reuse/recycle/
     donate/hazardous/landfill/to-sort), quantity, unit
     weight, user-entered fee and destination; diversion
     share by weight, fee total, haul trips from a user-
     entered vehicle payload, and a not-done gate while
     anything is to-sort or hazardous has no destination.
     Disposal rules and fees are local and change: this
     never decides what is hazardous or where it may go,
     never books a haul, and invents no fee or rule —
     verify with the local program named. */
  function planCleanup(job, input){
    input=input||{};
    var task=clip(input.task,300), place=clip(input.place,200);
    var payload=qnum(input.payloadLb,1000000);
    var raw=String(input.lines==null?'':input.lines).split('\n');
    var items=[], flags=[], seen={};
    var fees=0, totalLb=0, divertedLb=0, hazardous=0, toSort=0, hazNoDest=0;
    var byCat={};
    raw.forEach(function(line){
      line=line.trim(); if(!line) return;
      var p=line.split('|').map(function(x){return x.trim();});
      var name=clip(p[0]||'',120); if(!name) return;
      var cat=String(p[1]||'to-sort').toLowerCase();
      if(['reuse','recycle','donate','hazardous','landfill','to-sort'].indexOf(cat)<0){
        flags.push('"'+name+'" category "'+cat+'" not known — treated as to-sort (use reuse, recycle, donate, hazardous, landfill, or to-sort)');
        cat='to-sort';
      }
      var qty=qnum(p[2],1000000), unitLb=qnum(p[3],1000000), feeEach=qnum(p[4],1000000);
      var dest=clip(p[5]||'',160);
      if(qty<=0) flags.push('"'+name+'" quantity is 0 or blank — enter how many, or remove the line');
      if(unitLb<=0) flags.push('"'+name+'" has no unit weight — diversion % and trips cannot count it until weighed or estimated by you');
      var lb=num(qty*unitLb), fee=num(qty*feeEach);
      totalLb+=lb; fees+=fee;
      if(cat==='reuse'||cat==='recycle'||cat==='donate') divertedLb+=lb;
      if(cat==='hazardous'){ hazardous++;
        if(!dest){ hazNoDest++;
          flags.push('DO NOT BIN "'+name+'" with general trash — it is marked hazardous and has no destination; name the local hazardous-waste program/drop-off you verified, keep it separate and labeled meanwhile');
        } else flags.push('"'+name+'" is marked hazardous — keep separate, labeled, and verify handling/drop-off rules with "'+dest+'" before moving it');
      }
      if(cat==='to-sort'){ toSort++;
        flags.push('"'+name+'" is still to-sort — decide reuse/recycle/donate/hazardous/landfill before calling the job done');
      }
      if((cat==='recycle'||cat==='donate'||cat==='landfill')&&!dest)
        flags.push('"'+name+'" ('+cat+') has no destination — name where it actually goes, rules and acceptance vary by place');
      if(feeEach>0&&cat==='reuse')
        flags.push('"'+name+'" is reuse but has a fee entered — check that fee is real before paying anyone');
      var key=name.toLowerCase();
      if(seen[key]) flags.push('duplicate line "'+name+'" — merge or rename so weight/fees are not double-counted');
      seen[key]=true;
      byCat[cat]=(byCat[cat]||0)+lb;
      items.push({ name:name, category:cat, qty:num(qty), unitLb:num(unitLb),
        lb:lb, feeEach:num(feeEach), fee:fee, destination:dest });
    });
    items.sort(function(a,b){
      var rank={hazardous:0,'to-sort':1,landfill:2,recycle:3,donate:4,reuse:5};
      if(rank[a.category]!==rank[b.category]) return rank[a.category]-rank[b.category];
      return b.lb-a.lb; });
    totalLb=num(totalLb); divertedLb=num(divertedLb); fees=num(fees);
    var diversionPct=totalLb>0?Math.round(divertedLb/totalLb*100):0;
    var trips=(payload>0&&totalLb>0)?Math.ceil(totalLb/payload):0;
    if(payload>0&&totalLb>payload)
      flags.push('total entered weight '+totalLb+' lb exceeds one load at your '+payload+' lb payload — plan '+trips+' trips or a bigger vehicle, and never overload past the vehicle rating');
    if(!payload&&items.length)
      flags.push('no vehicle payload entered — add payload lb (from the vehicle rating, not a guess) to get a trip count');
    var canFinish=items.length>0&&toSort===0&&hazNoDest===0;
    if(!task) flags.push('no task written yet — name what job this cleanup closes out');
    if(!place) flags.push('no place written — disposal/recycling rules are local; name the city/county you checked');
    if(!items.length) flags.push('no lines entered — one per line: name | category reuse/recycle/donate/hazardous/landfill/to-sort | qty | unit weight lb | fee each | destination');
    function money(n){ return n.toFixed(2); }
    var L=[job.title+' — CLEANUP, DISPOSAL & RECYCLING PLANNER (your entries, built on this device)',
      'Free to use. No fake employees. Nothing is hauled, booked,',
      'paid, or sent here. What counts as hazardous, what a',
      'recycler or landfill accepts, and every fee are local and',
      'change — verify each line with the destination named',
      'before moving anything. Never put hazardous material in',
      'general trash.','',
      'TASK: '+(task||'not written yet'),
      'PLACE: '+(place||'not written yet'),
      'CLOSE-OUT: '+(canFinish?'sorted, with a destination for hazardous items — still verify acceptance locally before hauling':
        'NOT done — sort every to-sort line and name a verified destination for hazardous items first'),
      'TOTALS (your numbers only): '+totalLb+' lb total, '+divertedLb+
        ' lb reuse/recycle/donate ('+diversionPct+'% diverted by entered weight), fees '+money(fees)+
        (trips?', about '+trips+' trip(s) at '+payload+' lb payload':'')];
    if(items.length){
      L.push('','LEFTOVERS (hazardous first, then to-sort, then heaviest)');
      items.forEach(function(i){
        L.push('  ['+(i.category==='to-sort'?' ':'x')+'] '+i.name+' ('+i.category+') qty '+i.qty+
          ' x '+i.unitLb+' lb = '+i.lb+' lb'+
          (i.fee>0?' fee '+money(i.fee):'')+
          (i.destination?' -> '+i.destination:' -> destination not named'));
      });
    } else {
      L.push('','SORT THESE FIRST (mark each reuse/recycle/donate/hazardous/landfill/to-sort)',
        '  [ ] Packaging and cardboard | recycle |  |  | 0 | local recycling',
        '  [ ] Offcuts and scrap material | to-sort |  |  | 0 | ',
        '  [ ] Old parts / removed fixtures | to-sort |  |  | 0 | ',
        '  [ ] Paint, solvents, chemicals, batteries, lamps | hazardous |  |  | 0 | local hazardous-waste program (verify)',
        '  [ ] Usable leftovers worth keeping | reuse |  |  | 0 | where stored, labeled',
        '  [ ] General debris | landfill |  |  | 0 | transfer station / landfill (verify fees)');
    }
    L.push('','BEFORE YOU CALL IT DONE','  [ ] '+safetyFor(job),
      '  [ ] Photo the cleared area and every labeled hazardous container',
      '  [ ] Keep disposal receipts with the job tracker / aftercare packet',
      '  [ ] Sweep, check for nails/sharps, leave the site as found or better','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: job tracker (final verify), aftercare',
      'planner, saved cases (export the record). By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,category,qty,unit_lb,total_lb,fee_each,fee,destination'].concat(items.map(function(i){
      return [i.name,i.category,i.qty,i.unitLb,i.lb,i.feeEach,i.fee,i.destination].map(csvCell).join(',');
    })).join('\n')+'\n';
    return { task:task, place:place, payloadLb:payload, items:items,
      totalLb:totalLb, divertedLb:divertedLb, diversionPct:diversionPct,
      fees:fees, trips:trips, hazardous:hazardous, toSort:toSort,
      canFinish:canFinish, flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 00:12: estimate & invoice builder.
     The shell could compare other people's written quotes
     and track payments, but nothing built your OWN written
     estimate or invoice. One line per charge (name | kind
     labor/materials/other | qty | unit price | taxable
     yes/no); subtotals by kind, discount %, tax on the
     taxable share after discount, deposit/paid, balance
     due, estimate-valid-until vs invoice-due wording, and
     a ready-to-send gate (lines, from, client, document
     number, sane dates). Your numbers only: nothing is
     sent, filed, charged, or collected here, no rate or
     tax rule is invented — verify tax treatment locally. */
  function planEstimate(job, input){
    input=input||{};
    var kind=String(input.kind||'estimate').toLowerCase()==='invoice'?'invoice':'estimate';
    var docNo=clip(input.docNo,60), fromName=clip(input.fromName,120),
        clientName=clip(input.clientName,120), notes=clip(input.notes,600);
    function dateOk(s){ s=clip(s,10);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
      var d=new Date(s+'T00:00:00Z');
      return isNaN(d.getTime())?'':s; }
    var issueDate=dateOk(input.issueDate), dueDate=dateOk(input.dueDate);
    var taxPct=qnum(input.taxPct,100), discountPct=qnum(input.discountPct,100),
        depositPct=qnum(input.depositPct,100), paid=qnum(input.paid);
    var raw=String(input.lines==null?'':input.lines).split('\n');
    var items=[], flags=[], seen={};
    var subtotal=0, taxable=0, byKind={labor:0,materials:0,other:0};
    raw.forEach(function(line){
      line=line.trim(); if(!line) return;
      var p=line.split('|').map(function(x){return x.trim();});
      var name=clip(p[0]||'',120); if(!name) return;
      var k=String(p[1]||'other').toLowerCase();
      if(['labor','materials','other'].indexOf(k)<0){
        flags.push('"'+name+'" kind "'+k+'" not known — treated as other (use labor, materials, or other)');
        k='other';
      }
      var qty=qnum(p[2],1000000), unit=qnum(p[3]);
      var taxFlag=String(p[4]||'yes').toLowerCase();
      var isTaxable=['yes','y','true','taxable'].indexOf(taxFlag)>=0;
      if(['yes','y','true','taxable','no','n','false','exempt'].indexOf(taxFlag)<0)
        flags.push('"'+name+'" taxable value "'+taxFlag+'" not known — treated as not taxable (use yes or no)');
      if(qty<=0) flags.push('"'+name+'" quantity is 0 or blank — enter how many/hours, or remove the line');
      if(unit<=0) flags.push('"'+name+'" unit price is 0 or blank — a free line is fine if intended, otherwise enter your price');
      var amount=num(qty*unit);
      subtotal+=amount; byKind[k]+=amount;
      if(isTaxable) taxable+=amount;
      var key=name.toLowerCase();
      if(seen[key]) flags.push('duplicate line "'+name+'" — merge or rename so it is not charged twice');
      seen[key]=true;
      items.push({ name:name, kind:k, qty:num(qty), unitPrice:num(unit),
        amount:amount, taxable:isTaxable });
    });
    subtotal=num(subtotal); taxable=num(taxable);
    ['labor','materials','other'].forEach(function(k){ byKind[k]=num(byKind[k]); });
    var discount=num(subtotal*discountPct/100);
    var taxableAfter=subtotal>0?num(taxable*(subtotal-discount)/subtotal):0;
    var tax=num(taxableAfter*taxPct/100);
    var total=num(subtotal-discount+tax);
    var deposit=num(total*depositPct/100);
    var balance=num(total-deposit-paid);
    if(balance<0) flags.push('deposit + paid exceeds the total by '+num(-balance).toFixed(2)+' — check the numbers before sending');
    if(taxPct>30) flags.push('tax percent '+taxPct+' looks high — verify the rate and what is taxable locally, none is assumed here');
    if(discountPct>=50&&items.length) flags.push('discount is '+discountPct+'% — confirm that is intended before sending');
    if(depositPct>50) flags.push('deposit is '+depositPct+'% of the total — a large up-front share; make sure the client agreed in writing');
    if(!items.length) flags.push('no lines entered — one per line: name | kind labor/materials/other | qty | unit price | taxable yes/no');
    if(!fromName) flags.push('no "from" name — the client needs to know who this '+(kind==='invoice'?'invoice':'estimate')+' is from');
    if(!clientName) flags.push('no client name written yet');
    if(!docNo) flags.push('no document number — number it (e.g. EST-001 / INV-001) so payments and changes can reference it');
    if(!issueDate) flags.push('no valid issue date (YYYY-MM-DD)');
    if(!dueDate) flags.push(kind==='invoice'?'no valid due date (YYYY-MM-DD) — state when payment is due':'no valid-until date (YYYY-MM-DD) — state how long this estimate holds');
    if(issueDate&&dueDate&&dueDate<issueDate)
      flags.push((kind==='invoice'?'due date':'valid-until date')+' is before the issue date — fix the dates');
    var ready=items.length>0&&!!fromName&&!!clientName&&!!docNo&&!!issueDate&&!!dueDate&&dueDate>=issueDate&&balance>=0;
    function money(n){ return n.toFixed(2); }
    var title=kind==='invoice'?'INVOICE':'ESTIMATE';
    var L=[job.title+' — '+title+(docNo?' '+docNo:'')+' (your entries, built on this device)',
      'Free to use. No fake employees. Nothing is sent, filed,',
      'charged, or collected here. Every price, the tax percent,',
      'and what is taxable are yours to verify locally — no rate',
      'or tax rule is invented. '+(kind==='invoice'?
        'An invoice states what is owed for work agreed/done.':
        'An estimate is not a final bill; agree changes in writing.'),'',
      'FROM: '+(fromName||'not written yet'),
      'CLIENT: '+(clientName||'not written yet'),
      'ISSUED: '+(issueDate||'not written yet')+'   '+
        (kind==='invoice'?'DUE: ':'VALID UNTIL: ')+(dueDate||'not written yet'),
      'READY TO SEND: '+(ready?'yes — still read it once before sending':
        'not yet — clear the flags below first')];
    if(items.length){
      L.push('','LINES');
      items.forEach(function(i){
        L.push('  '+i.name+' ('+i.kind+(i.taxable?', taxable':', not taxable')+') '+
          i.qty+' x '+money(i.unitPrice)+' = '+money(i.amount));
      });
    } else {
      L.push('','LINES (add one per line: name | labor/materials/other | qty | unit price | taxable yes/no)',
        '  Labor — describe the work | labor |  |  | yes',
        '  Materials — name them | materials |  |  | yes',
        '  Permit / disposal / other fees | other | 1 |  | no');
    }
    L.push('','TOTALS (your numbers only)',
      '  Labor '+money(byKind.labor)+' · Materials '+money(byKind.materials)+
        ' · Other '+money(byKind.other),
      '  Subtotal '+money(subtotal)+
        (discount>0?' − discount '+discountPct+'% ('+money(discount)+')':'')+
        ' + tax '+taxPct+'% on taxable '+money(taxableAfter)+' ('+money(tax)+')',
      '  TOTAL '+money(total));
    if(deposit>0) L.push('  Deposit due ('+depositPct+'%) '+money(deposit));
    if(paid>0) L.push('  Already paid '+money(paid));
    L.push('  BALANCE '+(kind==='invoice'?'DUE ':'AFTER DEPOSIT/PAID ')+money(balance));
    if(notes) L.push('','NOTES / TERMS (yours)', '  '+notes);
    L.push('','BEFORE YOU SEND',
      '  [ ] '+safetyFor(job),
      '  [ ] Scope, exclusions, and change-order rule in writing',
      '  [ ] License/permit numbers included where your area requires them (verify officially)',
      '  [ ] Keep a copy with the job tracker; reference '+(docNo||'the document number')+' on every payment','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: compare written quotes, job tracker',
      '(payments/changes/final verify), saved cases. By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,kind,qty,unit_price,amount,taxable'].concat(items.map(function(i){
      return [i.name,i.kind,i.qty,i.unitPrice,i.amount,i.taxable?'yes':'no'].map(csvCell).join(',');
    })).join('\n')+'\n';
    return { kind:kind, docNo:docNo, fromName:fromName, clientName:clientName,
      issueDate:issueDate, dueDate:dueDate, items:items, byKind:byKind,
      subtotal:subtotal, taxable:taxable, discountPct:discountPct, discount:discount,
      taxPct:taxPct, tax:tax, total:total, depositPct:depositPct, deposit:deposit,
      paid:paid, balance:balance, ready:ready, flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 01:12: time, mileage & expense log.
     The shell could build an estimate/invoice, but nothing
     recorded the hours, miles, and out-of-pocket costs that
     feed it. One line per entry (date | kind
     time/mileage/expense | description | qty hours-or-miles
     | unit rate-or-cost | receipt yes/no | billable yes/no);
     blank unit on time/mileage uses your entered hourly /
     per-mile rate. Totals by kind, billable vs not, hours,
     miles, missing-receipt and undated flags, records-ready
     gate, CSV. Your entries and rates only: no mileage or
     tax rate is invented, nothing is filed or claimed here,
     not tax advice — keep receipts, verify rules officially. */
  function planWorkLog(job, input){
    input=input||{};
    var clientName=clip(input.clientName,120), notes=clip(input.notes,600);
    function dateOk(s){ s=clip(s,10);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
      var d=new Date(s+'T00:00:00Z');
      return isNaN(d.getTime())?'':s; }
    var today=dateOk(input.today);
    var hourlyRate=qnum(input.hourlyRate), mileageRate=qnum(input.mileageRate,1000);
    var raw=String(input.lines==null?'':input.lines).split('\n');
    var items=[], flags=[], seen={};
    var byKind={time:0,mileage:0,expense:0};
    var billableTotal=0, total=0, hours=0, miles=0;
    var missingReceipts=0, undated=0;
    raw.forEach(function(line){
      line=line.trim(); if(!line) return;
      var p=line.split('|').map(function(x){return x.trim();});
      var date=dateOk(p[0]||'');
      var k=String(p[1]||'expense').toLowerCase();
      var desc=clip(p[2]||'',160);
      if(!desc && !date) return;
      if(['time','mileage','expense'].indexOf(k)<0){
        flags.push('"'+(desc||date)+'" kind "'+k+'" not known — treated as expense (use time, mileage, or expense)');
        k='expense';
      }
      if(!date){ undated++;
        flags.push('"'+(desc||k)+'" has no valid date (YYYY-MM-DD) — undated entries are hard to prove later'); }
      else if(today && date>today)
        flags.push('"'+desc+'" is dated '+date+', after today ('+today+') — future entries are a plan, not a record');
      if(!desc) flags.push('entry on '+(date||'no date')+' has no description — say what it was for');
      var qty=qnum(p[3],1000000);
      var unitRaw=String(p[4]==null?'':p[4]).trim();
      var unit=unitRaw===''? (k==='time'?hourlyRate : k==='mileage'?mileageRate : 0)
                             : qnum(unitRaw);
      if(k==='expense' && qty<=0) qty=1;
      if(qty<=0) flags.push('"'+desc+'" quantity is 0 or blank — enter hours or miles');
      if(unit<=0) flags.push('"'+desc+'" has no rate/cost — enter it on the line'+
        (k==='expense'?'':' or set your '+(k==='time'?'hourly':'per-mile')+' rate above')+
        ' (no rate is assumed here)');
      if(k==='time' && qty>24) flags.push('"'+desc+'" is '+qty+' hours in one entry — split it by day so the record stays believable');
      if(k==='mileage' && qty>2000) flags.push('"'+desc+'" is '+qty+' miles in one entry — check for a typo or split the trip');
      var receiptFlag=String(p[5]||'').toLowerCase();
      var hasReceipt=['yes','y','true'].indexOf(receiptFlag)>=0;
      if(receiptFlag && ['yes','y','true','no','n','false'].indexOf(receiptFlag)<0)
        flags.push('"'+desc+'" receipt value "'+receiptFlag+'" not known — treated as no receipt (use yes or no)');
      if(k==='expense' && !hasReceipt){ missingReceipts++;
        flags.push('"'+desc+'" expense has no receipt marked — keep the receipt/photo with this log'); }
      var billFlag=String(p[6]||'yes').toLowerCase();
      var billable=['yes','y','true','billable'].indexOf(billFlag)>=0;
      if(['yes','y','true','billable','no','n','false'].indexOf(billFlag)<0)
        flags.push('"'+desc+'" billable value "'+billFlag+'" not known — treated as not billable (use yes or no)');
      var amount=num(qty*unit);
      byKind[k]+=amount; total+=amount;
      if(billable) billableTotal+=amount;
      if(k==='time') hours+=qty;
      if(k==='mileage') miles+=qty;
      var key=(date+'|'+k+'|'+desc.toLowerCase()+'|'+qty+'|'+unit);
      if(seen[key]) flags.push('possible duplicate entry "'+desc+'" on '+(date||'no date')+' — check it is not logged twice');
      seen[key]=true;
      items.push({ date:date, kind:k, description:desc, qty:num(qty),
        unit:num(unit), amount:amount, receipt:hasReceipt, billable:billable });
    });
    items.sort(function(a,b){ return (a.date||'9999')<(b.date||'9999')?-1:1; });
    total=num(total); billableTotal=num(billableTotal);
    hours=num(hours); miles=num(miles);
    ['time','mileage','expense'].forEach(function(k){ byKind[k]=num(byKind[k]); });
    if(!items.length) flags.push('no entries yet — one per line: date | time/mileage/expense | description | qty | unit rate/cost | receipt yes/no | billable yes/no');
    if(items.length && hourlyRate<=0 && byKind.time>0 && items.some(function(i){return i.kind==='time'&&i.unit>0;}))
      flags.push('time priced per-line only — setting your hourly rate above makes future entries faster');
    var ready=items.length>0 && undated===0 && missingReceipts===0 && total>0;
    function money(n){ return n.toFixed(2); }
    var L=[job.title+' — TIME, MILEAGE & EXPENSE LOG (your entries, built on this device)',
      'Free to use. No fake employees. Nothing is filed, claimed,',
      'sent, or charged here. Rates are yours — no mileage, hourly,',
      'or tax rate is invented, and this is not tax advice. Keep',
      'receipts with the log; verify any deduction/reimbursement',
      'rule officially or with a qualified professional.','',
      'CLIENT / PROJECT: '+(clientName||'not written yet'),
      'YOUR RATES: hourly '+(hourlyRate>0?money(hourlyRate):'not set')+
        ' · per mile '+(mileageRate>0?money(mileageRate):'not set'),
      'RECORDS-READY: '+(ready?'yes — every entry dated, expenses receipted':
        'not yet — clear the flags below first')];
    if(items.length){
      L.push('','ENTRIES (date order)');
      items.forEach(function(i){
        L.push('  '+(i.date||'no date')+' · '+i.kind+' · '+i.description+' — '+
          i.qty+' x '+money(i.unit)+' = '+money(i.amount)+
          (i.kind==='expense'?(i.receipt?' · receipt yes':' · NO RECEIPT'):'')+
          (i.billable?' · billable':' · not billable'));
      });
    } else {
      L.push('','ENTRIES (add one per line: date | kind | description | qty | unit | receipt | billable)',
        '  2026-12-29 | time | On-site work | 3 |  | no | yes',
        '  2026-12-29 | mileage | Trip to site and back | 24 |  | no | yes',
        '  2026-12-29 | expense | Parts bought | 1 |  | yes | yes');
    }
    L.push('','TOTALS (your entries only)',
      '  Time '+hours+' h = '+money(byKind.time)+
        ' · Mileage '+miles+' mi = '+money(byKind.mileage)+
        ' · Expenses '+money(byKind.expense),
      '  TOTAL '+money(total)+' · billable '+money(billableTotal)+
        ' · not billable '+money(num(total-billableTotal)));
    if(notes) L.push('','NOTES (yours)', '  '+notes);
    L.push('','KEEP WITH THIS LOG',
      '  [ ] '+safetyFor(job),
      '  [ ] Receipts/photos for every expense, named by date',
      '  [ ] Odometer or trip note behind each mileage entry',
      '  [ ] Copy the billable lines into the estimate/invoice builder above','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: estimate & invoice builder, job tracker',
      '(payments/changes/final verify), saved cases. By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['date,kind,description,qty,unit,amount,receipt,billable'].concat(items.map(function(i){
      return [i.date,i.kind,i.description,i.qty,i.unit,i.amount,
        i.receipt?'yes':'no',i.billable?'yes':'no'].map(csvCell).join(',');
    })).join('\n')+'\n';
    return { clientName:clientName, hourlyRate:hourlyRate, mileageRate:mileageRate,
      items:items, byKind:byKind, hours:hours, miles:miles, total:total,
      billableTotal:billableTotal, missingReceipts:missingReceipts,
      undated:undated, ready:ready, flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 02:12: client intake, scope & consent
     checklist. The shell could diagnose, estimate, schedule,
     track, and log, but nothing recorded who authorized the
     work, what is in/out of scope, site access and hazards,
     photo/video permission, and the change/payment rules
     agreed before starting. Ready-to-start gate + score,
     scope CSV. Your entries only, on this device: this is
     NOT a contract, medical/legal consent form, or legal
     advice — regulated work needs its official forms, and
     nothing is sent, signed, or booked here. */
  function planIntake(job, input){
    input=input||{};
    var clientName=clip(input.clientName,120);
    var authorizedBy=clip(input.authorizedBy,120);
    var need=clip(input.need,600);
    var access=clip(input.access,400), hazards=clip(input.hazards,400);
    var startWindow=clip(input.startWindow,200);
    var changeRule=clip(input.changeRule,400);
    var paymentTerms=clip(input.paymentTerms,400);
    var notes=clip(input.notes,600);
    function linesOf(x){ return String(x==null?'':x).split('\n')
      .map(function(s){return clip(s.trim(),200);})
      .filter(function(s){return !!s;}); }
    var scopeIn=linesOf(input.scopeIn), scopeOut=linesOf(input.scopeOut);
    var photo=String(input.photoConsent||'not-asked').toLowerCase();
    if(['yes','no','not-asked'].indexOf(photo)<0) photo='not-asked';
    var contact=String(input.contactMethod||'unknown').toLowerCase();
    if(['text','call','email','in-person','unknown'].indexOf(contact)<0) contact='unknown';
    var flags=[];
    if(!clientName) flags.push('client/project name is blank — write who this work is for');
    if(!authorizedBy) flags.push('nobody named as authorizing the work — do not start on a guess; get the authorizer in writing');
    if(!need) flags.push('the need/problem is not described — write it in plain words before scoping');
    if(!scopeIn.length) flags.push('nothing listed in scope — list what IS included, one item per line');
    if(!scopeOut.length) flags.push('nothing listed out of scope — naming exclusions now prevents the commonest dispute later');
    if(!access) flags.push('site access not noted — entry, parking, keys/codes handling, pets, who will be there (never store alarm codes in a shared copy)');
    if(!hazards) flags.push('hazards not noted — ask and write them, or write "none known after asking"');
    if(photo==='not-asked') flags.push('photo/video permission not asked yet — ask before taking or sharing any photo or video');
    if(photo==='no') flags.push('photo/video permission is NO — take none for sharing; written notes only unless they change their mind in writing');
    if(contact==='unknown') flags.push('preferred contact method not chosen — text/call/email/in-person, so updates reach them');
    if(!startWindow) flags.push('no start window written — even "week of ..." beats assuming');
    if(!changeRule) flags.push('no change rule agreed — e.g. "no extra work without written OK and price first"');
    if(!paymentTerms) flags.push('no payment terms noted — point to the estimate/invoice and when payment is due');
    var checks=[!!clientName,!!authorizedBy,!!need,scopeIn.length>0,
      scopeOut.length>0,!!access,!!hazards,photo!=='not-asked',
      contact!=='unknown',!!startWindow,!!changeRule,!!paymentTerms];
    var done=checks.filter(Boolean).length;
    var score=Math.round(done/checks.length*100);
    var ready=!!clientName && !!authorizedBy && !!need &&
      scopeIn.length>0 && photo!=='not-asked';
    var L=[job.title+' — CLIENT INTAKE, SCOPE & CONSENT CHECKLIST (your entries, built on this device)',
      'Free to use. No fake employees. This is a planning checklist,',
      'NOT a contract, NOT a medical or legal consent form, and not',
      'legal advice. Regulated work needs its official forms and',
      'licensed professionals. Nothing is sent, signed, or booked',
      'here; print or copy it and agree it with the client directly.','',
      'CLIENT / PROJECT: '+(clientName||'not written yet'),
      'AUTHORIZED BY: '+(authorizedBy||'NOT NAMED — do not start yet'),
      'NEED / PROBLEM: '+(need||'not described yet'),
      'READY TO START: '+(ready?'yes — authorizer, need, scope, and photo answer recorded':
        'not yet — clear the flags below first')+'  ·  intake completeness '+score+'% ('+done+'/'+checks.length+')',
      '','IN SCOPE'];
    if(scopeIn.length) scopeIn.forEach(function(s){ L.push('  [ ] '+s); });
    else L.push('  (add one included item per line)');
    L.push('','OUT OF SCOPE (not included unless agreed in writing)');
    if(scopeOut.length) scopeOut.forEach(function(s){ L.push('  - '+s); });
    else L.push('  (add one excluded item per line)');
    L.push('','SITE & PEOPLE',
      '  Access: '+(access||'not noted'),
      '  Hazards: '+(hazards||'not noted — ask first'),
      '  Photo/video permission: '+(photo==='yes'?'YES — may take/share as agreed':
        photo==='no'?'NO — do not take/share':'NOT ASKED YET'),
      '  Preferred contact: '+contact,
      '  Start window: '+(startWindow||'not written'),
      '','AGREED RULES',
      '  Changes: '+(changeRule||'not agreed yet'),
      '  Payment: '+(paymentTerms||'not noted yet'),
      '  Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('','BEFORE STARTING',
      '  [ ] Client has seen this scope and the estimate',
      '  [ ] Permits/licenses checked (permit planner on this page)',
      '  [ ] Photo/video answer honored exactly as written above',
      '  [ ] Signed/dated by hand if either side wants it in writing: __________  Date: ______','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: guided fix, estimate & invoice builder,',
      'schedule planner, saved cases. By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['scope,item'].concat(
      scopeIn.map(function(s){return ['in',s].map(csvCell).join(',');}),
      scopeOut.map(function(s){return ['out',s].map(csvCell).join(',');})
    ).join('\n')+'\n';
    return { clientName:clientName, authorizedBy:authorizedBy, need:need,
      scopeIn:scopeIn, scopeOut:scopeOut, photoConsent:photo,
      contactMethod:contact, score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 03:12: handover, punch-list & sign-off
     packet. Intake opens the job and aftercare follows it, but
     nothing closed it: what was completed, what is still open
     (punch list with owner/due), documents/manuals handed over,
     keys/access returned, demo shown, warranty and payment
     status. Sign-off-ready gate + punch CSV. Your entries only,
     on this device: NOT a legal release, waiver, or contract,
     nothing is sent or signed here; regulated work needs its
     official sign-off/inspection records. */
  function planHandover(job, input){
    input=input||{};
    var clientName=clip(input.clientName,120);
    var completedBy=clip(input.completedBy,120);
    var finishDate=clip(input.finishDate,40);
    var keysReturned=clip(input.keysReturned,300);
    var warranty=clip(input.warranty,400);
    var paymentStatus=clip(input.paymentStatus,300);
    var notes=clip(input.notes,600);
    function linesOf(x){ return String(x==null?'':x).split('\n')
      .map(function(s){return clip(s.trim(),240);})
      .filter(function(s){return !!s;}); }
    var completed=linesOf(input.completedWork);
    var documents=linesOf(input.documents);
    var demo=String(input.demoShown||'not-yet').toLowerCase();
    if(['yes','no','not-yet','not-applicable'].indexOf(demo)<0) demo='not-yet';
    var punch=linesOf(input.punchList).map(function(line){
      var p=line.split('|').map(function(s){return s.trim();});
      var status=String(p[1]||'open').toLowerCase();
      if(['open','done','deferred'].indexOf(status)<0) status='open';
      return { item:p[0]||line, status:status,
        owner:clip(p[2]||'',80), due:clip(p[3]||'',40) };
    });
    var open=punch.filter(function(x){return x.status==='open';});
    var deferred=punch.filter(function(x){return x.status==='deferred';});
    var flags=[];
    if(!clientName) flags.push('client/project name is blank — write who receives the handover');
    if(!completedBy) flags.push('nobody named as completing the work — write who did it');
    if(!finishDate) flags.push('no finish date written — warranty and aftercare count from it');
    if(!completed.length) flags.push('nothing listed as completed — list what was done, one item per line, against the intake scope');
    open.forEach(function(x){
      if(!x.owner) flags.push('open punch item has no owner: "'+x.item+'" — name who finishes it');
      if(!x.due) flags.push('open punch item has no due date: "'+x.item+'"');
    });
    deferred.forEach(function(x){
      if(!x.owner||!x.due) flags.push('deferred item needs an owner and a date or it is forgotten: "'+x.item+'"');
    });
    if(!documents.length) flags.push('no documents/manuals listed as handed over — manuals, warranties, permits, photos, or write "none"');
    if(!keysReturned) flags.push('keys/access return not noted — keys, remotes, codes changed back, or "none held"');
    if(demo==='not-yet') flags.push('finished work not shown/demoed to the client yet — walk it together before sign-off');
    if(demo==='no') flags.push('demo marked NO — note why in notes and offer a walkthrough in writing');
    if(!warranty) flags.push('warranty terms not noted — point to the warranty paper; aftercare planner tracks it');
    if(!paymentStatus) flags.push('payment status not noted — paid in full, balance due, or per invoice; never guess');
    var checks=[!!clientName,!!completedBy,!!finishDate,completed.length>0,
      open.length===0,documents.length>0,!!keysReturned,
      demo==='yes'||demo==='not-applicable',!!warranty,!!paymentStatus];
    var done=checks.filter(Boolean).length;
    var score=Math.round(done/checks.length*100);
    var ready=!!clientName && completed.length>0 && open.length===0 &&
      (demo==='yes'||demo==='not-applicable');
    var L=[job.title+' — HANDOVER, PUNCH LIST & SIGN-OFF PACKET (your entries, built on this device)',
      'Free to use. No fake employees. This is a handover record,',
      'NOT a legal release, waiver, or contract, and not legal',
      'advice. Regulated work needs its official inspection and',
      'sign-off records. Nothing is sent or signed here; print or',
      'copy it and walk it with the client directly.','',
      'CLIENT / PROJECT: '+(clientName||'not written yet'),
      'COMPLETED BY: '+(completedBy||'not named yet'),
      'FINISH DATE: '+(finishDate||'not written yet'),
      'READY FOR SIGN-OFF: '+(ready?'yes — completed work listed, no open punch items, walkthrough done':
        'not yet — clear the flags / open punch items below first')+
        '  ·  handover completeness '+score+'% ('+done+'/'+checks.length+')',
      '','COMPLETED WORK'];
    if(completed.length) completed.forEach(function(s){ L.push('  [x] '+s); });
    else L.push('  (add one completed item per line)');
    L.push('','PUNCH LIST ('+open.length+' open, '+deferred.length+' deferred, '+
      punch.filter(function(x){return x.status==='done';}).length+' done)');
    if(punch.length) punch.forEach(function(x){
      L.push('  ['+(x.status==='done'?'x':' ')+'] '+x.item+' — '+x.status+
        (x.owner?' · owner: '+x.owner:'')+(x.due?' · due: '+x.due:'')); });
    else L.push('  (none — write any remaining item as: item | open/done/deferred | owner | due)');
    L.push('','HANDED OVER',
      '  Documents/manuals: '+(documents.length?documents.join('; '):'not listed yet'),
      '  Keys/access: '+(keysReturned||'not noted yet'),
      '  Walkthrough/demo shown: '+demo,
      '  Warranty: '+(warranty||'not noted yet'),
      '  Payment status: '+(paymentStatus||'not noted yet'),
      '  Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('','SIGN-OFF (by hand, if both sides want it in writing)',
      '  Client seen completed work and punch list above: __________  Date: ______',
      '  Completed by: __________  Date: ______','');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: aftercare planner, cleanup planner,',
      'estimate & invoice builder, saved cases. By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['item,status,owner,due'].concat(punch.map(function(x){
      return [x.item,x.status,x.owner,x.due].map(csvCell).join(','); })
    ).join('\n')+'\n';
    return { clientName:clientName, completed:completed, punch:punch,
      openCount:open.length, deferredCount:deferred.length,
      demoShown:demo, score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 04:12: job safety analysis / risk
     assessment. DIY-vs-pro decides who should do the work and
     permits/tools gate the start, but nothing listed the hazards
     themselves: what can hurt whom, how likely and how bad
     (1-5 x 1-5), the control and where it sits in the hierarchy
     (elimination > substitution > engineering > administrative >
     PPE), and the residual risk left after the control.
     Do-not-start gate while any residual risk is high/extreme.
     Your entries only, on this device: a planning aid, NOT an
     official safety assessment or a compliance determination;
     follow employer/site rules and official regulations, and
     get a qualified safety professional for high-risk work. */
  function planRiskAssessment(job, input){
    input=input||{};
    var taskName=clip(input.taskName,160);
    var location=clip(input.location,160);
    var assessedBy=clip(input.assessedBy,120);
    var date=clip(input.date,40);
    var people=clip(input.people,300);
    var emergencyPlan=clip(input.emergencyPlan,500);
    var stopWork=clip(input.stopWork,300);
    var notes=clip(input.notes,600);
    var TYPES=['elimination','substitution','engineering','administrative','ppe','none'];
    function band(score){ return score>=17?'extreme':score>=10?'high':score>=5?'medium':'low'; }
    function rating(v){ var n=parseInt(v,10);
      if(!isFinite(n)) return { value:0, valid:false };
      return { value:Math.min(5,Math.max(1,n)), valid:n>=1&&n<=5 }; }
    var flags=[];
    var hazards=String(input.hazards==null?'':input.hazards).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        var like=rating(p[2]), sev=rating(p[3]);
        var control=clip(p[4]||'',300);
        var type=String(p[5]||'none').toLowerCase();
        if(TYPES.indexOf(type)<0) type='none';
        var hasResid=!!(p[6]||p[7]);
        var rLike=hasResid?rating(p[6]):like, rSev=hasResid?rating(p[7]):sev;
        var initial=like.value*sev.value, residual=rLike.value*rSev.value;
        return { hazard:clip(p[0]||line,240), exposed:clip(p[1]||'',160),
          likelihood:like.value, severity:sev.value, control:control,
          controlType:type, residualLikelihood:rLike.value,
          residualSeverity:rSev.value, initial:initial, residual:residual,
          initialBand:band(initial), residualBand:band(residual),
          ratingsValid:like.valid&&sev.valid&&rLike.valid&&rSev.valid,
          residualEntered:hasResid };
      });
    if(!taskName) flags.push('task not named — write the exact task being assessed');
    if(!assessedBy) flags.push('nobody named as assessing — write who walked the task');
    if(!date) flags.push('no assessment date written — conditions change, date it');
    if(!people) flags.push('people doing/near the work not listed — include bystanders and the public');
    if(!hazards.length) flags.push('no hazards listed — one per line: hazard | who is exposed | likelihood 1-5 | severity 1-5 | control | control type | residual likelihood | residual severity');
    hazards.forEach(function(h){
      if(!h.exposed) flags.push('hazard has nobody exposed named: "'+h.hazard+'"');
      if(!h.ratingsValid) flags.push('likelihood/severity must each be 1-5 for: "'+h.hazard+'"');
      if((h.initialBand==='high'||h.initialBand==='extreme')&&(!h.control||h.controlType==='none'))
        flags.push(h.initialBand+' risk with no control: "'+h.hazard+'" — add a control before starting');
      if((h.initialBand==='high'||h.initialBand==='extreme')&&h.controlType==='ppe')
        flags.push('PPE is the only control for '+h.initialBand+' risk: "'+h.hazard+'" — PPE is the last line; look for elimination, substitution, or engineering first');
      if(h.control&&h.controlType!=='none'&&!h.residualEntered)
        flags.push('control entered but residual risk not re-rated: "'+h.hazard+'" — rate likelihood/severity again after the control');
      if(h.residual>h.initial)
        flags.push('residual risk is HIGHER than before the control: "'+h.hazard+'" — check the numbers or the control');
      if(h.residualBand==='high'||h.residualBand==='extreme')
        flags.push('residual risk still '+h.residualBand+' ('+h.residual+'): "'+h.hazard+'" — do not start until a stronger control brings it down');
    });
    if(!emergencyPlan) flags.push('no emergency plan written — who calls local emergency services, first aid, nearest exit/hospital, shutoffs');
    if(!stopWork) flags.push('stop-work rule not written — name who can stop the job and for what');
    var maxInitial=hazards.reduce(function(m,h){return Math.max(m,h.initial);},0);
    var maxResidual=hazards.reduce(function(m,h){return Math.max(m,h.residual);},0);
    var controlled=hazards.length>0&&hazards.every(function(h){
      return (h.initialBand!=='high'&&h.initialBand!=='extreme')||(!!h.control&&h.controlType!=='none'); });
    var checks=[!!taskName,!!assessedBy,!!date,!!people,hazards.length>0,
      controlled,!!emergencyPlan,!!stopWork];
    var done=checks.filter(Boolean).length;
    var score=Math.round(done/checks.length*100);
    var ready=!!taskName&&hazards.length>0&&controlled&&
      maxResidual<10&&!!emergencyPlan&&!!stopWork;
    var sorted=hazards.slice().sort(function(a,b){return b.residual-a.residual;});
    var L=[job.title+' — JOB SAFETY ANALYSIS / RISK ASSESSMENT (your entries, built on this device)',
      'Free to use. No fake employees. This is a planning aid,',
      'NOT an official safety assessment and not a compliance',
      'determination. Follow employer and site rules and official',
      'regulations; high-risk work needs a qualified safety',
      'professional. If it is not safe, stop — no schedule beats',
      'an injury. In an emergency call local emergency services.','',
      'TASK: '+(taskName||'not named yet'),
      'LOCATION: '+(location||'not written yet'),
      'ASSESSED BY: '+(assessedBy||'not named yet')+'  ·  DATE: '+(date||'not written yet'),
      'PEOPLE DOING / NEAR THE WORK: '+(people||'not listed yet'),
      'CLEAR TO START: '+(ready?'yes — every high/extreme hazard has a control and residual risk is below high':
        'NO — clear the flags below first')+
        '  ·  assessment completeness '+score+'% ('+done+'/'+checks.length+')'+
        '  ·  highest risk before controls '+maxInitial+' ('+band(maxInitial)+
        '), after controls '+maxResidual+' ('+band(maxResidual)+')',
      '','HAZARDS, HIGHEST RESIDUAL RISK FIRST'];
    if(sorted.length) sorted.forEach(function(h){
      L.push('  ['+h.residualBand.toUpperCase()+' '+h.residual+'] '+h.hazard+
        ' — exposed: '+(h.exposed||'not named')+
        ' · before '+h.likelihood+'x'+h.severity+'='+h.initial+' ('+h.initialBand+')'+
        ' · control ('+h.controlType+'): '+(h.control||'none entered')+
        ' · after '+h.residualLikelihood+'x'+h.residualSeverity+'='+h.residual); });
    else L.push('  (add one hazard per line: hazard | who is exposed | likelihood 1-5 | severity 1-5 | control | elimination/substitution/engineering/administrative/ppe/none | residual likelihood | residual severity)');
    L.push('','CONTROL HIERARCHY, STRONGEST FIRST',
      '  elimination (remove it) > substitution (safer way) >',
      '  engineering (guard/ventilate/isolate) > administrative',
      '  (procedure/training/signs) > PPE (last line, worn right)',
      '','EMERGENCY PLAN: '+(emergencyPlan||'not written yet'),
      'STOP-WORK RULE: '+(stopWork||'not written yet'),
      'Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: DIY-or-pro check, permits planner,',
      'tools & safety-gear planner, schedule planner, saved cases.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['hazard,exposed,likelihood,severity,initial_risk,control,control_type,residual_likelihood,residual_severity,residual_risk']
      .concat(hazards.map(function(h){
        return [h.hazard,h.exposed,h.likelihood,h.severity,h.initial,h.control,
          h.controlType,h.residualLikelihood,h.residualSeverity,h.residual]
          .map(csvCell).join(','); })
      ).join('\n')+'\n';
    return { taskName:taskName, hazards:hazards, maxInitial:maxInitial,
      maxResidual:maxResidual, score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 05:12: quality inspection / acceptance
     check. Handover lists punch items, but nothing checked the
     work against its spec before sign-off: each check with the
     expected spec, what was actually measured/observed, numeric
     low/high tolerance (auto pass/fail when measured is a
     number), a manual pass/fail/na result, defect severity and
     a rework owner + due date for every failure. Acceptance
     gate: no unchecked items and no failures. Your spec and
     measurements only, on this device: NOT an official
     inspection, certification, or code-compliance determination;
     regulated work needs a qualified inspector / the authority
     having jurisdiction. */
  function planQualityInspection(job, input){
    input=input||{};
    var work=clip(input.work,200);
    var inspector=clip(input.inspector,120);
    var date=clip(input.date,40);
    var standard=clip(input.standard,300);
    var notes=clip(input.notes,600);
    var SEV=['critical','major','minor'];
    function normResult(v){
      v=String(v||'').toLowerCase().trim();
      if(['pass','passed','ok','yes'].indexOf(v)>=0) return 'pass';
      if(['fail','failed','no'].indexOf(v)>=0) return 'fail';
      if(['na','n/a','not applicable'].indexOf(v)>=0) return 'na';
      return v?'unknown':'';
    }
    function numOrNull(v){
      if(v==null||String(v).trim()==='') return null;
      var n=parseFloat(v); return isFinite(n)?n:null;
    }
    var flags=[];
    var checks=String(input.checks==null?'':input.checks).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        var measured=clip(p[2]||'',160);
        var low=numOrNull(p[3]), high=numOrNull(p[4]);
        var mNum=numOrNull(measured);
        var manual=normResult(p[5]);
        var auto='';
        if(mNum!=null&&(low!=null||high!=null))
          auto=((low==null||mNum>=low)&&(high==null||mNum<=high))?'pass':'fail';
        var result=(manual==='pass'||manual==='fail'||manual==='na')?manual:(auto||'unchecked');
        var severity=String(p[6]||'').toLowerCase();
        if(SEV.indexOf(severity)<0) severity='';
        return { name:clip(p[0]||line,240), spec:clip(p[1]||'',300),
          measured:measured, measuredNum:mNum, low:low, high:high,
          manual:manual, auto:auto, result:result,
          severity:severity||'minor', severityEntered:!!severity,
          owner:clip(p[7]||'',120), due:clip(p[8]||'',40),
          conflict:(manual==='pass'||manual==='fail')&&!!auto&&manual!==auto };
      });
    if(!work) flags.push('work not named — write exactly what is being inspected');
    if(!inspector) flags.push('nobody named as inspecting — write who checked it (not only who did it)');
    if(!date) flags.push('no inspection date written — date it, conditions and work change');
    if(!standard) flags.push('no spec/standard source written — plan, contract, manual, code section you are checking against');
    if(!checks.length) flags.push('no checks listed — one per line: check | spec/expected | measured/observed | low | high | pass/fail/na (blank = auto from numbers) | critical/major/minor | rework owner | due');
    checks.forEach(function(c){
      if(!c.spec) flags.push('check has no spec/expected written: "'+c.name+'"');
      if(c.low!=null&&c.high!=null&&c.low>c.high)
        flags.push('low limit is above high limit for: "'+c.name+'" — check the tolerance');
      if((c.low!=null||c.high!=null)&&c.measured&&c.measuredNum==null)
        flags.push('measured value is not a number but numeric limits are set: "'+c.name+'" — auto pass/fail cannot run');
      if(c.manual==='unknown')
        flags.push('result must be pass, fail, or na for: "'+c.name+'"');
      if(c.conflict)
        flags.push('manual result ('+c.manual+') disagrees with measured-vs-tolerance ('+c.auto+'): "'+c.name+'" — re-measure or fix the entry');
      if(c.result==='unchecked')
        flags.push('not checked yet: "'+c.name+'" — enter measured/observed and a result');
      if(c.result==='na'&&!c.spec)
        flags.push('marked na with no reason in the spec field: "'+c.name+'"');
      if(c.result==='fail'){
        if(!c.severityEntered)
          flags.push('failure has no severity (critical/major/minor): "'+c.name+'"');
        if(!c.owner) flags.push('failure has no rework owner: "'+c.name+'"');
        if(!c.due) flags.push('failure has no rework due date: "'+c.name+'"');
      }
    });
    var pass=checks.filter(function(c){return c.result==='pass';}).length;
    var fail=checks.filter(function(c){return c.result==='fail';}).length;
    var na=checks.filter(function(c){return c.result==='na';}).length;
    var unchecked=checks.filter(function(c){return c.result==='unchecked';}).length;
    var critical=checks.filter(function(c){return c.result==='fail'&&c.severity==='critical';}).length;
    var applicable=pass+fail;
    var passRate=applicable?Math.round(pass/applicable*100):0;
    var allChecked=checks.length>0&&unchecked===0;
    var gate=[!!work,!!inspector,!!date,!!standard,checks.length>0,allChecked,checks.length>0&&fail===0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=!!work&&!!inspector&&checks.length>0&&allChecked&&fail===0&&applicable>0;
    var rank={fail:0,unchecked:1,pass:2,na:3};
    var sevRank={critical:0,major:1,minor:2};
    var sorted=checks.slice().sort(function(a,b){
      return (rank[a.result]-rank[b.result])||(sevRank[a.severity]-sevRank[b.severity]); });
    var L=[job.title+' — QUALITY INSPECTION / ACCEPTANCE CHECK (your entries, built on this device)',
      'Free to use. No fake employees. This records YOUR spec and',
      'YOUR measurements; it is NOT an official inspection,',
      'certification, or code-compliance determination. Regulated',
      'work needs a qualified inspector and the authority having',
      'jurisdiction. Do not sign off failed or unchecked work.','',
      'WORK INSPECTED: '+(work||'not named yet'),
      'INSPECTED BY: '+(inspector||'not named yet')+'  ·  DATE: '+(date||'not written yet'),
      'SPEC / STANDARD CHECKED AGAINST: '+(standard||'not written yet'),
      'ACCEPTANCE: '+(ready?'ready — every applicable check passes, nothing unchecked':
        'NOT READY — clear the failures/unchecked items and flags below')+
        '  ·  inspection completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  pass '+pass+' · fail '+fail+' ('+critical+' critical) · na '+na+
        ' · unchecked '+unchecked+'  ·  pass rate '+passRate+'% of applicable checks',
      '','CHECKS, FAILURES FIRST (critical, then major, then minor)'];
    if(sorted.length) sorted.forEach(function(c){
      L.push('  ['+c.result.toUpperCase()+(c.result==='fail'?' · '+c.severity:'')+'] '+c.name+
        ' — spec: '+(c.spec||'not written')+
        ' · measured/observed: '+(c.measured||'not entered')+
        ((c.low!=null||c.high!=null)?' · tolerance '+(c.low==null?'-inf':c.low)+' to '+(c.high==null?'+inf':c.high):'')+
        (c.auto?' · auto from numbers: '+c.auto:'')+
        (c.result==='fail'?' · rework: '+(c.owner||'no owner')+', due '+(c.due||'no date'):''));
    });
    else L.push('  (add one check per line: check | spec/expected | measured/observed | low | high | pass/fail/na | critical/major/minor | rework owner | due)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: handover & punch-list packet,',
      'aftercare planner, problem-resolution packet, saved cases.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['check,spec,measured,low,high,result,severity,rework_owner,due']
      .concat(checks.map(function(c){
        return [c.name,c.spec,c.measured,c.low==null?'':c.low,c.high==null?'':c.high,
          c.result,c.result==='fail'?c.severity:'',c.owner,c.due]
          .map(csvCell).join(','); })
      ).join('\n')+'\n';
    return { work:work, checks:checks, pass:pass, fail:fail, na:na,
      unchecked:unchecked, critical:critical, passRate:passRate,
      score:score, ready:ready, flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 06:12: training, competency &
     certification expiry tracker. Quality checked the work and
     risk checked the hazards, but nothing tracked whether the
     people are currently trained/qualified: each record skill/
     certification | holder | kind | issued | expires | required
     | evidence | provider, judged against an as-of date with a
     renew-within window. Expired required records block the
     ready gate. Your entries only, on this device: NOT a
     credential, license, or compliance determination; verify
     status with the issuing authority, and never work beyond
     what your actual credentials allow. */
  function planTrainingTracker(job, input){
    input=input||{};
    var person=clip(input.person,160);
    var asOf=clip(input.asOf,40);
    var notes=clip(input.notes,600);
    var renewDays=parseInt(input.renewWithinDays,10);
    if(!isFinite(renewDays)||renewDays<0) renewDays=90;
    if(renewDays>3650) renewDays=3650;
    var KINDS=['training','certification','license','competency'];
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    var asOfT=parseDate(asOf);
    var flags=[];
    var seen={};
    var records=String(input.records==null?'':input.records).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        var kind=String(p[2]||'').toLowerCase();
        var issued=clip(p[3]||'',40), expires=clip(p[4]||'',40);
        var issuedT=parseDate(issued), expiresT=parseDate(expires);
        var reqRaw=String(p[5]||'').toLowerCase();
        var required=(reqRaw==='yes'||reqRaw==='required'||reqRaw==='true');
        var daysLeft=(asOfT!=null&&expiresT!=null)?Math.round((expiresT-asOfT)/86400000):null;
        var status;
        if(!expires) status='no-expiry';
        else if(expiresT==null||asOfT==null) status='unknown';
        else if(daysLeft<0) status='expired';
        else if(daysLeft<=renewDays) status='due-soon';
        else status='current';
        return { name:clip(p[0]||line,240), holder:clip(p[1]||'',120),
          kind:KINDS.indexOf(kind)>=0?kind:'', kindRaw:kind,
          issued:issued, expires:expires, issuedT:issuedT, expiresT:expiresT,
          required:required, reqRaw:reqRaw, evidence:clip(p[6]||'',240),
          provider:clip(p[7]||'',160), daysLeft:daysLeft, status:status };
      });
    if(!person) flags.push('person/team not named — write whose training this tracks');
    if(!asOf) flags.push('no as-of date written — expiry cannot be judged without it (YYYY-MM-DD)');
    else if(asOfT==null) flags.push('as-of date is not a valid YYYY-MM-DD date: "'+asOf+'"');
    if(!records.length) flags.push('no records listed — one per line: skill/certification | holder | training/certification/license/competency | issued YYYY-MM-DD | expires YYYY-MM-DD | required yes/no | evidence (certificate no./file) | provider');
    records.forEach(function(r){
      var key=(r.name+'|'+r.holder).toLowerCase();
      if(seen[key]) flags.push('duplicate record for the same skill and holder: "'+r.name+'" / "'+r.holder+'"');
      seen[key]=true;
      if(!r.holder) flags.push('record has no holder named: "'+r.name+'"');
      if(!r.kind) flags.push('kind must be training, certification, license, or competency for: "'+r.name+'"');
      if(r.issued&&r.issuedT==null) flags.push('issued date is not valid YYYY-MM-DD for: "'+r.name+'"');
      if(r.expires&&r.expiresT==null) flags.push('expiry date is not valid YYYY-MM-DD for: "'+r.name+'"');
      if(r.issuedT!=null&&r.expiresT!=null&&r.expiresT<r.issuedT)
        flags.push('expiry is before issued date for: "'+r.name+'" — check the dates');
      if(r.reqRaw&&['yes','no','required','optional','true','false'].indexOf(r.reqRaw)<0)
        flags.push('required must be yes or no for: "'+r.name+'"');
      if(r.status==='expired')
        flags.push((r.required?'REQUIRED record EXPIRED ':'expired ')+Math.abs(r.daysLeft)+' day(s) ago: "'+r.name+'"'+(r.holder?' ('+r.holder+')':'')+' — renew before relying on it');
      if(r.status==='due-soon')
        flags.push('expires in '+r.daysLeft+' day(s), inside your '+renewDays+'-day window: "'+r.name+'" — book the renewal');
      if(r.required&&!r.expires)
        flags.push('required record has no expiry date written: "'+r.name+'" — if it truly never expires, keep the evidence; otherwise add the date');
      if(r.required&&!r.evidence)
        flags.push('required record has no evidence written (certificate number / file): "'+r.name+'"');
      if(r.issuedT!=null&&asOfT!=null&&r.issuedT>asOfT)
        flags.push('issued date is after the as-of date for: "'+r.name+'" — not yet in effect on that date');
    });
    function count(st){ return records.filter(function(r){return r.status===st;}).length; }
    var expired=count('expired'), dueSoon=count('due-soon'), current=count('current');
    var noExpiry=count('no-expiry'), unknown=count('unknown');
    var requiredRecs=records.filter(function(r){return r.required;});
    var requiredExpired=requiredRecs.filter(function(r){return r.status==='expired';}).length;
    var requiredOk=requiredRecs.length>0&&requiredRecs.every(function(r){
      return r.status==='current'||r.status==='due-soon'||r.status==='no-expiry'; });
    var evidenceOk=requiredRecs.every(function(r){return !!r.evidence;});
    var gate=[!!person,asOfT!=null,records.length>0,requiredRecs.length>0,requiredOk,evidenceOk&&requiredRecs.length>0,unknown===0&&records.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=!!person&&asOfT!=null&&records.length>0&&requiredOk&&evidenceOk&&unknown===0;
    var rank={expired:0,'due-soon':1,unknown:2,current:3,'no-expiry':4};
    var sorted=records.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((a.daysLeft==null?1e9:a.daysLeft)-(b.daysLeft==null?1e9:b.daysLeft)); });
    var L=[job.title+' — TRAINING, COMPETENCY & CERTIFICATION TRACKER (your entries, built on this device)',
      'Free to use. No fake employees. This tracks YOUR records;',
      'it is NOT a credential, license, or compliance determination.',
      'Verify status with the issuing authority, and never work',
      'beyond what your actual credentials allow.','',
      'PERSON / TEAM: '+(person||'not named yet')+'  ·  AS OF: '+(asOf||'not written yet')+
        '  ·  renew-within window: '+renewDays+' day(s)',
      'READY: '+(ready?'yes — every required record is current (or due-soon) with evidence written':
        'NOT READY — clear the expired/unknown/evidence flags below')+
        '  ·  tracker completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  records '+records.length+' · expired '+expired+' ('+requiredExpired+' required)'+
        ' · due soon '+dueSoon+' · current '+current+' · no expiry written '+noExpiry+' · unknown '+unknown,
      '','RECORDS, EXPIRED FIRST THEN DUE SOON'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+(r.required?' · REQUIRED':'')+'] '+r.name+
        (r.holder?' — '+r.holder:'')+(r.kind?' · '+r.kind:'')+
        (r.issued?' · issued '+r.issued:'')+
        (r.expires?' · expires '+r.expires+(r.daysLeft!=null?' ('+(r.daysLeft<0?Math.abs(r.daysLeft)+' day(s) ago':r.daysLeft+' day(s) left')+')':''):' · no expiry written')+
        (r.evidence?' · evidence: '+r.evidence:'')+
        (r.provider?' · provider: '+r.provider:''));
    });
    else L.push('  (add one record per line: skill/certification | holder | kind | issued | expires | required yes/no | evidence | provider)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: job safety analysis, quality inspection,',
      'permit planner, saved cases. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['skill_or_certification,holder,kind,issued,expires,required,status,days_left,evidence,provider']
      .concat(records.map(function(r){
        return [r.name,r.holder,r.kind,r.issued,r.expires,r.required?'yes':'no',
          r.status,r.daysLeft==null?'':r.daysLeft,r.evidence,r.provider]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { person:person, records:records, expired:expired, dueSoon:dueSoon,
      current:current, noExpiry:noExpiry, unknown:unknown,
      requiredExpired:requiredExpired, score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }

  /* Hourly 2026-12-29 07:12: incident & near-miss report packet.
     Risk assessed hazards before work and training tracked who
     is current, but nothing recorded what actually happened when
     something went wrong or nearly did: facts, people, witnesses,
     immediate action, evidence list, contributing factors, who it
     was reported to, and corrective actions (action | owner |
     due | open/in-progress/done | verified by) judged against an
     as-of date, overdue first. Your entries only, on this device:
     NOT an official incident report and not medical or legal
     advice; nothing is filed or sent. Emergency help first if
     anyone is hurt or danger is ongoing; verify reporting duties
     and deadlines with your employer, insurer, and the authority
     having jurisdiction, officially. Facts, not blame/diagnosis. */
  function planIncidentReport(job, input){
    input=input||{};
    var title=clip(input.title,200);
    var kindRaw=String(input.kind||'').trim().toLowerCase().replace(/[\s_]+/g,'-');
    var KINDS=['near-miss','injury','illness','property-damage','environmental','security','other'];
    var kind=KINDS.indexOf(kindRaw)>=0?kindRaw:'';
    var date=clip(input.date,40), time=clip(input.time,20);
    var asOf=clip(input.asOf,40)||date;
    var location=clip(input.location,200);
    var reportedBy=clip(input.reportedBy,120);
    var description=clip(input.description,1200);
    var people=clip(input.people,400);
    var witnesses=clip(input.witnesses,400);
    var immediate=clip(input.immediateAction,800);
    var harm=clip(input.harmOrDamage,600);
    var evidence=clip(input.evidence,600);
    var factors=clip(input.contributingFactors,800);
    var reportedTo=clip(input.reportedTo,300);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    var dateT=parseDate(date), asOfT=parseDate(asOf);
    var flags=[];
    var seen={};
    var STATUSES=['open','in-progress','done'];
    var actions=String(input.correctiveActions==null?'':input.correctiveActions).split('\n')
      .map(function(x){return x.trim();}).filter(function(x){return !!x;})
      .map(function(line){
        var p=line.split('|').map(function(x){return x.trim();});
        var due=clip(p[2]||'',40), dueT=parseDate(due);
        var statusRaw=String(p[3]||'').toLowerCase().replace(/[\s_]+/g,'-');
        var status=STATUSES.indexOf(statusRaw)>=0?statusRaw:'';
        var overdue=!!(status&&status!=='done'&&dueT!=null&&asOfT!=null&&dueT<asOfT);
        var daysOver=overdue?Math.round((asOfT-dueT)/86400000):0;
        return { name:clip(p[0]||line,300), owner:clip(p[1]||'',120),
          due:due, dueT:dueT, status:status, statusRaw:statusRaw,
          verifiedBy:clip(p[4]||'',120), overdue:overdue, daysOver:daysOver };
      });
    if(!title) flags.push('incident not titled — write a short factual title');
    if(!kind) flags.push('kind must be near-miss, injury, illness, property-damage, environmental, security, or other');
    if(!date) flags.push('no incident date written (YYYY-MM-DD)');
    else if(dateT==null) flags.push('incident date is not a valid YYYY-MM-DD date: "'+date+'"');
    if(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
      flags.push('time should be 24-hour HH:MM, got: "'+time+'"');
    if(asOf&&asOfT==null) flags.push('as-of date is not a valid YYYY-MM-DD date: "'+asOf+'"');
    if(dateT!=null&&asOfT!=null&&dateT>asOfT)
      flags.push('incident date is after the as-of date — check the dates');
    if(!location) flags.push('location not written — where exactly did it happen');
    if(!reportedBy) flags.push('reported by not named — who is writing this packet');
    if(!description) flags.push('what happened not written — facts in order, no blame and no diagnosis');
    if(!people) flags.push('people involved not written — write "none" if nobody was involved');
    if(!witnesses) flags.push('witnesses not written — write "none" if nobody saw it');
    if(!immediate) flags.push('immediate action not written — what was done first to make it safe');
    if(!evidence) flags.push('evidence list empty — photos/video/files by name, or write "none taken"');
    if(!factors) flags.push('contributing factors not written — conditions, equipment, procedure, training gaps you observed');
    if((kind==='injury'||kind==='illness'||kind==='environmental'||kind==='security')&&!reportedTo)
      flags.push('reported-to is blank for a '+kind+' incident — check your reporting duty and deadline with your employer/insurer/authority officially, now');
    if(!actions.length) flags.push('no corrective actions listed — one per line: action | owner | due YYYY-MM-DD | open/in-progress/done | verified by');
    actions.forEach(function(a){
      var key=a.name.toLowerCase();
      if(seen[key]) flags.push('duplicate corrective action: "'+a.name+'"');
      seen[key]=true;
      if(!a.owner) flags.push('corrective action has no owner: "'+a.name+'"');
      if(!a.due) flags.push('corrective action has no due date: "'+a.name+'"');
      else if(a.dueT==null) flags.push('due date is not valid YYYY-MM-DD for: "'+a.name+'"');
      if(!a.status) flags.push('status must be open, in-progress, or done for: "'+a.name+'"');
      if(a.dueT!=null&&dateT!=null&&a.dueT<dateT)
        flags.push('due date is before the incident date for: "'+a.name+'" — check the dates');
      if(a.overdue) flags.push('OVERDUE '+a.daysOver+' day(s): "'+a.name+'"'+(a.owner?' ('+a.owner+')':'')+' was due '+a.due);
      if(a.status==='done'&&!a.verifiedBy)
        flags.push('marked done but nobody verified it: "'+a.name+'" — write who checked');
    });
    function count(st){ return actions.filter(function(a){return a.status===st;}).length; }
    var open=count('open'), inProgress=count('in-progress'), doneCount=count('done');
    var overdue=actions.filter(function(a){return a.overdue;}).length;
    var actionsOk=actions.length>0&&actions.every(function(a){
      return !!a.owner&&a.dueT!=null&&!!a.status; });
    var gate=[!!title,!!kind,dateT!=null,!!location,!!description,!!immediate,
      !!people&&!!witnesses,actionsOk];
    var doneGate=gate.filter(Boolean).length;
    var score=Math.round(doneGate/gate.length*100);
    var ready=gate.every(Boolean);
    var closed=actions.length>0&&doneCount===actions.length;
    var sorted=actions.slice().sort(function(a,b){
      function rank(x){ return x.overdue?0:(x.status==='done'?3:(x.status?1:2)); }
      return (rank(a)-rank(b))||
        ((a.dueT==null?1e15:a.dueT)-(b.dueT==null?1e15:b.dueT)); });
    var L=[job.title+' — INCIDENT & NEAR-MISS REPORT PACKET (your entries, built on this device)',
      'Free to use. No fake employees. If anyone is hurt or danger',
      'is ongoing, get emergency/medical help first — this packet',
      'is NOT an official incident report and not medical or legal',
      'advice, and nothing is filed or sent for you. Verify reporting',
      'duties and deadlines with your employer, insurer, and the',
      'authority having jurisdiction, officially. Facts, not blame.','',
      'INCIDENT: '+(title||'not titled yet')+(kind?'  ·  kind: '+kind:''),
      'WHEN: '+(date||'not written yet')+(time?' '+time:'')+
        '  ·  WHERE: '+(location||'not written yet')+
        '  ·  reported by: '+(reportedBy||'not named yet')+
        '  ·  as of: '+(asOf||'not written yet'),
      'REPORT PACKET: '+(ready?'ready — facts, people, immediate action and owned corrective actions written':
        'NOT READY — clear the flags below')+
        '  ·  packet completeness '+score+'% ('+doneGate+'/'+gate.length+')'+
        '  ·  corrective actions '+actions.length+' · open '+open+
        ' · in progress '+inProgress+' · done '+doneCount+
        ' · overdue '+overdue+(closed?'  ·  all corrective actions done':''),
      '','WHAT HAPPENED (your facts, in order)',
      '  '+(description||'not written yet'),
      '','PEOPLE INVOLVED: '+(people||'not written yet'),
      'WITNESSES: '+(witnesses||'not written yet'),
      'IMMEDIATE ACTION TAKEN: '+(immediate||'not written yet'),
      'HARM OR DAMAGE (observed, no diagnosis): '+(harm||'not written yet'),
      'EVIDENCE (photos/video/files by name; files stay on your device): '+(evidence||'not written yet'),
      'CONTRIBUTING FACTORS YOU OBSERVED: '+(factors||'not written yet'),
      'REPORTED TO: '+(reportedTo||'not written yet'),
      '','CORRECTIVE ACTIONS, OVERDUE FIRST THEN BY DUE DATE'];
    if(sorted.length) sorted.forEach(function(a){
      L.push('  ['+(a.overdue?'OVERDUE '+a.daysOver+'d':(a.status||'status?').toUpperCase())+'] '+a.name+
        ' — owner: '+(a.owner||'no owner')+' · due '+(a.due||'no date')+
        (a.status==='done'?' · verified by: '+(a.verifiedBy||'nobody written'):''));
    });
    else L.push('  (add one corrective action per line: action | owner | due YYYY-MM-DD | open/in-progress/done | verified by)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: job safety analysis, training tracker,',
      'problem-resolution packet, saved cases. By Anonymous of Peace.');
    function csvCell(x){ x=String(x==null?'':x); return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x; }
    var csv=['corrective_action,owner,due,status,overdue_days,verified_by']
      .concat(actions.map(function(a){
        return [a.name,a.owner,a.due,a.status,a.overdue?a.daysOver:'',a.verifiedBy]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { title:title, kind:kind, actions:actions, open:open,
      inProgress:inProgress, done:doneCount, overdue:overdue,
      closed:closed, score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 09:12: inventory, stock & reorder planner.
     Parts planned one job's buy list, but nothing tracked what is
     on hand day to day: each item name | on hand | reorder at |
     target stock | use per day | unit cost | expiry | critical.
     Out/low items get an order quantity up to target, days of
     stock left from your use rate, stock value and reorder cost
     from your prices, expiry judged against an as-of date, and a
     stocked gate that stays closed while a critical item is out
     or low, anything is expired, or counts are unknown. Your
     counts and prices only, on this device: nothing is ordered,
     count physically before relying on it, and follow official
     storage/expiry rules for regulated or perishable stock. */
  function planInventory(job, input){
    input=input||{};
    var place=clip(input.place,160);
    var asOf=clip(input.asOf,40);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    var asOfT=parseDate(asOf);
    var flags=[]; var seen={};
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        var onHand=num(p[1]), reorderAt=num(p[2]), target=num(p[3]);
        var usePerDay=num(p[4]), unitCost=num(p[5]);
        var expiry=clip(p[6]||'',40), expiryT=parseDate(expiry);
        var critRaw=String(p[7]||'').toLowerCase();
        var critical=(critRaw==='yes'||critRaw==='critical'||critRaw==='true');
        var status;
        if(onHand==null||reorderAt==null) status='unknown';
        else if(onHand<=0) status='out';
        else if(onHand<=reorderAt) status='low';
        else status='ok';
        var daysLeft=(onHand!=null&&usePerDay!=null&&usePerDay>0&&onHand>0)
          ? Math.floor(onHand/usePerDay) : (status==='out'?0:null);
        var orderQty=0;
        if((status==='out'||status==='low')&&target!=null&&onHand!=null&&target>onHand)
          orderQty=Math.ceil(target-onHand);
        var expiryDays=(asOfT!=null&&expiryT!=null)?Math.round((expiryT-asOfT)/86400000):null;
        return { name:clip(p[0]||line,240), onHand:onHand, reorderAt:reorderAt,
          target:target, usePerDay:usePerDay, unitCost:unitCost,
          expiry:expiry, expiryT:expiryT, expiryDays:expiryDays,
          critical:critical, critRaw:critRaw, status:status,
          daysLeft:daysLeft, orderQty:orderQty };
      });
    if(!place) flags.push('stock place not named — write where this stock is kept (truck, shop, storeroom)');
    if(!asOf) flags.push('no as-of date written — expiry cannot be judged without it (YYYY-MM-DD)');
    else if(asOfT==null) flags.push('as-of date is not a valid YYYY-MM-DD date: "'+asOf+'"');
    if(!items.length) flags.push('no items listed — one per line: item | on hand | reorder at | target stock | use per day | unit cost | expiry YYYY-MM-DD | critical yes/no');
    items.forEach(function(r){
      var key=r.name.toLowerCase();
      if(seen[key]) flags.push('duplicate item: "'+r.name+'" — combine the counts into one line');
      seen[key]=true;
      if(r.onHand==null) flags.push('on-hand count missing or not a number for: "'+r.name+'"');
      else if(r.onHand<0) flags.push('on-hand count is negative for: "'+r.name+'" — recount');
      if(r.reorderAt==null) flags.push('reorder-at level missing or not a number for: "'+r.name+'"');
      else if(r.reorderAt<0) flags.push('reorder-at level is negative for: "'+r.name+'"');
      if(r.target!=null&&r.reorderAt!=null&&r.target<r.reorderAt)
        flags.push('target stock is below reorder-at for: "'+r.name+'" — an order would not clear the reorder point');
      if((r.status==='out'||r.status==='low')&&r.target==null)
        flags.push('no target stock written for low/out item: "'+r.name+'" — order quantity cannot be worked out');
      if(r.usePerDay!=null&&r.usePerDay<0) flags.push('use per day is negative for: "'+r.name+'"');
      if(r.unitCost!=null&&r.unitCost<0) flags.push('unit cost is negative for: "'+r.name+'"');
      if(r.expiry&&r.expiryT==null) flags.push('expiry date is not valid YYYY-MM-DD for: "'+r.name+'"');
      if(r.expiryDays!=null&&r.expiryDays<0)
        flags.push('EXPIRED '+Math.abs(r.expiryDays)+' day(s) ago: "'+r.name+'" — do not use or sell it; follow official disposal rules');
      else if(r.expiryDays!=null&&r.expiryDays<=30&&r.onHand>0)
        flags.push('expires in '+r.expiryDays+' day(s): "'+r.name+'" — use oldest stock first');
      if(r.critRaw&&['yes','no','critical','optional','true','false'].indexOf(r.critRaw)<0)
        flags.push('critical must be yes or no for: "'+r.name+'"');
      if(r.status==='out')
        flags.push((r.critical?'CRITICAL item OUT of stock: ':'out of stock: ')+'"'+r.name+'"'+(r.orderQty?' — order '+r.orderQty+' to reach target':''));
      else if(r.status==='low')
        flags.push((r.critical?'CRITICAL item LOW: ':'low stock: ')+'"'+r.name+'" ('+r.onHand+' on hand, reorder at '+r.reorderAt+')'+(r.orderQty?' — order '+r.orderQty+' to reach target':''));
    });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var out=count('out'), low=count('low'), okCount=count('ok'), unknown=count('unknown');
    var expired=items.filter(function(r){return r.expiryDays!=null&&r.expiryDays<0;}).length;
    var criticalBad=items.filter(function(r){return r.critical&&(r.status==='out'||r.status==='low');}).length;
    var stockValue=items.reduce(function(s,r){
      return s+((r.onHand!=null&&r.onHand>0&&r.unitCost!=null&&r.unitCost>0)?r.onHand*r.unitCost:0); },0);
    var reorderCost=items.reduce(function(s,r){
      return s+((r.orderQty>0&&r.unitCost!=null&&r.unitCost>0)?r.orderQty*r.unitCost:0); },0);
    var orderUnits=items.reduce(function(s,r){return s+r.orderQty;},0);
    var gate=[!!place,asOfT!=null,items.length>0,unknown===0&&items.length>0,
      criticalBad===0&&items.length>0,expired===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var stocked=!!place&&asOfT!=null&&items.length>0&&unknown===0&&criticalBad===0&&expired===0;
    var rank={out:0,low:1,unknown:2,ok:3};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((b.critical?1:0)-(a.critical?1:0))||
        ((a.daysLeft==null?1e9:a.daysLeft)-(b.daysLeft==null?1e9:b.daysLeft)); });
    var L=[job.title+' — INVENTORY, STOCK & REORDER PLAN (your counts, built on this device)',
      'Free to use. No fake employees. Your counts and prices only;',
      'nothing is ordered for you. Count physically before relying',
      'on this, and follow official storage/expiry rules for',
      'regulated or perishable stock.','',
      'STOCK PLACE: '+(place||'not named yet')+'  ·  AS OF: '+(asOf||'not written yet'),
      'STOCKED: '+(stocked?'yes — no critical item out or low, nothing expired, every count known':
        'NOT STOCKED — clear the out/low/expired/unknown flags below')+
        '  ·  inventory completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  items '+items.length+' · out '+out+' · low '+low+' · ok '+okCount+
        ' · unknown '+unknown+' · expired '+expired,
      'Stock value on hand '+money(stockValue)+'  ·  reorder '+orderUnits+
        ' unit(s) costing '+money(reorderCost)+' at your unit costs',
      '','ITEMS, OUT FIRST THEN LOW'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+(r.critical?' · CRITICAL':'')+'] '+r.name+
        ' — on hand '+(r.onHand==null?'?':r.onHand)+
        ' · reorder at '+(r.reorderAt==null?'?':r.reorderAt)+
        (r.target!=null?' · target '+r.target:'')+
        (r.daysLeft!=null?' · about '+r.daysLeft+' day(s) of stock left':'')+
        (r.orderQty?' · ORDER '+r.orderQty:'')+
        (r.expiry?' · expires '+r.expiry+(r.expiryDays!=null?' ('+(r.expiryDays<0?Math.abs(r.expiryDays)+' day(s) ago':r.expiryDays+' day(s) left')+')':''):''));
    });
    else L.push('  (add one item per line: item | on hand | reorder at | target stock | use per day | unit cost | expiry | critical yes/no)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: parts & materials planner, estimate &',
      'invoice builder, saved cases. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['item,on_hand,reorder_at,target_stock,use_per_day,unit_cost,expiry,critical,status,days_of_stock_left,order_qty']
      .concat(items.map(function(r){
        return [r.name,r.onHand==null?'':r.onHand,r.reorderAt==null?'':r.reorderAt,
          r.target==null?'':r.target,r.usePerDay==null?'':r.usePerDay,
          r.unitCost==null?'':r.unitCost,r.expiry,r.critical?'yes':'no',
          r.status,r.daysLeft==null?'':r.daysLeft,r.orderQty]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { place:place, items:items, out:out, low:low, ok:okCount,
      unknown:unknown, expired:expired, criticalBad:criticalBad,
      stockValue:Math.round(stockValue*100)/100,
      reorderCost:Math.round(reorderCost*100)/100, orderUnits:orderUnits,
      score:score, stocked:stocked, flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 10:12: crew roster & shift coverage planner.
     Training said who is qualified and the schedule planner dated
     the job, but nothing assigned people to shifts: each line
     person | date | shift | start HH:MM | end HH:MM | role, with
     a required headcount per date+shift slot, an optional max
     hours per person for the period and an optional minimum rest
     between shifts, both set by you. Overnight shifts (end before
     start) roll to the next day. Open slots, understaffed slots,
     double-booked overlaps, short rest and over-max hours keep
     the roster-ready gate closed. Your entries only, on this
     device: not payroll, not labor-law advice, nobody is booked
     or notified — confirm with the people named and check
     official rules and any contract that applies. */
  function planRoster(job, input){
    input=input||{};
    var place=clip(input.place,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function parseTime(v){
      var m=/^(\d{1,2}):(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var h=+m[1], mi=+m[2];
      if(h>23||mi>59) return null;
      return h*60+mi;
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    var required=num(input.required);
    var maxHours=num(input.maxHours);
    var minRest=num(input.minRest);
    var flags=[];
    var shifts=String(input.shifts==null?'':input.shifts).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        var person=clip(p[0]||'',120);
        var open=(!person||/^(open|unassigned|tbd|vacant)$/i.test(person));
        var date=clip(p[1]||'',40), dateT=parseDate(date);
        var shift=clip(p[2]||'',80);
        var start=clip(p[3]||'',20), end=clip(p[4]||'',20);
        var startMin=parseTime(start), endMin=parseTime(end);
        var durMin=null, overnight=false;
        if(startMin!=null&&endMin!=null&&endMin!==startMin){
          durMin=endMin-startMin;
          if(durMin<0){ durMin+=1440; overnight=true; }
        }
        var startAbs=(dateT!=null&&startMin!=null)?dateT+startMin*60000:null;
        var endAbs=(startAbs!=null&&durMin!=null)?startAbs+durMin*60000:null;
        return { person:open?'OPEN':person, open:open, date:date, dateT:dateT,
          shift:shift, start:start, end:end, startMin:startMin, endMin:endMin,
          durMin:durMin, hours:durMin==null?null:Math.round(durMin/60*100)/100,
          overnight:overnight, startAbs:startAbs, endAbs:endAbs,
          role:clip(p[5]||'',120) };
      });
    if(!place) flags.push('team or place not named — write whose roster this is (crew, shop, clinic, site)');
    if(required==null) flags.push('required headcount per shift slot not written — coverage cannot be judged without it');
    else if(required<1||Math.floor(required)!==required) flags.push('required headcount must be a whole number of 1 or more');
    if(maxHours!=null&&maxHours<=0) flags.push('max hours per person must be more than zero, or leave it blank');
    if(minRest!=null&&minRest<0) flags.push('minimum rest hours cannot be negative, or leave it blank');
    if(!shifts.length) flags.push('no shifts listed — one per line: person | date YYYY-MM-DD | shift | start HH:MM | end HH:MM | role (write OPEN for an unfilled slot)');
    var slots={}, slotOrder=[], people={}, seenAssign={};
    var valid=true;
    shifts.forEach(function(r){
      var label='"'+r.person+'" '+(r.date||'?')+' '+(r.shift||'?');
      if(r.open) flags.push('OPEN slot not filled: '+(r.date||'?')+' '+(r.shift||'?')+' '+(r.start||'?')+'-'+(r.end||'?'));
      if(r.dateT==null){ valid=false; flags.push('date is not valid YYYY-MM-DD for: '+label); }
      if(!r.shift){ valid=false; flags.push('shift name missing for: '+label); }
      if(r.startMin==null){ valid=false; flags.push('start time is not valid HH:MM (00:00-23:59) for: '+label); }
      if(r.endMin==null){ valid=false; flags.push('end time is not valid HH:MM (00:00-23:59) for: '+label); }
      if(r.startMin!=null&&r.endMin!=null&&r.durMin==null){ valid=false;
        flags.push('start and end are the same time for: '+label+' — a zero-length or 24-hour shift cannot be told apart; split it or fix the times'); }
      if(r.hours!=null&&r.hours>16) flags.push('very long shift ('+r.hours+' h) for: '+label+' — check it is right and safe');
      if(!r.role) flags.push('role not written for: '+label);
      var key=(r.date+'|'+r.shift).toLowerCase();
      if(!slots[key]){ slots[key]={date:r.date,shift:r.shift,assigned:0,open:0}; slotOrder.push(key); }
      if(r.open) slots[key].open++; else slots[key].assigned++;
      if(!r.open){
        var pk=r.person.toLowerCase();
        if(!people[pk]) people[pk]={name:r.person,hours:0,count:0,list:[]};
        people[pk].count++; people[pk].list.push(r);
        if(r.hours!=null) people[pk].hours+=r.hours;
        var ak=pk+'|'+key;
        if(seenAssign[ak]) flags.push('same person assigned twice to the same slot: '+label);
        seenAssign[ak]=true;
      }
    });
    var understaffed=[];
    slotOrder.forEach(function(k){
      var s=slots[k];
      if(required!=null&&required>=1&&s.assigned<required){
        understaffed.push(s);
        flags.push('UNDERSTAFFED '+s.date+' '+s.shift+': '+s.assigned+' assigned, '+required+' required — '+(required-s.assigned)+' more needed');
      }
    });
    var overlaps=0, shortRest=0, overMax=[];
    Object.keys(people).forEach(function(pk){
      var person=people[pk];
      person.hours=Math.round(person.hours*100)/100;
      var list=person.list.filter(function(r){return r.startAbs!=null&&r.endAbs!=null;})
        .sort(function(a,b){return a.startAbs-b.startAbs;});
      for(var i=1;i<list.length;i++){
        var prev=list[i-1], cur=list[i];
        if(cur.startAbs<prev.endAbs){ overlaps++;
          flags.push('DOUBLE-BOOKED "'+person.name+'": '+cur.date+' '+cur.shift+' starts before the '+prev.date+' '+prev.shift+' shift ends'); }
        else if(minRest!=null&&minRest>0){
          var gap=Math.round((cur.startAbs-prev.endAbs)/360000)/10;
          if(gap<minRest){ shortRest++;
            flags.push('SHORT REST "'+person.name+'": only '+gap+' h between '+prev.date+' '+prev.shift+' and '+cur.date+' '+cur.shift+' (your minimum is '+minRest+' h)'); }
        }
      }
      if(maxHours!=null&&maxHours>0&&person.hours>maxHours){ overMax.push(person);
        flags.push('OVER YOUR MAX "'+person.name+'": '+person.hours+' h rostered, your max is '+maxHours+' h'); }
    });
    var openCount=shifts.filter(function(r){return r.open;}).length;
    var peopleList=Object.keys(people).map(function(k){return people[k];})
      .sort(function(a,b){return b.hours-a.hours;});
    var totalHours=Math.round(peopleList.reduce(function(s,p){return s+p.hours;},0)*100)/100;
    var coverageOk=required!=null&&required>=1&&slotOrder.length>0&&understaffed.length===0;
    var gate=[!!place,shifts.length>0,valid&&shifts.length>0,coverageOk,
      openCount===0&&shifts.length>0,
      overlaps===0&&shortRest===0&&overMax.length===0&&shifts.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var sorted=shifts.slice().sort(function(a,b){
      return ((a.startAbs==null?Infinity:a.startAbs)-(b.startAbs==null?Infinity:b.startAbs))||
        a.shift.localeCompare(b.shift)||a.person.localeCompare(b.person); });
    var L=[job.title+' — CREW ROSTER & SHIFT COVERAGE PLAN (your entries, built on this device)',
      'Free to use. No fake employees — every name here is one you',
      'typed. Your entries only; nobody is booked or notified and',
      'this is not payroll or labor-law advice. Confirm with the',
      'people named and check official rules and any contract.','',
      'TEAM / PLACE: '+(place||'not named yet')+
        '  ·  REQUIRED PER SLOT: '+(required==null?'not written yet':required)+
        (maxHours!=null?'  ·  YOUR MAX HOURS/PERSON: '+maxHours:'')+
        (minRest!=null?'  ·  YOUR MIN REST: '+minRest+' h':''),
      'ROSTER READY: '+(ready?'yes — every slot covered, nobody double-booked, rest and hours inside your limits':
        'NOT READY — clear the open/understaffed/overlap/rest/hours flags below')+
        '  ·  roster completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  shifts '+shifts.length+' · slots '+slotOrder.length+
        ' · people '+peopleList.length+' · open '+openCount+
        ' · understaffed slots '+understaffed.length+' · total rostered '+totalHours+' h',
      '','SHIFTS, EARLIEST FIRST'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  '+(r.date||'?')+' '+(r.shift||'?')+' '+(r.start||'?')+'-'+(r.end||'?')+
        (r.overnight?' (overnight)':'')+' — '+r.person+
        (r.role?' · '+r.role:'')+(r.hours!=null?' · '+r.hours+' h':''));
    });
    else L.push('  (add one shift per line: person | date | shift | start | end | role)');
    if(peopleList.length){ L.push('','HOURS PER PERSON');
      peopleList.forEach(function(p){ L.push('  '+p.name+': '+p.hours+' h across '+p.count+' shift(s)'); }); }
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: training & certification tracker,',
      'schedule planner, saved cases. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['person,date,shift,start,end,hours,role,status']
      .concat(sorted.map(function(r){
        return [r.person,r.date,r.shift,r.start,r.end,
          r.hours==null?'':r.hours,r.role,r.open?'open':'assigned']
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { place:place, shifts:shifts, slots:slotOrder.length,
      people:peopleList.length, open:openCount,
      understaffed:understaffed.length, overlaps:overlaps,
      shortRest:shortRest, overMax:overMax.length,
      totalHours:totalHours, score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 11:12: maintenance & inspection due planner.
     Inventory said what is on the shelf and training said whose
     certificate expires, but nothing said when each vehicle,
     machine, tool or system is next due for service: each line
     asset | task | last done YYYY-MM-DD | every days | last
     meter | every meter units | current meter | critical
     yes/no | estimated cost, judged against your as-of date and
     due-within window (blank window = 30 days). Due by date or
     by meter (miles, hours, cycles — your units), whichever
     comes first. Overdue and unknown items keep the
     maintenance-current gate closed. Your entries only, on this
     device: intervals are the ones you typed from your manual
     or records, not a manufacturer, warranty, inspection or
     compliance determination — follow the official manual and
     rules for the asset, and take unsafe equipment out of use. */
  function planMaintenance(job, input){
    input=input||{};
    var place=clip(input.place,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function fmtDate(t){ return t==null?'':new Date(t).toISOString().slice(0,10); }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var windowDays=num(input.dueWithin);
    if(windowDays==null) windowDays=30;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        var lastDone=clip(p[2]||'',40);
        var critRaw=String(p[7]||'').trim().toLowerCase();
        return { asset:clip(p[0]||'',120), task:clip(p[1]||'',160),
          lastDone:lastDone, lastT:parseDate(lastDone),
          everyDays:num(p[3]), lastMeter:num(p[4]), everyMeter:num(p[5]),
          currentMeter:num(p[6]),
          critical:/^(yes|y|true|critical)$/.test(critRaw),
          critKnown:/^(yes|y|true|critical|no|n|false)$/.test(critRaw),
          cost:num(p[8]), costRaw:clip(p[8]||'',40) };
      });
    if(!place) flags.push('place or fleet not named — write whose assets these are (shop, home, clinic, site, vehicles)');
    if(asOfT==null) flags.push('as-of date is not valid YYYY-MM-DD — due dates cannot be judged without it');
    if(windowDays<0) flags.push('due-within window cannot be negative');
    if(!items.length) flags.push('no maintenance items listed — one per line: asset | task | last done YYYY-MM-DD | every days | last meter | every meter units | current meter | critical yes/no | estimated cost (leave meter fields blank for date-only items)');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.asset||'?')+'" '+(r.task||'?');
      if(!r.asset){ valid=false; flags.push('asset name missing on a line'); }
      if(!r.task){ valid=false; flags.push('maintenance task missing for: '+label); }
      var key=(r.asset+'|'+r.task).toLowerCase();
      if(seen[key]) flags.push('duplicate asset + task listed twice: '+label);
      seen[key]=true;
      var hasDateBasis=r.lastT!=null&&r.everyDays!=null&&r.everyDays>0;
      var hasMeterBasis=r.lastMeter!=null&&r.everyMeter!=null&&r.everyMeter>0&&r.currentMeter!=null;
      if(r.lastDone&&r.lastT==null){ valid=false; flags.push('last done is not valid YYYY-MM-DD for: '+label); }
      if(r.everyDays!=null&&r.everyDays<=0){ valid=false; flags.push('every-days interval must be more than zero for: '+label); }
      if(r.everyMeter!=null&&r.everyMeter<=0){ valid=false; flags.push('every-meter interval must be more than zero for: '+label); }
      if(r.lastT!=null&&asOfT!=null&&r.lastT>asOfT) flags.push('last done is in the future for: '+label+' — check the date');
      if(r.lastMeter!=null&&r.currentMeter!=null&&r.currentMeter<r.lastMeter)
        flags.push('current meter is below last meter for: '+label+' — check the readings');
      if(!r.critKnown) flags.push('critical yes/no not written for: '+label);
      if(r.costRaw&&r.cost==null){ valid=false; flags.push('estimated cost is not a number for: '+label); }
      if(r.cost!=null&&r.cost<0){ valid=false; flags.push('estimated cost cannot be negative for: '+label); }
      r.dueDateT=hasDateBasis?r.lastT+r.everyDays*86400000:null;
      r.dueMeter=(r.lastMeter!=null&&r.everyMeter!=null&&r.everyMeter>0)?r.lastMeter+r.everyMeter:null;
      r.daysLeft=(r.dueDateT!=null&&asOfT!=null)?Math.round((r.dueDateT-asOfT)/86400000):null;
      r.meterLeft=(r.dueMeter!=null&&r.currentMeter!=null)?Math.round((r.dueMeter-r.currentMeter)*100)/100:null;
      var dateOver=r.daysLeft!=null&&r.daysLeft<0;
      var meterOver=r.meterLeft!=null&&r.meterLeft<=0;
      var dateSoon=r.daysLeft!=null&&r.daysLeft>=0&&r.daysLeft<=windowDays;
      var meterSoon=r.meterLeft!=null&&r.meterLeft>0&&r.everyMeter>0&&r.meterLeft<=r.everyMeter*0.1;
      if(dateOver||meterOver) r.status='overdue';
      else if(!hasDateBasis&&!hasMeterBasis) r.status='unknown';
      else if(asOfT==null&&hasDateBasis&&!hasMeterBasis) r.status='unknown';
      else if(dateSoon||meterSoon) r.status='due-soon';
      else r.status='ok';
      if(r.status==='overdue') flags.push('OVERDUE'+(r.critical?' (CRITICAL)':'')+': '+label+
        (dateOver?' — due '+fmtDate(r.dueDateT)+', '+(-r.daysLeft)+' day(s) ago':'')+
        (meterOver?' — meter due at '+r.dueMeter+', now '+r.currentMeter:''));
      if(r.status==='unknown') flags.push('UNKNOWN — no usable date or meter interval to judge: '+label);
      if(r.status==='due-soon') flags.push('DUE SOON'+(r.critical?' (CRITICAL)':'')+': '+label+
        (r.daysLeft!=null?' — due '+fmtDate(r.dueDateT)+' ('+r.daysLeft+' day(s))':'')+
        (r.meterLeft!=null?' — '+r.meterLeft+' meter unit(s) left':''));
    });
    var rank={overdue:0,unknown:1,'due-soon':2,ok:3};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((a.daysLeft==null?Infinity:a.daysLeft)-(b.daysLeft==null?Infinity:b.daysLeft))||
        a.asset.localeCompare(b.asset)||a.task.localeCompare(b.task); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var overdue=count('overdue'), unknown=count('unknown'),
        dueSoon=count('due-soon'), okCount=count('ok');
    var critOverdue=items.filter(function(r){return r.status==='overdue'&&r.critical;}).length;
    var upcomingCost=Math.round(items.filter(function(r){
      return r.status==='overdue'||r.status==='due-soon'; })
      .reduce(function(s,r){return s+(r.cost||0);},0)*100)/100;
    var totalCost=Math.round(items.reduce(function(s,r){return s+(r.cost||0);},0)*100)/100;
    var gate=[!!place,items.length>0,valid&&items.length>0&&asOfT!=null,
      overdue===0&&items.length>0,unknown===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — MAINTENANCE & INSPECTION DUE PLAN (your entries, built on this device)',
      'Free to use. Intervals are the ones you typed from your',
      'manual or records — not a manufacturer, warranty,',
      'inspection or compliance determination. Follow the official',
      'manual and rules for each asset; take unsafe equipment',
      'out of use. Nothing is booked, ordered or filed.','',
      'PLACE / FLEET: '+(place||'not named yet')+
        '  ·  AS OF: '+(asOfT==null?'not valid yet':asOf)+
        '  ·  DUE-WITHIN WINDOW: '+windowDays+' day(s)',
      'MAINTENANCE CURRENT: '+(ready?'yes — nothing overdue and nothing unknown':
        'NOT CURRENT — clear the overdue/unknown flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  items '+items.length+' · overdue '+overdue+
        (critOverdue?' ('+critOverdue+' critical)':'')+
        ' · due soon '+dueSoon+' · ok '+okCount+' · unknown '+unknown,
      'ESTIMATED COST AT YOUR PRICES: overdue + due soon '+money(upcomingCost)+
        ' · all listed items '+money(totalCost),
      '','ITEMS, OVERDUE FIRST'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+(r.critical?' · CRITICAL':'')+'] '+
        (r.asset||'?')+' — '+(r.task||'?')+
        (r.lastDone?' · last done '+r.lastDone:'')+
        (r.dueDateT!=null?' · due '+fmtDate(r.dueDateT)+
          (r.daysLeft!=null?' ('+(r.daysLeft<0?(-r.daysLeft)+' day(s) overdue':r.daysLeft+' day(s) left')+')':''):'')+
        (r.dueMeter!=null?' · meter due at '+r.dueMeter+
          (r.currentMeter!=null?', now '+r.currentMeter:''):'')+
        (r.cost!=null?' · est. '+money(r.cost):''));
    });
    else L.push('  (add one item per line: asset | task | last done | every days | last meter | every meter | current meter | critical | est. cost)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: inventory & reorder planner,',
      'training & certification tracker, saved cases.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['asset,task,last_done,every_days,due_date,days_left,last_meter,every_meter,due_meter,current_meter,meter_left,critical,estimated_cost,status']
      .concat(sorted.map(function(r){
        return [r.asset,r.task,r.lastDone,
          r.everyDays==null?'':r.everyDays,fmtDate(r.dueDateT),
          r.daysLeft==null?'':r.daysLeft,
          r.lastMeter==null?'':r.lastMeter,
          r.everyMeter==null?'':r.everyMeter,
          r.dueMeter==null?'':r.dueMeter,
          r.currentMeter==null?'':r.currentMeter,
          r.meterLeft==null?'':r.meterLeft,
          r.critical?'yes':'no',r.cost==null?'':r.cost,r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { place:place, items:items, overdue:overdue,
      critOverdue:critOverdue, dueSoon:dueSoon, ok:okCount,
      unknown:unknown, upcomingCost:upcomingCost, totalCost:totalCost,
      score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 12:12: supplier order & delivery tracker.
     Inventory said what is on the shelf and parts said what to
     buy, but nothing tracked what was ordered, when it is due,
     and whether it actually arrived: each line supplier | item
     | order ref | ordered YYYY-MM-DD | expected YYYY-MM-DD |
     qty ordered | qty received | unit cost | critical yes/no,
     judged against your as-of date and due-within window
     (blank window = 7 days). Late and unknown orders keep the
     orders-on-track gate closed; partial deliveries and
     over-receipts are flagged, and outstanding quantity and
     cost are computed at your prices. Your entries only, on
     this device: this does not place, confirm, chase or pay
     for any order, and it is not proof of delivery — check
     goods against the delivery note and your order terms. */
  function planSupplierOrders(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var windowDays=num(input.dueWithin);
    if(windowDays==null) windowDays=7;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        var critRaw=String(p[8]||'').trim().toLowerCase();
        return { supplier:clip(p[0]||'',120), item:clip(p[1]||'',160),
          ref:clip(p[2]||'',80),
          ordered:clip(p[3]||'',40), orderedT:parseDate(p[3]||''),
          expected:clip(p[4]||'',40), expectedT:parseDate(p[4]||''),
          qtyOrdered:num(p[5]), qtyReceived:num(p[6]),
          unitCost:num(p[7]), costRaw:clip(p[7]||'',40),
          critical:/^(yes|y|true|critical)$/.test(critRaw),
          critKnown:/^(yes|y|true|critical|no|n|false)$/.test(critRaw) };
      });
    if(!project) flags.push('project or place not named — write what these orders are for');
    if(asOfT==null) flags.push('as-of date is not valid YYYY-MM-DD — late deliveries cannot be judged without it');
    if(windowDays<0) flags.push('due-within window cannot be negative');
    if(!items.length) flags.push('no orders listed — one per line: supplier | item | order ref | ordered YYYY-MM-DD | expected YYYY-MM-DD | qty ordered | qty received | unit cost | critical yes/no');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.item||'?')+'" from '+(r.supplier||'?');
      if(!r.supplier){ valid=false; flags.push('supplier missing on a line'); }
      if(!r.item){ valid=false; flags.push('item missing for: '+label); }
      if(!r.ref) flags.push('no order ref written for: '+label+' — a ref is what you chase with');
      var key=(r.supplier+'|'+r.item+'|'+r.ref).toLowerCase();
      if(r.ref&&seen[key]) flags.push('duplicate supplier + item + order ref listed twice: '+label+' ('+r.ref+')');
      seen[key]=true;
      if(r.ordered&&r.orderedT==null){ valid=false; flags.push('ordered date is not valid YYYY-MM-DD for: '+label); }
      if(r.expected&&r.expectedT==null){ valid=false; flags.push('expected date is not valid YYYY-MM-DD for: '+label); }
      if(r.orderedT!=null&&asOfT!=null&&r.orderedT>asOfT) flags.push('ordered date is in the future for: '+label+' — check the date');
      if(r.orderedT!=null&&r.expectedT!=null&&r.expectedT<r.orderedT) flags.push('expected date is before the ordered date for: '+label);
      if(r.qtyOrdered==null) flags.push('qty ordered not written for: '+label);
      else if(r.qtyOrdered<=0){ valid=false; flags.push('qty ordered must be more than zero for: '+label); }
      if(r.qtyReceived==null) r.qtyReceived=0;
      if(r.qtyReceived<0){ valid=false; flags.push('qty received cannot be negative for: '+label); }
      if(r.qtyOrdered!=null&&r.qtyReceived>r.qtyOrdered)
        flags.push('OVER-RECEIVED: '+label+' — received '+r.qtyReceived+' of '+r.qtyOrdered+' ordered; check the delivery note before paying for the extra');
      if(!r.critKnown) flags.push('critical yes/no not written for: '+label);
      if(r.costRaw&&r.unitCost==null){ valid=false; flags.push('unit cost is not a number for: '+label); }
      if(r.unitCost!=null&&r.unitCost<0){ valid=false; flags.push('unit cost cannot be negative for: '+label); }
      r.qtyOutstanding=(r.qtyOrdered==null)?null:Math.max(r.qtyOrdered-r.qtyReceived,0);
      r.outstandingCost=(r.qtyOutstanding==null||r.unitCost==null)?null:
        Math.round(r.qtyOutstanding*r.unitCost*100)/100;
      r.daysToExpected=(r.expectedT!=null&&asOfT!=null)?
        Math.round((r.expectedT-asOfT)/86400000):null;
      var complete=r.qtyOrdered!=null&&r.qtyOrdered>0&&r.qtyReceived>=r.qtyOrdered;
      if(complete) r.status='received';
      else if(r.daysToExpected!=null&&r.daysToExpected<0) r.status='late';
      else if(r.expectedT==null||r.qtyOrdered==null||asOfT==null) r.status='unknown';
      else if(r.qtyReceived>0) r.status='partial';
      else if(r.daysToExpected<=windowDays) r.status='due-soon';
      else r.status='on-order';
      if(r.status==='late') flags.push('LATE'+(r.critical?' (CRITICAL)':'')+': '+label+
        ' — expected '+r.expected+', '+(-r.daysToExpected)+' day(s) ago, '+
        r.qtyReceived+' of '+r.qtyOrdered+' received');
      if(r.status==='unknown') flags.push('UNKNOWN — no usable expected date or quantity to judge: '+label);
      if(r.qtyReceived>0&&!complete) flags.push('PARTIAL: '+label+' — '+
        r.qtyReceived+' of '+r.qtyOrdered+' received, '+r.qtyOutstanding+' still outstanding');
      if(r.status==='due-soon') flags.push('DUE SOON'+(r.critical?' (CRITICAL)':'')+': '+label+
        ' — expected '+r.expected+' ('+r.daysToExpected+' day(s))');
    });
    var rank={late:0,unknown:1,partial:2,'due-soon':3,'on-order':4,received:5};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((a.daysToExpected==null?Infinity:a.daysToExpected)-
         (b.daysToExpected==null?Infinity:b.daysToExpected))||
        a.supplier.localeCompare(b.supplier)||a.item.localeCompare(b.item); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var late=count('late'), unknown=count('unknown'), partial=count('partial'),
        dueSoon=count('due-soon'), onOrder=count('on-order'), received=count('received');
    var critLate=items.filter(function(r){return r.status==='late'&&r.critical;}).length;
    var outstandingQty=items.reduce(function(s,r){return s+(r.qtyOutstanding||0);},0);
    var outstandingCost=Math.round(items.reduce(function(s,r){
      return s+(r.outstandingCost||0);},0)*100)/100;
    var totalCost=Math.round(items.reduce(function(s,r){
      return s+((r.qtyOrdered||0)*(r.unitCost||0));},0)*100)/100;
    var gate=[!!project,items.length>0,valid&&items.length>0&&asOfT!=null,
      late===0&&items.length>0,unknown===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — SUPPLIER ORDER & DELIVERY PLAN (your entries, built on this device)',
      'Free to use. This does not place, confirm, chase or pay',
      'for any order, and it is not proof of delivery — check',
      'goods against the delivery note and your order terms,',
      'and chase late orders with the supplier using the ref.','',
      'PROJECT / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOfT==null?'not valid yet':asOf)+
        '  ·  DUE-WITHIN WINDOW: '+windowDays+' day(s)',
      'ORDERS ON TRACK: '+(ready?'yes — nothing late and nothing unknown':
        'NOT ON TRACK — clear the late/unknown flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  orders '+items.length+' · late '+late+
        (critLate?' ('+critLate+' critical)':'')+
        ' · partial '+partial+' · due soon '+dueSoon+
        ' · on order '+onOrder+' · received '+received+' · unknown '+unknown,
      'OUTSTANDING: '+outstandingQty+' unit(s), '+money(outstandingCost)+
        ' at your prices  ·  ALL LISTED ORDERS: '+money(totalCost),
      '','ORDERS, LATE FIRST'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+(r.critical?' · CRITICAL':'')+'] '+
        (r.item||'?')+' — '+(r.supplier||'?')+
        (r.ref?' · ref '+r.ref:'')+
        (r.ordered?' · ordered '+r.ordered:'')+
        (r.expected?' · expected '+r.expected+
          (r.daysToExpected!=null&&r.status!=='received'?
            ' ('+(r.daysToExpected<0?(-r.daysToExpected)+' day(s) late':
              r.daysToExpected+' day(s) away')+')':''):'')+
        ' · received '+r.qtyReceived+' of '+(r.qtyOrdered==null?'?':r.qtyOrdered)+
        (r.outstandingCost!=null&&r.qtyOutstanding>0?
          ' · outstanding '+money(r.outstandingCost):''));
    });
    else L.push('  (add one order per line: supplier | item | order ref | ordered | expected | qty ordered | qty received | unit cost | critical)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: inventory & reorder planner,',
      'parts & materials planner, maintenance due planner.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['supplier,item,order_ref,ordered,expected,qty_ordered,qty_received,qty_outstanding,unit_cost,outstanding_cost,critical,status']
      .concat(sorted.map(function(r){
        return [r.supplier,r.item,r.ref,r.ordered,r.expected,
          r.qtyOrdered==null?'':r.qtyOrdered,r.qtyReceived,
          r.qtyOutstanding==null?'':r.qtyOutstanding,
          r.unitCost==null?'':r.unitCost,
          r.outstandingCost==null?'':r.outstandingCost,
          r.critical?'yes':'no',r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, late:late, critLate:critLate,
      partial:partial, dueSoon:dueSoon, onOrder:onOrder, received:received,
      unknown:unknown, outstandingQty:outstandingQty,
      outstandingCost:outstandingCost, totalCost:totalCost,
      score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 15:12: returns, refunds & exchanges tracker.
     Orders tracked what arrives from suppliers and the job
     tracker tracked contract money, but nothing tracked what
     customers bring back: each line item | customer or order
     ref | purchased YYYY-MM-DD | requested YYYY-MM-DD | reason
     | condition | resolution refund/exchange/repair/credit/
     declined | amount | status open/approved/completed/
     declined | promised-by YYYY-MM-DD, judged against your
     as-of date and due-within window (blank window = 7 days).
     Overdue and unknown returns keep the returns-on-track gate
     closed; pending refund/credit value is totalled at your
     amounts. Your entries only, on this device: this does not
     refund, exchange, repair or message anyone, and it is not
     consumer-law advice — follow your stated policy and the
     law where you trade, and keep proof of what was handed
     back and what was paid. */
  function planReturns(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var windowDays=num(input.dueWithin);
    if(windowDays==null) windowDays=7;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { item:clip(p[0]||'',160), ref:clip(p[1]||'',80),
          purchased:clip(p[2]||'',40), purchasedT:parseDate(p[2]||''),
          requested:clip(p[3]||'',40), requestedT:parseDate(p[3]||''),
          reason:clip(p[4]||'',160), condition:clip(p[5]||'',120),
          resolution:clip(p[6]||'',40).toLowerCase(),
          amount:num(p[7]), amountRaw:clip(p[7]||'',40),
          statusRaw:clip(p[8]||'',40).toLowerCase(),
          promised:clip(p[9]||'',40), promisedT:parseDate(p[9]||'') };
      });
    if(!project) flags.push('shop, business or place not named — write whose returns these are');
    if(asOfT==null) flags.push('as-of date is not valid YYYY-MM-DD — overdue returns cannot be judged without it');
    if(windowDays<0) flags.push('due-within window cannot be negative');
    if(!items.length) flags.push('no returns listed — one per line: item | customer or order ref | purchased YYYY-MM-DD | requested YYYY-MM-DD | reason | condition | resolution refund/exchange/repair/credit/declined | amount | status open/approved/completed/declined | promised-by YYYY-MM-DD');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.item||'?')+'"'+(r.ref?' ('+r.ref+')':'');
      if(!r.item){ valid=false; flags.push('item missing on a line'); }
      if(!r.ref) flags.push('no customer or order ref written for: '+label+' — a ref is how you find the original sale');
      var key=(r.item+'|'+r.ref).toLowerCase();
      if(r.ref&&seen[key]) flags.push('duplicate item + ref listed twice: '+label);
      seen[key]=true;
      if(r.purchased&&r.purchasedT==null){ valid=false; flags.push('purchased date is not valid YYYY-MM-DD for: '+label); }
      if(r.requested&&r.requestedT==null){ valid=false; flags.push('requested date is not valid YYYY-MM-DD for: '+label); }
      if(r.promised&&r.promisedT==null){ valid=false; flags.push('promised-by date is not valid YYYY-MM-DD for: '+label); }
      if(r.purchasedT!=null&&r.requestedT!=null&&r.requestedT<r.purchasedT)
        flags.push('requested date is before the purchased date for: '+label);
      if(r.requestedT!=null&&asOfT!=null&&r.requestedT>asOfT)
        flags.push('requested date is in the future for: '+label+' — check the date');
      if(!r.reason) flags.push('no reason written for: '+label);
      if(!r.condition) flags.push('condition not written for: '+label+' — note what came back before deciding');
      var resKnown=/^(refund|exchange|repair|credit|declined)$/.test(r.resolution);
      if(!resKnown) flags.push('resolution not written as refund/exchange/repair/credit/declined for: '+label);
      var stKnown=/^(open|approved|completed|declined)$/.test(r.statusRaw);
      if(!stKnown) flags.push('status not written as open/approved/completed/declined for: '+label);
      if(r.amountRaw&&r.amount==null){ valid=false; flags.push('amount is not a number for: '+label); }
      if(r.amount!=null&&r.amount<0){ valid=false; flags.push('amount cannot be negative for: '+label); }
      if((r.resolution==='refund'||r.resolution==='credit')&&r.amount==null)
        flags.push('no amount written for the '+r.resolution+' on: '+label);
      if(r.statusRaw==='declined'&&r.resolution!=='declined')
        flags.push('status is declined but resolution says '+(r.resolution||'nothing')+' for: '+label+' — make them agree and tell the customer why');
      r.daysToPromised=(r.promisedT!=null&&asOfT!=null)?
        Math.round((r.promisedT-asOfT)/86400000):null;
      r.daysSinceRequest=(r.requestedT!=null&&asOfT!=null)?
        Math.round((asOfT-r.requestedT)/86400000):null;
      if(r.statusRaw==='completed') r.status='completed';
      else if(r.statusRaw==='declined') r.status='declined';
      else if(r.daysToPromised!=null&&r.daysToPromised<0) r.status='overdue';
      else if(r.promisedT==null||!stKnown||asOfT==null) r.status='unknown';
      else if(r.daysToPromised<=windowDays) r.status='due-soon';
      else r.status='open';
      if(r.status==='overdue') flags.push('OVERDUE: '+label+' — promised by '+
        r.promised+', '+(-r.daysToPromised)+' day(s) ago'+
        (r.daysSinceRequest!=null?', waiting '+r.daysSinceRequest+' day(s) since requested':''));
      if(r.status==='unknown') flags.push('UNKNOWN — no usable promised-by date or status to judge: '+label);
      if(r.status==='due-soon') flags.push('DUE SOON: '+label+
        ' — promised by '+r.promised+' ('+r.daysToPromised+' day(s))');
    });
    var rank={overdue:0,unknown:1,'due-soon':2,open:3,completed:4,declined:5};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((a.daysToPromised==null?Infinity:a.daysToPromised)-
         (b.daysToPromised==null?Infinity:b.daysToPromised))||
        a.item.localeCompare(b.item); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var overdue=count('overdue'), unknown=count('unknown'),
        dueSoon=count('due-soon'), open=count('open'),
        completed=count('completed'), declined=count('declined');
    function sumAmt(list){ return Math.round(list.reduce(function(s,r){
      return s+(r.amount||0);},0)*100)/100; }
    var pendingAmt=sumAmt(items.filter(function(r){
      return r.status==='overdue'||r.status==='unknown'||
             r.status==='due-soon'||r.status==='open'; }));
    var completedAmt=sumAmt(items.filter(function(r){return r.status==='completed';}));
    var gate=[!!project,items.length>0,valid&&items.length>0&&asOfT!=null,
      overdue===0&&items.length>0,unknown===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — RETURNS, REFUNDS & EXCHANGES PLAN (your entries, built on this device)',
      'Free to use. This does not refund, exchange, repair or',
      'message anyone, and it is not consumer-law advice —',
      'follow your stated policy and the law where you trade,',
      'and keep proof of what was handed back and what was paid.','',
      'SHOP / BUSINESS / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOfT==null?'not valid yet':asOf)+
        '  ·  DUE-WITHIN WINDOW: '+windowDays+' day(s)',
      'RETURNS ON TRACK: '+(ready?'yes — nothing overdue and nothing unknown':
        'NOT ON TRACK — clear the overdue/unknown flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  returns '+items.length+' · overdue '+overdue+
        ' · due soon '+dueSoon+' · open '+open+
        ' · completed '+completed+' · declined '+declined+' · unknown '+unknown,
      'PENDING VALUE: '+money(pendingAmt)+' at your amounts'+
        '  ·  COMPLETED VALUE: '+money(completedAmt),
      '','RETURNS, OVERDUE FIRST'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.item||'?')+
        (r.ref?' · ref '+r.ref:'')+
        (r.reason?' · '+r.reason:'')+
        (r.condition?' · condition: '+r.condition:'')+
        (r.resolution?' · '+r.resolution:'')+
        (r.amount!=null?' '+money(r.amount):'')+
        (r.promised?' · promised by '+r.promised+
          (r.daysToPromised!=null&&r.status!=='completed'&&r.status!=='declined'?
            ' ('+(r.daysToPromised<0?(-r.daysToPromised)+' day(s) overdue':
              r.daysToPromised+' day(s) away')+')':''):''));
    });
    else L.push('  (add one return per line: item | ref | purchased | requested | reason | condition | resolution | amount | status | promised-by)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: supplier order & delivery tracker,',
      'estimate & invoice builder, problem-resolution packet.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['item,ref,purchased,requested,reason,condition,resolution,amount,status,promised_by,computed_status']
      .concat(sorted.map(function(r){
        return [r.item,r.ref,r.purchased,r.requested,r.reason,r.condition,
          r.resolution,r.amount==null?'':r.amount,r.statusRaw,r.promised,r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, overdue:overdue,
      dueSoon:dueSoon, open:open, completed:completed,
      declined:declined, unknown:unknown, pendingAmt:pendingAmt,
      completedAmt:completedAmt, score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 16:12: bills & payments-due tracker.
     Estimate/invoice built the document and the job tracker
     tracked one contract, but nothing aged every amount owed
     both ways: each line direction in (owed to you) / out
     (you owe) | who | ref | issued YYYY-MM-DD | due
     YYYY-MM-DD | amount | paid so far | status open/paid/
     disputed/written-off, judged against your as-of date and
     due-within window (blank window = 7 days). Remaining =
     amount - paid so far; overdue remaining is aged 1-30 /
     31-60 / 61-90 / 90+ days. Overdue and unknown lines keep
     the payments-on-track gate closed. Your entries only, on
     this device: this does not pay, collect, chase or message
     anyone, adds no interest, fees or tax, and is not
     accounting, tax or legal advice — check each bill or
     invoice itself and keep proof of every payment. */
  function planPaymentsDue(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    function r2(n){ return Math.round(n*100)/100; }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var windowDays=num(input.dueWithin);
    if(windowDays==null) windowDays=7;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { direction:clip(p[0]||'',20).toLowerCase(),
          who:clip(p[1]||'',160), ref:clip(p[2]||'',80),
          issued:clip(p[3]||'',40), issuedT:parseDate(p[3]||''),
          due:clip(p[4]||'',40), dueT:parseDate(p[4]||''),
          amount:num(p[5]), amountRaw:clip(p[5]||'',40),
          paid:num(p[6]), paidRaw:clip(p[6]||'',40),
          statusRaw:clip(p[7]||'',40).toLowerCase() };
      });
    if(!project) flags.push('business, shop or place not named — write whose bills and invoices these are');
    if(asOfT==null) flags.push('as-of date is not valid YYYY-MM-DD — overdue payments cannot be judged without it');
    if(windowDays<0) flags.push('due-within window cannot be negative');
    if(!items.length) flags.push('no payments listed — one per line: direction in/out | who | ref | issued YYYY-MM-DD | due YYYY-MM-DD | amount | paid so far | status open/paid/disputed/written-off');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.who||'?')+'"'+(r.ref?' ('+r.ref+')':'');
      var dirKnown=/^(in|out)$/.test(r.direction);
      if(!dirKnown){ valid=false; flags.push('direction not written as in (owed to you) or out (you owe) for: '+label); }
      if(!r.who){ valid=false; flags.push('who is missing on a line — name who owes or is owed'); }
      if(!r.ref) flags.push('no ref written for: '+label+' — a ref is how you match a payment to its bill or invoice');
      var key=(r.direction+'|'+r.who+'|'+r.ref).toLowerCase();
      if(r.ref&&seen[key]) flags.push('duplicate direction + who + ref listed twice: '+label);
      seen[key]=true;
      if(r.issued&&r.issuedT==null){ valid=false; flags.push('issued date is not valid YYYY-MM-DD for: '+label); }
      if(r.due&&r.dueT==null){ valid=false; flags.push('due date is not valid YYYY-MM-DD for: '+label); }
      if(r.issuedT!=null&&r.dueT!=null&&r.dueT<r.issuedT)
        flags.push('due date is before the issued date for: '+label);
      if(r.issuedT!=null&&asOfT!=null&&r.issuedT>asOfT)
        flags.push('issued date is in the future for: '+label+' — check the date');
      if(r.amountRaw&&r.amount==null){ valid=false; flags.push('amount is not a number for: '+label); }
      if(r.amount==null&&!r.amountRaw) flags.push('no amount written for: '+label);
      if(r.amount!=null&&r.amount<0){ valid=false; flags.push('amount cannot be negative for: '+label); }
      if(r.paidRaw&&r.paid==null){ valid=false; flags.push('paid so far is not a number for: '+label); }
      if(r.paid!=null&&r.paid<0){ valid=false; flags.push('paid so far cannot be negative for: '+label); }
      if(r.paid==null) r.paid=0;
      if(r.amount!=null&&r.paid>r.amount)
        flags.push('paid so far is more than the amount for: '+label+' — overpaid by '+money(r2(r.paid-r.amount))+', check for a duplicate payment');
      r.remaining=(r.amount==null)?null:r2(Math.max(0,r.amount-r.paid));
      var stKnown=/^(open|paid|disputed|written-off)$/.test(r.statusRaw);
      if(!stKnown) flags.push('status not written as open/paid/disputed/written-off for: '+label);
      if(r.statusRaw==='paid'&&r.remaining!=null&&r.remaining>0)
        flags.push('status says paid but '+money(r.remaining)+' is still remaining for: '+label+' — make them agree');
      if(r.statusRaw==='open'&&r.remaining===0&&r.amount!=null&&r.amount>0)
        flags.push('nothing remaining but status still says open for: '+label+' — mark it paid if it is settled');
      r.partial=(r.paid>0&&r.remaining!=null&&r.remaining>0);
      r.daysToDue=(r.dueT!=null&&asOfT!=null)?
        Math.round((r.dueT-asOfT)/86400000):null;
      if(r.statusRaw==='paid'||r.remaining===0&&r.amount!=null) r.status='paid';
      else if(r.statusRaw==='written-off') r.status='written-off';
      else if(r.dueT==null||!stKnown||!dirKnown||r.amount==null||asOfT==null) r.status='unknown';
      else if(r.daysToDue<0) r.status='overdue';
      else if(r.daysToDue<=windowDays) r.status='due-soon';
      else if(r.statusRaw==='disputed') r.status='disputed';
      else r.status='open';
      if(r.status==='overdue') flags.push('OVERDUE: '+label+' — '+
        (r.direction==='in'?'owed to you':'you owe')+' '+
        money(r.remaining||0)+' remaining, due '+r.due+', '+
        (-r.daysToDue)+' day(s) ago'+
        (r.statusRaw==='disputed'?', and marked disputed':''));
      if(r.status==='unknown') flags.push('UNKNOWN — no usable direction, amount, due date or status to judge: '+label);
      if(r.status==='due-soon') flags.push('DUE SOON: '+label+
        ' — '+(r.direction==='in'?'owed to you':'you owe')+' '+
        money(r.remaining||0)+' remaining, due '+r.due+
        ' ('+r.daysToDue+' day(s))');
      if(r.status==='disputed') flags.push('DISPUTED: '+label+
        ' — keep the written record of what is disputed and why');
    });
    var rank={overdue:0,unknown:1,'due-soon':2,disputed:3,open:4,paid:5,'written-off':6};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((a.daysToDue==null?Infinity:a.daysToDue)-
         (b.daysToDue==null?Infinity:b.daysToDue))||
        a.who.localeCompare(b.who); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var overdue=count('overdue'), unknown=count('unknown'),
        dueSoon=count('due-soon'), disputed=count('disputed'),
        open=count('open'), paid=count('paid'),
        writtenOff=count('written-off');
    function sumRem(list){ return r2(list.reduce(function(s,r){
      return s+(r.remaining||0);},0)); }
    function live(r){ return r.status!=='paid'&&r.status!=='written-off'; }
    var owedToYou=sumRem(items.filter(function(r){return live(r)&&r.direction==='in';}));
    var youOwe=sumRem(items.filter(function(r){return live(r)&&r.direction==='out';}));
    var overdueIn=sumRem(items.filter(function(r){return r.status==='overdue'&&r.direction==='in';}));
    var overdueOut=sumRem(items.filter(function(r){return r.status==='overdue'&&r.direction==='out';}));
    var dueSoonAmt=sumRem(items.filter(function(r){return r.status==='due-soon';}));
    var paidTotal=r2(items.reduce(function(s,r){return s+(r.paid||0);},0));
    var buckets={'1-30':0,'31-60':0,'61-90':0,'90+':0};
    items.forEach(function(r){
      if(r.status!=='overdue') return;
      var d=-r.daysToDue;
      var k=d<=30?'1-30':d<=60?'31-60':d<=90?'61-90':'90+';
      buckets[k]=r2(buckets[k]+(r.remaining||0));
    });
    var gate=[!!project,items.length>0,valid&&items.length>0&&asOfT!=null,
      overdue===0&&items.length>0,unknown===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — BILLS & PAYMENTS-DUE PLAN (your entries, built on this device)',
      'Free to use. This does not pay, collect, chase or',
      'message anyone, adds no interest, fees or tax, and is',
      'not accounting, tax or legal advice — check each bill',
      'or invoice itself and keep proof of every payment.','',
      'BUSINESS / SHOP / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOfT==null?'not valid yet':asOf)+
        '  ·  DUE-WITHIN WINDOW: '+windowDays+' day(s)',
      'PAYMENTS ON TRACK: '+(ready?'yes — nothing overdue and nothing unknown':
        'NOT ON TRACK — clear the overdue/unknown flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  lines '+items.length+' · overdue '+overdue+
        ' · due soon '+dueSoon+' · disputed '+disputed+
        ' · open '+open+' · paid '+paid+
        ' · written off '+writtenOff+' · unknown '+unknown,
      'OWED TO YOU: '+money(owedToYou)+' remaining'+
        '  ·  YOU OWE: '+money(youOwe)+' remaining'+
        '  ·  NET (in minus out): '+money(r2(owedToYou-youOwe)),
      'OVERDUE: '+money(overdueIn)+' owed to you, '+
        money(overdueOut)+' you owe'+
        '  ·  DUE SOON: '+money(dueSoonAmt)+' remaining'+
        '  ·  PAID SO FAR (all lines): '+money(paidTotal),
      'OVERDUE AGING (remaining): 1-30 days '+money(buckets['1-30'])+
        ' · 31-60 '+money(buckets['31-60'])+
        ' · 61-90 '+money(buckets['61-90'])+
        ' · 90+ '+money(buckets['90+']),
      '','PAYMENTS, OVERDUE FIRST'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+
        (r.direction==='in'?'owed to you by ':
         r.direction==='out'?'you owe ':'direction? ')+
        (r.who||'?')+
        (r.ref?' · ref '+r.ref:'')+
        (r.amount!=null?' · amount '+money(r.amount):'')+
        (r.paid?' · paid so far '+money(r.paid):'')+
        (r.remaining!=null?' · remaining '+money(r.remaining):'')+
        (r.partial?' · part-paid':'')+
        (r.due?' · due '+r.due+
          (r.daysToDue!=null&&live(r)?
            ' ('+(r.daysToDue<0?(-r.daysToDue)+' day(s) overdue':
              r.daysToDue+' day(s) away')+')':''):''));
    });
    else L.push('  (add one payment per line: in/out | who | ref | issued | due | amount | paid so far | status)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: estimate & invoice builder,',
      'returns tracker, problem-resolution packet.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['direction,who,ref,issued,due,amount,paid_so_far,remaining,status,computed_status']
      .concat(sorted.map(function(r){
        return [r.direction,r.who,r.ref,r.issued,r.due,
          r.amount==null?'':r.amount,r.paid,
          r.remaining==null?'':r.remaining,r.statusRaw,r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, overdue:overdue,
      dueSoon:dueSoon, disputed:disputed, open:open, paid:paid,
      writtenOff:writtenOff, unknown:unknown,
      owedToYou:owedToYou, youOwe:youOwe,
      net:r2(owedToYou-youOwe), overdueIn:overdueIn,
      overdueOut:overdueOut, dueSoonAmt:dueSoonAmt,
      paidTotal:paidTotal, buckets:buckets,
      score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 17:12: warranty & guarantee tracker.
     Aftercare covered one finished job and returns tracked
     goods going back, but nothing aged every warranty you
     hold or gave: each line item | provider | ref/serial |
     start YYYY-MM-DD | expires YYYY-MM-DD | coverage |
     covered value | claim status none/open/approved/denied/
     closed | critical yes/no, judged against your as-of
     date and expiring-within window (blank window = 30
     days). Open claims first, then expired, unknown,
     expiring-soon and active. A critical expired warranty
     or any unknown line keeps the cover-current gate
     closed. Your entries only, on this device: this does
     not file, chase or decide any claim and is not a
     determination that anything is covered — the warranty
     paper itself wins, so keep it and proof of purchase. */
  function planWarranties(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    function r2(n){ return Math.round(n*100)/100; }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var windowDays=num(input.expiringWithin);
    if(windowDays==null) windowDays=30;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { item:clip(p[0]||'',160), provider:clip(p[1]||'',160),
          ref:clip(p[2]||'',80),
          start:clip(p[3]||'',40), startT:parseDate(p[3]||''),
          expires:clip(p[4]||'',40), expiresT:parseDate(p[4]||''),
          coverage:clip(p[5]||'',200),
          value:num(p[6]), valueRaw:clip(p[6]||'',40),
          claimRaw:clip(p[7]||'',40).toLowerCase(),
          criticalRaw:clip(p[8]||'',20).toLowerCase() };
      });
    if(!project) flags.push('business, shop or place not named — write whose warranties these are');
    if(asOfT==null) flags.push('as-of date is not valid YYYY-MM-DD — expired warranties cannot be judged without it');
    if(windowDays<0) flags.push('expiring-within window cannot be negative');
    if(!items.length) flags.push('no warranties listed — one per line: item | provider | ref/serial | start YYYY-MM-DD | expires YYYY-MM-DD | coverage | covered value | claim none/open/approved/denied/closed | critical yes/no');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.item||'?')+'"'+(r.ref?' ('+r.ref+')':'');
      if(!r.item){ valid=false; flags.push('item is missing on a line — name what is covered'); }
      if(!r.provider) flags.push('no provider written for: '+label+' — who honors this warranty?');
      if(!r.ref) flags.push('no ref/serial written for: '+label+' — a ref is how a claim is matched');
      var key=(r.item+'|'+r.ref).toLowerCase();
      if(r.ref&&seen[key]) flags.push('duplicate item + ref listed twice: '+label);
      seen[key]=true;
      if(r.start&&r.startT==null){ valid=false; flags.push('start date is not valid YYYY-MM-DD for: '+label); }
      if(r.expires&&r.expiresT==null){ valid=false; flags.push('expiry date is not valid YYYY-MM-DD for: '+label); }
      if(r.startT!=null&&r.expiresT!=null&&r.expiresT<r.startT)
        flags.push('expiry date is before the start date for: '+label);
      if(r.startT!=null&&asOfT!=null&&r.startT>asOfT)
        flags.push('start date is in the future for: '+label+' — check the date');
      if(!r.coverage) flags.push('no coverage written for: '+label+' — parts, labor, replacement?');
      if(r.valueRaw&&r.value==null){ valid=false; flags.push('covered value is not a number for: '+label); }
      if(r.value!=null&&r.value<0){ valid=false; flags.push('covered value cannot be negative for: '+label); }
      var claimKnown=/^(none|open|approved|denied|closed)$/.test(r.claimRaw);
      if(!claimKnown) flags.push('claim status not written as none/open/approved/denied/closed for: '+label);
      r.critical=(r.criticalRaw==='yes');
      if(r.criticalRaw&&!/^(yes|no)$/.test(r.criticalRaw))
        flags.push('critical not written as yes or no for: '+label);
      r.daysLeft=(r.expiresT!=null&&asOfT!=null)?
        Math.round((r.expiresT-asOfT)/86400000):null;
      if(r.claimRaw==='open') r.status='claim-open';
      else if(r.expiresT==null||!claimKnown||asOfT==null) r.status='unknown';
      else if(r.daysLeft<0) r.status='expired';
      else if(r.daysLeft<=windowDays) r.status='expiring-soon';
      else r.status='active';
      if(r.status==='claim-open') flags.push('CLAIM OPEN: '+label+
        ' with '+(r.provider||'provider not named')+
        (r.daysLeft!=null?(r.daysLeft<0?', warranty expired '+r.expires+
          ' ('+(-r.daysLeft)+' day(s) ago) — check whether the claim was filed in time':
          ', expires '+r.expires+' ('+r.daysLeft+' day(s) left)'):'')+
        ' — keep every claim message and proof');
      if(r.status==='expired') flags.push((r.critical?'CRITICAL EXPIRED: ':'EXPIRED: ')+
        label+' — cover ended '+r.expires+', '+(-r.daysLeft)+
        ' day(s) ago; renew, replace or accept the risk in writing');
      if(r.status==='unknown') flags.push('UNKNOWN — no usable expiry date or claim status to judge: '+label);
      if(r.status==='expiring-soon') flags.push('EXPIRING SOON: '+label+
        ' — expires '+r.expires+' ('+r.daysLeft+' day(s) left)'+
        (r.critical?', marked critical':'')+
        '; claim known faults before it ends');
      if(r.claimRaw==='denied') flags.push('CLAIM DENIED: '+label+
        ' — keep the denial in writing and check the warranty paper and any appeal route');
    });
    var rank={'claim-open':0,expired:1,unknown:2,'expiring-soon':3,active:4};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((a.daysLeft==null?Infinity:a.daysLeft)-
         (b.daysLeft==null?Infinity:b.daysLeft))||
        a.item.localeCompare(b.item); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var claimOpen=count('claim-open'), expired=count('expired'),
        unknown=count('unknown'), expiringSoon=count('expiring-soon'),
        active=count('active');
    var criticalExpired=items.filter(function(r){
      return r.status==='expired'&&r.critical; }).length;
    function sumVal(list){ return r2(list.reduce(function(s,r){
      return s+(r.value||0);},0)); }
    var activeValue=sumVal(items.filter(function(r){
      return r.status==='active'||r.status==='expiring-soon'; }));
    var expiringValue=sumVal(items.filter(function(r){
      return r.status==='expiring-soon'; }));
    var expiredValue=sumVal(items.filter(function(r){
      return r.status==='expired'; }));
    var claimValue=sumVal(items.filter(function(r){
      return r.status==='claim-open'; }));
    var gate=[!!project,items.length>0,valid&&items.length>0&&asOfT!=null,
      criticalExpired===0&&items.length>0,unknown===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — WARRANTY & GUARANTEE PLAN (your entries, built on this device)',
      'Free to use. This does not file, chase or decide any',
      'claim and is not a determination that anything is',
      'covered — the warranty paper itself wins, so keep it',
      'and proof of purchase.','',
      'BUSINESS / SHOP / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOfT==null?'not valid yet':asOf)+
        '  ·  EXPIRING-WITHIN WINDOW: '+windowDays+' day(s)',
      'COVER CURRENT: '+(ready?'yes — no critical warranty expired and nothing unknown':
        'NOT CURRENT — clear the critical-expired/unknown flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  lines '+items.length+' · claim open '+claimOpen+
        ' · expired '+expired+' (critical '+criticalExpired+')'+
        ' · expiring soon '+expiringSoon+' · active '+active+
        ' · unknown '+unknown,
      'COVERED VALUE STILL ACTIVE: '+money(activeValue)+
        '  ·  EXPIRING SOON: '+money(expiringValue)+
        '  ·  EXPIRED: '+money(expiredValue)+
        '  ·  UNDER OPEN CLAIM: '+money(claimValue),
      '','WARRANTIES, OPEN CLAIMS FIRST'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.item||'?')+
        (r.provider?' · '+r.provider:'')+
        (r.ref?' · ref '+r.ref:'')+
        (r.coverage?' · covers '+r.coverage:'')+
        (r.value!=null?' · value '+money(r.value):'')+
        (r.critical?' · critical':'')+
        (r.claimRaw&&r.claimRaw!=='none'?' · claim '+r.claimRaw:'')+
        (r.expires?' · expires '+r.expires+
          (r.daysLeft!=null?' ('+(r.daysLeft<0?(-r.daysLeft)+' day(s) ago':
            r.daysLeft+' day(s) left')+')':''):''));
    });
    else L.push('  (add one warranty per line: item | provider | ref | start | expires | coverage | value | claim | critical)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: aftercare planner, returns tracker,',
      'maintenance due planner.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['item,provider,ref,start,expires,coverage,covered_value,claim_status,critical,computed_status']
      .concat(sorted.map(function(r){
        return [r.item,r.provider,r.ref,r.start,r.expires,r.coverage,
          r.value==null?'':r.value,r.claimRaw,r.critical?'yes':'no',r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, claimOpen:claimOpen,
      expired:expired, criticalExpired:criticalExpired,
      expiringSoon:expiringSoon, active:active, unknown:unknown,
      activeValue:activeValue, expiringValue:expiringValue,
      expiredValue:expiredValue, claimValue:claimValue,
      score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 20:12: customer leads & follow-up
     pipeline. Intake covered one client starting work, but
     nothing aged every enquiry before it becomes a job:
     each line name | contact how | source | service wanted |
     estimated value | stage new/contacted/quoted/won/lost |
     received YYYY-MM-DD | next follow-up YYYY-MM-DD | hot
     yes/no, judged against your as-of date and due-within
     window (blank window = 3 days). Overdue follow-ups
     first (hot ones first), then unknown, due-soon,
     scheduled, won and lost. Any overdue or unknown open
     lead keeps the follow-ups-current gate closed. Your
     entries only, on this device: contact details you type
     stay here and in downloads you make — this does not
     message, call, book or quote anyone, invents no win
     probability, and is not a promise any lead will buy. */
  function planLeads(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    function r2(n){ return Math.round(n*100)/100; }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var windowDays=num(input.dueWithin);
    if(windowDays==null) windowDays=3;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { name:clip(p[0]||'',160), contact:clip(p[1]||'',160),
          source:clip(p[2]||'',120), service:clip(p[3]||'',200),
          value:num(p[4]), valueRaw:clip(p[4]||'',40),
          stageRaw:clip(p[5]||'',40).toLowerCase(),
          received:clip(p[6]||'',40), receivedT:parseDate(p[6]||''),
          next:clip(p[7]||'',40), nextT:parseDate(p[7]||''),
          hotRaw:clip(p[8]||'',20).toLowerCase() };
      });
    if(!project) flags.push('business, shop or place not named — write whose leads these are');
    if(asOfT==null) flags.push('as-of date is not valid YYYY-MM-DD — overdue follow-ups cannot be judged without it');
    if(windowDays<0) flags.push('due-within window cannot be negative');
    if(!items.length) flags.push('no leads listed — one per line: name | contact how | source | service wanted | estimated value | stage new/contacted/quoted/won/lost | received YYYY-MM-DD | next follow-up YYYY-MM-DD | hot yes/no');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.name||'?')+'"'+(r.service?' ('+r.service+')':'');
      if(!r.name){ valid=false; flags.push('name is missing on a line — name the lead'); }
      if(!r.contact) flags.push('no contact how written for: '+label+' — how do you reach them?');
      if(!r.source) flags.push('no source written for: '+label+' — where did this lead come from?');
      if(!r.service) flags.push('no service wanted written for: '+label);
      var key=(r.name+'|'+r.service).toLowerCase();
      if(r.name&&seen[key]) flags.push('duplicate name + service listed twice: '+label);
      seen[key]=true;
      if(r.valueRaw&&r.value==null){ valid=false; flags.push('estimated value is not a number for: '+label); }
      if(r.value!=null&&r.value<0){ valid=false; flags.push('estimated value cannot be negative for: '+label); }
      var stageKnown=/^(new|contacted|quoted|won|lost)$/.test(r.stageRaw);
      if(!stageKnown) flags.push('stage not written as new/contacted/quoted/won/lost for: '+label);
      r.open=stageKnown&&r.stageRaw!=='won'&&r.stageRaw!=='lost';
      if(r.received&&r.receivedT==null){ valid=false; flags.push('received date is not valid YYYY-MM-DD for: '+label); }
      if(r.next&&r.nextT==null){ valid=false; flags.push('next follow-up date is not valid YYYY-MM-DD for: '+label); }
      if(r.receivedT!=null&&asOfT!=null&&r.receivedT>asOfT)
        flags.push('received date is in the future for: '+label+' — check the date');
      if(r.receivedT!=null&&r.nextT!=null&&r.nextT<r.receivedT)
        flags.push('next follow-up is before the received date for: '+label);
      r.hot=(r.hotRaw==='yes');
      if(r.hotRaw&&!/^(yes|no)$/.test(r.hotRaw))
        flags.push('hot not written as yes or no for: '+label);
      r.daysToNext=(r.nextT!=null&&asOfT!=null)?
        Math.round((r.nextT-asOfT)/86400000):null;
      r.waitingDays=(r.receivedT!=null&&asOfT!=null)?
        Math.round((asOfT-r.receivedT)/86400000):null;
      if(r.stageRaw==='won') r.status='won';
      else if(r.stageRaw==='lost') r.status='lost';
      else if(!stageKnown||r.nextT==null||asOfT==null) r.status='unknown';
      else if(r.daysToNext<0) r.status='overdue';
      else if(r.daysToNext<=windowDays) r.status='due-soon';
      else r.status='scheduled';
      if(r.status==='overdue') flags.push((r.hot?'HOT OVERDUE FOLLOW-UP: ':'OVERDUE FOLLOW-UP: ')+
        label+' — due '+r.next+', '+(-r.daysToNext)+
        ' day(s) ago, stage '+r.stageRaw+
        (r.waitingDays!=null?', waiting '+r.waitingDays+' day(s) since received':'')+
        '; contact them or mark won/lost honestly');
      if(r.status==='unknown') flags.push('UNKNOWN — no usable stage or next follow-up date to judge: '+label);
      if(r.status==='due-soon') flags.push('FOLLOW UP SOON: '+label+
        ' — due '+r.next+' ('+r.daysToNext+' day(s) from as-of)'+
        (r.hot?', marked hot':''));
      if(r.open&&r.stageRaw==='new'&&r.waitingDays!=null&&r.waitingDays>=2)
        flags.push('STILL NEW after '+r.waitingDays+' day(s): '+label+
          ' — first contact has not happened yet on your own record');
    });
    var rank={overdue:0,unknown:1,'due-soon':2,scheduled:3,won:4,lost:5};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((b.hot?1:0)-(a.hot?1:0))||
        ((a.daysToNext==null?Infinity:a.daysToNext)-
         (b.daysToNext==null?Infinity:b.daysToNext))||
        a.name.localeCompare(b.name); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var overdue=count('overdue'), unknown=count('unknown'),
        dueSoon=count('due-soon'), scheduled=count('scheduled'),
        won=count('won'), lost=count('lost');
    var hotOverdue=items.filter(function(r){
      return r.status==='overdue'&&r.hot; }).length;
    function sumVal(list){ return r2(list.reduce(function(s,r){
      return s+(r.value||0);},0)); }
    var openValue=sumVal(items.filter(function(r){return r.open;}));
    var quotedValue=sumVal(items.filter(function(r){
      return r.stageRaw==='quoted'; }));
    var overdueValue=sumVal(items.filter(function(r){
      return r.status==='overdue'; }));
    var wonValue=sumVal(items.filter(function(r){
      return r.stageRaw==='won'; }));
    var lostValue=sumVal(items.filter(function(r){
      return r.stageRaw==='lost'; }));
    var gate=[!!project,items.length>0,valid&&items.length>0&&asOfT!=null,
      overdue===0&&items.length>0,unknown===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — CUSTOMER LEADS & FOLLOW-UP PLAN (your entries, built on this device)',
      'Free to use. This does not message, call, book or quote',
      'anyone, invents no win probability, and is not a promise',
      'any lead will buy. Contact details you typed stay on',
      'this device and in downloads you make — guard them.','',
      'BUSINESS / SHOP / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOfT==null?'not valid yet':asOf)+
        '  ·  DUE-WITHIN WINDOW: '+windowDays+' day(s)',
      'FOLLOW-UPS CURRENT: '+(ready?'yes — nothing overdue and nothing unknown':
        'NOT CURRENT — clear the overdue/unknown flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  leads '+items.length+' · overdue '+overdue+
        ' (hot '+hotOverdue+') · due soon '+dueSoon+
        ' · scheduled '+scheduled+' · won '+won+' · lost '+lost+
        ' · unknown '+unknown,
      'OPEN PIPELINE VALUE (your estimates): '+money(openValue)+
        '  ·  QUOTED: '+money(quotedValue)+
        '  ·  OVERDUE: '+money(overdueValue)+
        '  ·  WON: '+money(wonValue)+
        '  ·  LOST: '+money(lostValue),
      '','LEADS, OVERDUE FOLLOW-UPS FIRST (HOT FIRST)'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.name||'?')+
        (r.service?' · wants '+r.service:'')+
        (r.stageRaw?' · stage '+r.stageRaw:'')+
        (r.value!=null?' · est. '+money(r.value):'')+
        (r.hot?' · hot':'')+
        (r.source?' · via '+r.source:'')+
        (r.received?' · received '+r.received+
          (r.waitingDays!=null?' ('+r.waitingDays+' day(s) ago)':''):'')+
        (r.next?' · next follow-up '+r.next+
          (r.daysToNext!=null&&r.open?' ('+(r.daysToNext<0?(-r.daysToNext)+' day(s) overdue':
            r.daysToNext+' day(s) from as-of')+')':''):''));
    });
    else L.push('  (add one lead per line: name | contact how | source | service | value | stage | received | next follow-up | hot)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: client intake checklist, estimate &',
      'invoice builder, job tracker.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,contact_how,source,service_wanted,estimated_value,stage,received,next_follow_up,hot,computed_status']
      .concat(sorted.map(function(r){
        return [r.name,r.contact,r.source,r.service,
          r.value==null?'':r.value,r.stageRaw,r.received,r.next,
          r.hot?'yes':'no',r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, overdue:overdue,
      hotOverdue:hotOverdue, dueSoon:dueSoon, scheduled:scheduled,
      won:won, lost:lost, unknown:unknown,
      openValue:openValue, quotedValue:quotedValue,
      overdueValue:overdueValue, wonValue:wonValue,
      lostValue:lostValue,
      score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 21:12: contracts & agreements
     tracker. Intake/handover covered one job's scope, but
     nothing aged every signed agreement a business lives
     under: each line party | title/type | ref | signed
     YYYY-MM-DD | starts YYYY-MM-DD | ends YYYY-MM-DD |
     notice days before end | auto-renew yes/no | value |
     status active/ended/cancelled/draft | critical yes/no,
     judged against your as-of date and due-within window
     (blank window = 30 days). Notice deadline = ends minus
     your notice days. Notice-overdue first, then expired,
     unknown, notice-due-soon, active, draft, ended,
     cancelled. Any notice-overdue, expired or unknown
     active agreement keeps the contracts-current gate
     closed. Your entries only: this does not send, sign,
     renew or cancel anything, is not legal advice, and
     the signed paper wins over every date typed here. */
  function planContracts(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function fmtDate(t){
      var d=new Date(t);
      function p2(n){ return (n<10?'0':'')+n; }
      return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate());
    }
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    function r2(n){ return Math.round(n*100)/100; }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var windowDays=num(input.dueWithin);
    if(windowDays==null) windowDays=30;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { party:clip(p[0]||'',160), title:clip(p[1]||'',200),
          ref:clip(p[2]||'',80),
          signed:clip(p[3]||'',40), signedT:parseDate(p[3]||''),
          starts:clip(p[4]||'',40), startsT:parseDate(p[4]||''),
          ends:clip(p[5]||'',40), endsT:parseDate(p[5]||''),
          noticeDays:num(p[6]), noticeRaw:clip(p[6]||'',40),
          autoRaw:clip(p[7]||'',20).toLowerCase(),
          value:num(p[8]), valueRaw:clip(p[8]||'',40),
          statusRaw:clip(p[9]||'',40).toLowerCase(),
          criticalRaw:clip(p[10]||'',20).toLowerCase() };
      });
    if(!project) flags.push('business, shop or place not named — write whose contracts these are');
    if(asOfT==null) flags.push('as-of date is not valid YYYY-MM-DD — notice deadlines cannot be judged without it');
    if(windowDays<0) flags.push('due-within window cannot be negative');
    if(!items.length) flags.push('no contracts listed — one per line: party | title/type | ref | signed YYYY-MM-DD | starts YYYY-MM-DD | ends YYYY-MM-DD | notice days before end | auto-renew yes/no | value | status active/ended/cancelled/draft | critical yes/no');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.party||'?')+'"'+(r.title?' ('+r.title+')':'');
      if(!r.party){ valid=false; flags.push('party is missing on a line — name the other party'); }
      if(!r.title) flags.push('no title/type written for: '+label);
      if(!r.ref) flags.push('no ref written for: '+label+' — where is the signed paper filed?');
      var key=(r.party+'|'+r.title).toLowerCase();
      if(r.party&&seen[key]) flags.push('duplicate party + title listed twice: '+label);
      seen[key]=true;
      [['signed',r.signed,r.signedT],['starts',r.starts,r.startsT],['ends',r.ends,r.endsT]]
        .forEach(function(d){
          if(d[1]&&d[2]==null){ valid=false;
            flags.push(d[0]+' date is not valid YYYY-MM-DD for: '+label); } });
      if(r.startsT!=null&&r.endsT!=null&&r.endsT<r.startsT)
        flags.push('ends date is before the starts date for: '+label);
      if(r.signedT!=null&&r.endsT!=null&&r.signedT>r.endsT)
        flags.push('signed date is after the ends date for: '+label);
      if(r.noticeRaw&&r.noticeDays==null){ valid=false;
        flags.push('notice days is not a number for: '+label); }
      if(r.noticeDays!=null&&r.noticeDays<0){ valid=false;
        flags.push('notice days cannot be negative for: '+label); }
      if(r.valueRaw&&r.value==null){ valid=false;
        flags.push('value is not a number for: '+label); }
      if(r.value!=null&&r.value<0){ valid=false;
        flags.push('value cannot be negative for: '+label); }
      r.autoRenew=(r.autoRaw==='yes');
      if(r.autoRaw&&!/^(yes|no)$/.test(r.autoRaw))
        flags.push('auto-renew not written as yes or no for: '+label);
      r.critical=(r.criticalRaw==='yes');
      if(r.criticalRaw&&!/^(yes|no)$/.test(r.criticalRaw))
        flags.push('critical not written as yes or no for: '+label);
      var statusKnown=/^(active|ended|cancelled|draft)$/.test(r.statusRaw);
      if(!statusKnown) flags.push('status not written as active/ended/cancelled/draft for: '+label);
      r.noticeT=(r.endsT!=null&&r.noticeDays!=null)?
        r.endsT-Math.round(r.noticeDays)*86400000:null;
      r.noticeDate=(r.noticeT!=null)?fmtDate(r.noticeT):'';
      r.daysToNotice=(r.noticeT!=null&&asOfT!=null)?
        Math.round((r.noticeT-asOfT)/86400000):null;
      r.daysToEnd=(r.endsT!=null&&asOfT!=null)?
        Math.round((r.endsT-asOfT)/86400000):null;
      if(r.statusRaw==='ended') r.status='ended';
      else if(r.statusRaw==='cancelled') r.status='cancelled';
      else if(r.statusRaw==='draft') r.status='draft';
      else if(!statusKnown||r.endsT==null||asOfT==null) r.status='unknown';
      else if(r.daysToEnd<0) r.status='expired';
      else if(r.daysToNotice!=null&&r.daysToNotice<0) r.status='notice-overdue';
      else if((r.daysToNotice!=null&&r.daysToNotice<=windowDays)||
              r.daysToEnd<=windowDays) r.status='notice-due-soon';
      else r.status='active';
      if(r.status==='notice-overdue') flags.push(
        (r.autoRenew?'AUTO-RENEW RISK — NOTICE DEADLINE PASSED: ':'NOTICE DEADLINE PASSED: ')+
        label+' — notice was due '+r.noticeDate+' ('+(-r.daysToNotice)+
        ' day(s) ago), ends '+r.ends+
        (r.autoRenew?'; on your own entry it auto-renews unless the paper says otherwise':
          '; check the paper for what happens now'));
      if(r.status==='expired') flags.push(
        (r.critical?'CRITICAL EXPIRED: ':'EXPIRED but still marked active: ')+
        label+' — ended '+r.ends+', '+(-r.daysToEnd)+
        ' day(s) ago; renew, replace or mark ended honestly');
      if(r.status==='unknown') flags.push(
        'UNKNOWN — no usable status or ends date to judge: '+label);
      if(r.status==='notice-due-soon') flags.push(
        'NOTICE/END SOON: '+label+
        (r.noticeDate?' — notice due '+r.noticeDate+
          (r.daysToNotice!=null?' ('+r.daysToNotice+' day(s) from as-of)':''):'')+
        ', ends '+r.ends+
        (r.autoRenew?', auto-renews on your entry':'')+
        (r.critical?', marked critical':''));
      if(r.status==='draft') flags.push(
        'DRAFT not signed yet on your record: '+label+
        ' — do not rely on it until the paper is signed');
    });
    var rank={'notice-overdue':0,expired:1,unknown:2,'notice-due-soon':3,
      active:4,draft:5,ended:6,cancelled:7};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((b.critical?1:0)-(a.critical?1:0))||
        ((a.daysToNotice==null?Infinity:a.daysToNotice)-
         (b.daysToNotice==null?Infinity:b.daysToNotice))||
        a.party.localeCompare(b.party); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var noticeOverdue=count('notice-overdue'), expired=count('expired'),
        unknown=count('unknown'), dueSoon=count('notice-due-soon'),
        active=count('active'), draft=count('draft'),
        ended=count('ended'), cancelled=count('cancelled');
    var autoRisk=items.filter(function(r){
      return r.status==='notice-overdue'&&r.autoRenew; }).length;
    function sumVal(list){ return r2(list.reduce(function(s,r){
      return s+(r.value||0);},0)); }
    var activeValue=sumVal(items.filter(function(r){
      return r.status==='active'||r.status==='notice-due-soon'||
             r.status==='notice-overdue'; }));
    var dueValue=sumVal(items.filter(function(r){
      return r.status==='notice-due-soon'||r.status==='notice-overdue'; }));
    var expiredValue=sumVal(items.filter(function(r){
      return r.status==='expired'; }));
    var gate=[!!project,items.length>0,valid&&items.length>0&&asOfT!=null,
      noticeOverdue===0&&expired===0&&items.length>0,
      unknown===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — CONTRACTS & AGREEMENTS PLAN (your entries, built on this device)',
      'Free to use. This does not send, sign, renew or cancel',
      'anything and is not legal advice. Deadlines come only',
      'from the dates and notice days you typed — the signed',
      'paper wins, including how notice must be given.','',
      'BUSINESS / SHOP / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOfT==null?'not valid yet':asOf)+
        '  ·  DUE-WITHIN WINDOW: '+windowDays+' day(s)',
      'CONTRACTS CURRENT: '+(ready?'yes — no notice deadline passed, nothing expired or unknown':
        'NOT CURRENT — clear the notice/expired/unknown flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  contracts '+items.length+' · notice overdue '+noticeOverdue+
        ' (auto-renew risk '+autoRisk+') · expired '+expired+
        ' · notice/end soon '+dueSoon+' · active '+active+
        ' · draft '+draft+' · ended '+ended+' · cancelled '+cancelled+
        ' · unknown '+unknown,
      'VALUE UNDER ACTIVE AGREEMENTS (your figures): '+money(activeValue)+
        '  ·  NOTICE DUE/OVERDUE: '+money(dueValue)+
        '  ·  EXPIRED: '+money(expiredValue),
      '','CONTRACTS, NOTICE DEADLINES FIRST (CRITICAL FIRST)'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.party||'?')+
        (r.title?' · '+r.title:'')+
        (r.ref?' · ref '+r.ref:'')+
        (r.value!=null?' · '+money(r.value):'')+
        (r.critical?' · critical':'')+
        (r.autoRenew?' · auto-renews':'')+
        (r.signed?' · signed '+r.signed:'')+
        (r.starts?' · starts '+r.starts:'')+
        (r.ends?' · ends '+r.ends+
          (r.daysToEnd!=null&&(r.status==='active'||r.status==='notice-due-soon'||
            r.status==='notice-overdue'||r.status==='expired')?
            ' ('+(r.daysToEnd<0?(-r.daysToEnd)+' day(s) ago':
              r.daysToEnd+' day(s) from as-of')+')':''):'')+
        (r.noticeDate?' · notice due '+r.noticeDate:''));
    });
    else L.push('  (add one contract per line: party | title/type | ref | signed | starts | ends | notice days | auto-renew | value | status | critical)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: permits & licences tracker, warranty',
      '& guarantee tracker, bills & payments-due tracker.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['party,title,ref,signed,starts,ends,notice_days,notice_due,auto_renew,value,status,critical,computed_status']
      .concat(sorted.map(function(r){
        return [r.party,r.title,r.ref,r.signed,r.starts,r.ends,
          r.noticeDays==null?'':r.noticeDays,r.noticeDate,
          r.autoRenew?'yes':'no',r.value==null?'':r.value,
          r.statusRaw,r.critical?'yes':'no',r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items,
      noticeOverdue:noticeOverdue, autoRisk:autoRisk,
      expired:expired, dueSoon:dueSoon, active:active,
      draft:draft, ended:ended, cancelled:cancelled,
      unknown:unknown, activeValue:activeValue,
      dueValue:dueValue, expiredValue:expiredValue,
      score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 22:12: service menu & price list
     builder. Estimate/invoice priced one job, but nothing
     built the published menu every occupation/product
     website needs: each line name | kind
     service/product/package/add-on | category | price
     (or the word quote) | unit | duration minutes |
     what is included | status active/paused/draft/retired
     | featured yes/no. Problems first, then featured
     active, active by category, paused, draft, retired.
     Publish-ready gate stays closed while any active line
     is incomplete or anything is unknown. Your prices
     only: this publishes nothing, takes no booking or
     payment, invents no market price, and tax, licensing
     and consumer rules where you trade still apply. */
  function planServiceMenu(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    function r2(n){ return Math.round(n*100)/100; }
    var effective=clip(input.effective,40);
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { name:clip(p[0]||'',160),
          kindRaw:clip(p[1]||'',40).toLowerCase(),
          category:clip(p[2]||'',80),
          priceRaw:clip(p[3]||'',40),
          unit:clip(p[4]||'',40),
          durationRaw:clip(p[5]||'',40), duration:num(p[5]),
          includes:clip(p[6]||'',300),
          statusRaw:clip(p[7]||'',40).toLowerCase(),
          featuredRaw:clip(p[8]||'',20).toLowerCase() };
      });
    if(!project) flags.push('business, shop or place not named — write whose menu this is');
    if(!effective) flags.push('no effective / prices-as-of date written — date the menu so old prices are not mistaken for current ones');
    if(!items.length) flags.push('no menu lines listed — one per line: name | kind service/product/package/add-on | category | price or quote | unit | duration minutes | what is included | status active/paused/draft/retired | featured yes/no');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.name||'?')+'"';
      if(!r.name){ valid=false; flags.push('name is missing on a line — name the service or product'); }
      var kindKnown=/^(service|product|package|add-on)$/.test(r.kindRaw);
      if(!kindKnown) flags.push('kind not written as service/product/package/add-on for: '+label);
      r.kind=kindKnown?r.kindRaw:'unknown';
      if(!r.category) flags.push('no category written for: '+label);
      var key=(r.name+'|'+r.category).toLowerCase();
      if(r.name&&seen[key]) flags.push('duplicate name + category listed twice: '+label);
      seen[key]=true;
      r.quoteOnly=/^quote$/i.test(r.priceRaw);
      r.price=r.quoteOnly?null:num(r.priceRaw);
      if(r.priceRaw&&!r.quoteOnly&&r.price==null){ valid=false;
        flags.push('price is not a number or the word quote for: '+label); }
      if(r.price!=null&&r.price<0){ valid=false;
        flags.push('price cannot be negative for: '+label); }
      if(r.price===0) flags.push('price is zero for: '+label+' — free on purpose, or a missing price?');
      if(!r.unit) flags.push('no unit written for: '+label+' — per what: each, hour, day, job, session?');
      if(r.durationRaw&&r.duration==null){ valid=false;
        flags.push('duration minutes is not a number for: '+label); }
      if(r.duration!=null&&r.duration<0){ valid=false;
        flags.push('duration minutes cannot be negative for: '+label); }
      if(!r.includes) flags.push('nothing written for what is included for: '+label);
      var statusKnown=/^(active|paused|draft|retired)$/.test(r.statusRaw);
      if(!statusKnown) flags.push('status not written as active/paused/draft/retired for: '+label);
      r.featured=(r.featuredRaw==='yes');
      if(r.featuredRaw&&!/^(yes|no)$/.test(r.featuredRaw))
        flags.push('featured not written as yes or no for: '+label);
      var incomplete=!r.name||!kindKnown||!r.category||!r.unit||!r.includes||
        (!r.quoteOnly&&r.price==null);
      if(!statusKnown) r.status='unknown';
      else if(r.statusRaw==='active'&&incomplete) r.status='incomplete';
      else r.status=r.statusRaw;
      if(r.status==='unknown') flags.push('UNKNOWN — no usable status to judge: '+label);
      if(r.status==='incomplete') flags.push(
        'INCOMPLETE active line, not publish-ready: '+label+
        ' — fill kind, category, price or quote, unit and what is included');
      if(r.quoteOnly&&r.status==='active') flags.push(
        'QUOTE-ONLY (no published price): '+label+
        ' — say how a quote is got, in what is included');
      if(r.featured&&r.status!=='active') flags.push(
        'FEATURED but not active: '+label+' — featured only makes sense on a published line');
      if(r.status==='draft') flags.push('DRAFT not published yet: '+label);
      if(r.status==='paused') flags.push('PAUSED, not currently offered: '+label);
    });
    var rank={unknown:0,incomplete:1,active:2,paused:3,draft:4,retired:5};
    var sorted=items.slice().sort(function(a,b){
      return (rank[a.status]-rank[b.status])||
        ((b.featured?1:0)-(a.featured?1:0))||
        a.category.localeCompare(b.category)||
        a.name.localeCompare(b.name); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var active=count('active'), paused=count('paused'), draft=count('draft'),
        retired=count('retired'), unknown=count('unknown'),
        incomplete=count('incomplete');
    var featured=items.filter(function(r){
      return r.status==='active'&&r.featured; }).length;
    var quoteOnly=items.filter(function(r){
      return r.status==='active'&&r.quoteOnly; }).length;
    var priced=items.filter(function(r){
      return r.status==='active'&&r.price!=null; });
    var oneEach=r2(priced.reduce(function(s,r){return s+r.price;},0));
    var avg=priced.length?r2(oneEach/priced.length):0;
    var lo=priced.length?Math.min.apply(null,priced.map(function(r){return r.price;})):0;
    var hi=priced.length?Math.max.apply(null,priced.map(function(r){return r.price;})):0;
    var totalMins=items.filter(function(r){return r.status==='active';})
      .reduce(function(s,r){return s+(r.duration||0);},0);
    var cats={};
    items.forEach(function(r){ if(r.category) cats[r.category.toLowerCase()]=1; });
    var categories=Object.keys(cats).length;
    var gate=[!!project,!!effective,items.length>0&&valid,
      active>0,unknown===0&&incomplete===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — SERVICE MENU & PRICE LIST (your entries, built on this device)',
      'Free to use. This publishes nothing, takes no booking',
      'or payment, and invents no market price — every price',
      'is yours. Tax, licensing and consumer rules where you',
      'trade still apply; check them officially.','',
      'BUSINESS / SHOP / PLACE: '+(project||'not named yet')+
        '  ·  PRICES AS OF: '+(effective||'not dated yet'),
      'PUBLISH-READY: '+(ready?'yes — every active line is complete':
        'NOT READY — clear the unknown/incomplete flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  lines '+items.length+' · active '+active+
        ' (featured '+featured+', quote-only '+quoteOnly+')'+
        ' · paused '+paused+' · draft '+draft+' · retired '+retired+
        ' · incomplete '+incomplete+' · unknown '+unknown+
        ' · categories '+categories,
      'ACTIVE PRICES (yours): one of each priced line '+money(oneEach)+
        '  ·  average '+money(avg)+'  ·  range '+money(lo)+'–'+money(hi)+
        '  ·  listed duration, active lines: '+totalMins+' minute(s)',
      '','MENU, PROBLEMS FIRST THEN FEATURED ACTIVE'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.name||'?')+
        (r.featured&&r.status==='active'?' ★':'')+
        (r.kind!=='unknown'?' · '+r.kind:'')+
        (r.category?' · '+r.category:'')+
        ' · '+(r.quoteOnly?'quote':(r.price!=null?money(r.price):'no price'))+
        (r.unit?' / '+r.unit:'')+
        (r.duration!=null?' · '+r.duration+' min':'')+
        (r.includes?' · includes: '+r.includes:''));
    });
    else L.push('  (add one line per offering: name | kind | category | price or quote | unit | duration minutes | what is included | status | featured)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: estimate & invoice builder, customer',
      'leads & follow-up pipeline, contracts & agreements tracker.',
      'By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['name,kind,category,price,unit,duration_minutes,includes,status,featured,computed_status']
      .concat(sorted.map(function(r){
        return [r.name,r.kind,r.category,
          r.quoteOnly?'quote':(r.price==null?'':r.price),r.unit,
          r.duration==null?'':r.duration,r.includes,r.statusRaw,
          r.featured?'yes':'no',r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, active:active,
      paused:paused, draft:draft, retired:retired,
      unknown:unknown, incomplete:incomplete, featured:featured,
      quoteOnly:quoteOnly, categories:categories, oneEach:oneEach,
      avg:avg, lo:lo, hi:hi, totalMins:totalMins,
      score:score, ready:ready, flags:flags,
      text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-29 23:12: appointment & booking diary.
     Schedule planner dated task sessions and roster covered
     staff shifts, but nothing held the client bookings
     every occupation service runs on: each line client |
     service | date | start HH:MM | duration minutes |
     status booked/confirmed/completed/cancelled/no-show |
     price | deposit paid | where/how. Unknown first, then
     double-booked overlaps, still-open past appointments,
     unconfirmed within your window, upcoming, then closed.
     Diary-ready gate stays closed while anything is
     unknown, double-booked, past-due or unconfirmed-soon.
     Your entries only: this books, confirms, reminds and
     charges nobody, and contact details stay on device. */
  function planAppointments(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function num(v){
      if(v==null||String(v).trim()==='') return null;
      var n=Number(String(v).replace(/[$,]/g,''));
      return isFinite(n)?n:null;
    }
    function money(n){ return '$'+n.toFixed(2); }
    function r2(n){ return Math.round(n*100)/100; }
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function parseTime(v){
      var m=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(v||'').trim());
      return m?(+m[1])*60+(+m[2]):null;
    }
    function hhmm(mins){
      mins=((mins%1440)+1440)%1440;
      var h=Math.floor(mins/60), m=mins%60;
      return (h<10?'0':'')+h+':'+(m<10?'0':'')+m;
    }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var win=parseInt(input.windowDays,10);
    if(!isFinite(win)||win<0) win=2;
    if(win>365) win=365;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { client:clip(p[0]||'',120), service:clip(p[1]||'',160),
          date:clip(p[2]||'',40), start:clip(p[3]||'',20),
          durationRaw:clip(p[4]||'',40), duration:num(p[4]),
          statusRaw:clip(p[5]||'',40).toLowerCase(),
          price:num(p[6]), priceRaw:clip(p[6]||'',40),
          deposit:num(p[7])||0, depositRaw:clip(p[7]||'',40),
          where:clip(p[8]||'',160) };
      });
    if(!project) flags.push('business, shop or place not named — write whose diary this is');
    if(asOfT==null) flags.push('no usable as-of date (YYYY-MM-DD) — past and unconfirmed-soon cannot be judged');
    if(!items.length) flags.push('no appointments listed — one per line: client | service | date YYYY-MM-DD | start HH:MM | duration minutes | status booked/confirmed/completed/cancelled/no-show | price | deposit paid | where/how');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.client||'?')+(r.service?' — '+r.service:'')+'"';
      r.label=label;
      if(!r.client){ valid=false; flags.push('client is missing on a line — name who the appointment is with'); }
      if(!r.service) flags.push('no service written for: '+label);
      r.dateT=parseDate(r.date);
      if(r.dateT==null) flags.push('date is not a real YYYY-MM-DD date for: '+label);
      r.startMin=parseTime(r.start);
      if(r.startMin==null) flags.push('start is not a 24-hour HH:MM time for: '+label);
      if(r.durationRaw&&r.duration==null){ valid=false;
        flags.push('duration minutes is not a number for: '+label); }
      if(r.duration!=null&&r.duration<=0){ valid=false;
        flags.push('duration minutes must be more than zero for: '+label); }
      if(!r.durationRaw) flags.push('no duration minutes written for: '+label+' — overlaps cannot be checked without it');
      var statusKnown=/^(booked|confirmed|completed|cancelled|no-show)$/.test(r.statusRaw);
      if(!statusKnown) flags.push('status not written as booked/confirmed/completed/cancelled/no-show for: '+label);
      if(r.priceRaw&&r.price==null){ valid=false;
        flags.push('price is not a number for: '+label); }
      if(r.price!=null&&r.price<0){ valid=false;
        flags.push('price cannot be negative for: '+label); }
      if(r.depositRaw&&num(r.depositRaw)==null){ valid=false;
        flags.push('deposit paid is not a number for: '+label); }
      if(r.deposit<0){ valid=false;
        flags.push('deposit paid cannot be negative for: '+label); }
      if(r.price!=null&&r.deposit>r.price) flags.push(
        'deposit paid is more than the price for: '+label+' — check the figures');
      if(!r.where) flags.push('no where/how written for: '+label+' — place, phone or video?');
      var key=(r.client+'|'+r.date+'|'+r.start).toLowerCase();
      if(r.client&&seen[key]) flags.push('same client, date and start listed twice: '+label);
      seen[key]=true;
      r.active=(r.statusRaw==='booked'||r.statusRaw==='confirmed');
      r.usable=statusKnown&&r.dateT!=null&&r.startMin!=null&&
        r.duration!=null&&r.duration>0;
      r.days=(asOfT!=null&&r.dateT!=null)?
        Math.round((r.dateT-asOfT)/86400000):null;
      r.endMin=(r.startMin!=null&&r.duration!=null)?r.startMin+r.duration:null;
      r.overlap=false;
    });
    for(var i=0;i<items.length;i++) for(var j=i+1;j<items.length;j++){
      var a=items[i], b=items[j];
      if(a.usable&&b.usable&&a.active&&b.active&&a.dateT===b.dateT&&
         a.startMin<b.endMin&&b.startMin<a.endMin){
        a.overlap=b.overlap=true;
        flags.push('DOUBLE-BOOKED overlap on '+a.date+': '+a.label+
          ' '+hhmm(a.startMin)+'–'+hhmm(a.endMin)+' clashes with '+
          b.label+' '+hhmm(b.startMin)+'–'+hhmm(b.endMin));
      }
    }
    items.forEach(function(r){
      if(!r.usable) r.status='unknown';
      else if(!r.active) r.status=r.statusRaw;
      else if(r.overlap) r.status='overlap';
      else if(r.days!=null&&r.days<0) r.status='past-due';
      else if(r.statusRaw==='booked'&&r.days!=null&&r.days<=win)
        r.status='unconfirmed-soon';
      else r.status='upcoming';
      if(r.status==='unknown') flags.push('UNKNOWN — no usable date, start, duration or status to judge: '+r.label);
      if(r.status==='past-due') flags.push(
        'PAST-DUE still open ('+(-r.days)+' day(s) ago, never closed): '+r.label+
        ' — mark completed, cancelled or no-show');
      if(r.status==='unconfirmed-soon') flags.push(
        'UNCONFIRMED within '+win+' day(s) ('+(r.days===0?'today':'in '+r.days+' day(s)')+'): '+r.label+
        ' — confirm with the client yourself; this page messages nobody');
      if(r.status==='no-show') flags.push('NO-SHOW recorded: '+r.label);
      if(r.status==='cancelled'&&r.deposit>0) flags.push(
        'CANCELLED with deposit held '+money(r.deposit)+': '+r.label+
        ' — refund or rebook per your stated policy');
    });
    var rank={unknown:0,overlap:1,'past-due':2,'unconfirmed-soon':3,
      upcoming:4,completed:5,'no-show':6,cancelled:7};
    var sorted=items.slice().sort(function(x,y){
      return (rank[x.status]-rank[y.status])||
        ((x.dateT==null?9e15:x.dateT)-(y.dateT==null?9e15:y.dateT))||
        ((x.startMin==null?9999:x.startMin)-(y.startMin==null?9999:y.startMin))||
        x.client.localeCompare(y.client); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var unknown=count('unknown'), overlap=count('overlap'),
        pastDue=count('past-due'), unconfirmed=count('unconfirmed-soon'),
        upcoming=count('upcoming'), completed=count('completed'),
        noShow=count('no-show'), cancelled=count('cancelled');
    var today=items.filter(function(r){
      return r.active&&r.usable&&r.days===0; }).length;
    var future=items.filter(function(r){
      return r.active&&r.usable&&r.days!=null&&r.days>=0; });
    var upcomingValue=r2(future.reduce(function(s,r){return s+(r.price||0);},0));
    var depositsHeld=r2(future.reduce(function(s,r){return s+r.deposit;},0));
    var balanceDue=r2(upcomingValue-depositsHeld);
    var upcomingMins=future.reduce(function(s,r){return s+r.duration;},0);
    var completedValue=r2(items.filter(function(r){return r.status==='completed';})
      .reduce(function(s,r){return s+(r.price||0);},0));
    var closed=completed+noShow;
    var noShowRate=closed?Math.round(noShow/closed*1000)/10:0;
    var gate=[!!project,asOfT!=null,items.length>0&&valid,
      unknown===0&&items.length>0,overlap===0&&pastDue===0&&unconfirmed===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — APPOINTMENT & BOOKING DIARY (your entries, built on this device)',
      'Free to use. This books, confirms, reminds and charges',
      'nobody — every entry is yours, and client details you',
      'type stay on this device and in downloads you make,',
      'so guard them.','',
      'BUSINESS / SHOP / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOf||'not dated yet')+
        '  ·  CONFIRM WITHIN: '+win+' day(s)',
      'DIARY-READY: '+(ready?'yes — nothing unknown, double-booked, past-due or unconfirmed-soon':
        'NOT READY — clear the flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  appointments '+items.length+' · today '+today+
        ' · upcoming '+upcoming+' · unconfirmed-soon '+unconfirmed+
        ' · overlap '+overlap+' · past-due '+pastDue+
        ' · unknown '+unknown+' · completed '+completed+
        ' · no-show '+noShow+' · cancelled '+cancelled,
      'UPCOMING (today on, your figures): value '+money(upcomingValue)+
        '  ·  deposits held '+money(depositsHeld)+
        '  ·  balance due '+money(balanceDue)+
        '  ·  booked time '+upcomingMins+' minute(s)',
      'CLOSED: completed value '+money(completedValue)+
        '  ·  no-show rate '+noShowRate+'% of completed + no-show ('+
        noShow+'/'+closed+')',
      '','DIARY, PROBLEMS FIRST THEN UPCOMING'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.date||'?')+
        ' '+(r.startMin!=null?hhmm(r.startMin):'?')+
        (r.endMin!=null?'–'+hhmm(r.endMin):'')+
        ' · '+(r.client||'?')+(r.service?' — '+r.service:'')+
        (r.price!=null?' · '+money(r.price):'')+
        (r.deposit?' · deposit '+money(r.deposit):'')+
        (r.where?' · '+r.where:''));
    });
    else L.push('  (add one line per appointment: client | service | date | start | duration minutes | status | price | deposit paid | where/how)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: service menu & price list builder,',
      'customer leads & follow-up pipeline, crew roster and',
      'shift coverage planner. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['client,service,date,start,duration_minutes,status,price,deposit_paid,where_how,computed_status']
      .concat(sorted.map(function(r){
        return [r.client,r.service,r.date,r.start,
          r.duration==null?'':r.duration,r.statusRaw,
          r.price==null?'':r.price,r.deposit,r.where,r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, unknown:unknown,
      overlap:overlap, pastDue:pastDue, unconfirmed:unconfirmed,
      upcoming:upcoming, completed:completed, noShow:noShow,
      cancelled:cancelled, today:today, upcomingValue:upcomingValue,
      depositsHeld:depositsHeld, balanceDue:balanceDue,
      upcomingMins:upcomingMins, completedValue:completedValue,
      noShowRate:noShowRate, score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-30 00:12: customer reviews & feedback
     tracker. The diary holds bookings and leads hold
     prospects, but nothing held the reviews every
     occupation service is judged by: each line source |
     reviewer | date | rating 1-5 or blank | service/job
     ref | text summary | sentiment positive/neutral/
     negative or blank (derived from rating) | status
     new/responded/resolved/escalated/flagged | response
     date | follow-up owner. Unknown first, then
     unresponded negative oldest first with overdue past
     your respond-within window called out, unresponded,
     escalated/flagged, then responded/resolved.
     Reviews-current gate stays closed while any negative
     review is unresponded overdue, any escalated/flagged
     review is unresolved, or anything is unknown/invalid.
     Your entries only: this posts, replies, messages and
     removes nothing, fetches no platform rating, and
     reviewer details stay on device. Never fake reviews. */
  function planReviews(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function r1(n){ return Math.round(n*10)/10; }
    function r2(n){ return Math.round(n*100)/100; }
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var win=parseInt(input.windowDays,10);
    if(!isFinite(win)||win<0) win=3;
    if(win>365) win=365;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { source:clip(p[0]||'',120), reviewer:clip(p[1]||'',120),
          date:clip(p[2]||'',40), ratingRaw:clip(p[3]||'',20),
          service:clip(p[4]||'',160), summary:clip(p[5]||'',300),
          sentimentRaw:clip(p[6]||'',40).toLowerCase(),
          statusRaw:clip(p[7]||'',40).toLowerCase(),
          responseDate:clip(p[8]||'',40), owner:clip(p[9]||'',120) };
      });
    if(!project) flags.push('business, shop or place not named — write whose reviews these are');
    if(asOfT==null) flags.push('no usable as-of date (YYYY-MM-DD) — overdue cannot be judged');
    if(!items.length) flags.push('no reviews listed — one per line: source/platform | reviewer name/handle | date YYYY-MM-DD | rating 1-5 or blank | service/job ref | text summary | sentiment positive/neutral/negative or blank | status new/responded/resolved/escalated/flagged | response date | follow-up owner');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.reviewer||'?')+(r.source?' on '+r.source:'')+'"';
      r.label=label;
      if(!r.source) flags.push('no source/platform written for: '+label);
      if(!r.reviewer) flags.push('reviewer name/handle is missing on a line — write who left it, as shown');
      r.dateT=parseDate(r.date);
      if(r.dateT==null) flags.push('date is not a real YYYY-MM-DD date for: '+label);
      r.rating=null; r.ratingBad=false;
      if(r.ratingRaw){
        var n=Number(r.ratingRaw);
        if(!isFinite(n)||Math.floor(n)!==n||n<1||n>5){ r.ratingBad=true; valid=false;
          flags.push('rating is not a whole number 1-5 for: '+label); }
        else r.rating=n;
      }
      if(!r.service) flags.push('no service/job ref written for: '+label);
      if(!r.summary) flags.push('no text summary written for: '+label+' — sum it up in your own words');
      r.sentiment=''; r.sentimentBad=false; r.derived=false;
      if(r.sentimentRaw){
        if(/^(positive|neutral|negative)$/.test(r.sentimentRaw)) r.sentiment=r.sentimentRaw;
        else { r.sentimentBad=true; valid=false;
          flags.push('sentiment not written as positive/neutral/negative for: '+label); }
      } else if(r.rating!=null){
        r.sentiment=r.rating>=4?'positive':(r.rating===3?'neutral':'negative');
        r.derived=true;
      } else flags.push('no sentiment and no rating to derive it from for: '+label+' — classify it yourself');
      var statusKnown=/^(new|responded|resolved|escalated|flagged)$/.test(r.statusRaw);
      if(!statusKnown) flags.push('status not written as new/responded/resolved/escalated/flagged for: '+label);
      r.responseT=r.responseDate?parseDate(r.responseDate):null;
      if(r.responseDate&&r.responseT==null){ valid=false;
        flags.push('response date is not a real YYYY-MM-DD date for: '+label); }
      if(r.responseT!=null&&r.dateT!=null&&r.responseT<r.dateT){ valid=false;
        flags.push('response date is before the review date for: '+label+' — check the dates'); }
      if((r.statusRaw==='responded'||r.statusRaw==='resolved')&&!r.responseDate)
        flags.push('marked '+r.statusRaw+' but no response date written for: '+label);
      if(r.responseDate&&(r.statusRaw==='new'||r.statusRaw==='escalated'||r.statusRaw==='flagged'))
        flags.push('response date written but status is still '+r.statusRaw+' for: '+label+' — update the status if you replied');
      var key=(r.source+'|'+r.reviewer+'|'+r.date).toLowerCase();
      if(r.reviewer&&seen[key]) flags.push('same source, reviewer and date listed twice: '+label);
      seen[key]=true;
      r.ageDays=(asOfT!=null&&r.dateT!=null)?
        Math.round((asOfT-r.dateT)/86400000):null;
      if(r.ageDays!=null&&r.ageDays<0)
        flags.push('review date is after the as-of date for: '+label+' — check the dates');
      r.responseDays=(r.responseT!=null&&r.dateT!=null&&r.responseT>=r.dateT)?
        Math.round((r.responseT-r.dateT)/86400000):null;
      r.usable=statusKnown&&r.dateT!=null&&!r.ratingBad&&
        !r.sentimentBad&&!!r.sentiment;
      r.overdue=r.usable&&r.statusRaw==='new'&&r.ageDays!=null&&r.ageDays>win;
      if(!r.owner&&(r.statusRaw==='escalated'||r.statusRaw==='flagged'||
          (r.statusRaw==='new'&&r.sentiment==='negative')))
        flags.push('no follow-up owner written for: '+label+' — name who owns the reply');
    });
    items.forEach(function(r){
      if(!r.usable) r.status='unknown';
      else if(r.statusRaw==='new'&&r.sentiment==='negative')
        r.status=r.overdue?'negative-overdue':'negative-unresponded';
      else if(r.statusRaw==='new') r.status=r.overdue?'unresponded-overdue':'unresponded';
      else r.status=r.statusRaw;
      if(r.status==='unknown') flags.push('UNKNOWN — no usable date, rating, sentiment or status to judge: '+r.label);
      if(r.status==='negative-overdue') flags.push(
        'NEGATIVE UNRESPONDED OVERDUE ('+r.ageDays+' day(s) old, past your '+
        win+'-day respond window): '+r.label+
        ' — reply yourself on the platform; this page posts nothing');
      else if(r.status==='negative-unresponded') flags.push(
        'NEGATIVE UNRESPONDED ('+r.ageDays+' day(s) old): '+r.label+
        ' — reply yourself on the platform; this page posts nothing');
      if(r.status==='unresponded-overdue') flags.push(
        'UNRESPONDED OVERDUE ('+r.ageDays+' day(s) old, past your '+
        win+'-day respond window): '+r.label);
      if(r.status==='escalated') flags.push('ESCALATED, still unresolved: '+r.label+
        (r.owner?' — owner '+r.owner:''));
      if(r.status==='flagged') flags.push('FLAGGED, still unresolved: '+r.label+
        ' — report it through the platform yourself if it breaks their rules; never fake reviews in return');
    });
    var rank={unknown:0,'negative-overdue':1,'negative-unresponded':2,
      'unresponded-overdue':3,unresponded:4,escalated:5,flagged:6,
      responded:7,resolved:8};
    var sorted=items.slice().sort(function(x,y){
      return (rank[x.status]-rank[y.status])||
        ((x.dateT==null?9e15:x.dateT)-(y.dateT==null?9e15:y.dateT))||
        x.reviewer.localeCompare(y.reviewer); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    function rawCount(st){ return items.filter(function(r){return r.statusRaw===st;}).length; }
    var unknown=count('unknown'),
        negativeOverdue=count('negative-overdue'),
        negativeUnresponded=count('negative-unresponded'),
        overdueUnresponded=items.filter(function(r){return r.overdue;}).length,
        escalated=count('escalated'), flagged=count('flagged'),
        responded=count('responded'), resolved=count('resolved');
    var byStatus={ 'new':rawCount('new'), responded:rawCount('responded'),
      resolved:rawCount('resolved'), escalated:rawCount('escalated'),
      flagged:rawCount('flagged') };
    var bySentiment={ positive:0, neutral:0, negative:0, unknown:0 };
    var bySource={};
    var distribution={ '1':0,'2':0,'3':0,'4':0,'5':0 };
    var rated=items.filter(function(r){return r.rating!=null;});
    items.forEach(function(r){
      bySentiment[r.sentiment||'unknown']++;
      var src=r.source||'(no source)';
      bySource[src]=(bySource[src]||0)+1;
      if(r.rating!=null) distribution[String(r.rating)]++;
    });
    var averageRating=rated.length?
      r2(rated.reduce(function(s,r){return s+r.rating;},0)/rated.length):null;
    var answered=responded+resolved;
    var responseRate=items.length?r1(answered/items.length*100):0;
    var timed=items.filter(function(r){return r.responseDays!=null;});
    var avgResponseDays=timed.length?
      r1(timed.reduce(function(s,r){return s+r.responseDays;},0)/timed.length):null;
    var gate=[!!project,asOfT!=null,items.length>0&&valid,
      unknown===0&&items.length>0,
      negativeOverdue===0&&escalated===0&&flagged===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var srcLine=Object.keys(bySource).sort().map(function(k){
      return k+' '+bySource[k]; }).join(' · ')||'none yet';
    var L=[job.title+' — CUSTOMER REVIEWS & FEEDBACK TRACKER (your entries, built on this device)',
      'Free to use. This posts, replies, messages and removes',
      'nothing, and fetches no platform rating — every entry is',
      'yours, and reviewer details you type stay on this device',
      'and in downloads you make, so guard them. Never post or',
      'solicit fake reviews: follow platform rules and consumer',
      'law, and verify officially.','',
      'BUSINESS / SHOP / PLACE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOf||'not dated yet')+
        '  ·  RESPOND WITHIN: '+win+' day(s)',
      'REVIEWS-CURRENT: '+(ready?'yes — no negative review unresponded overdue, nothing escalated/flagged unresolved or unknown':
        'NOT CURRENT — clear the flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  reviews '+items.length+' · unknown '+unknown+
        ' · negative-overdue '+negativeOverdue+
        ' · negative-unresponded '+negativeUnresponded+
        ' · overdue-unresponded '+overdueUnresponded+
        ' · escalated '+escalated+' · flagged '+flagged+
        ' · responded '+responded+' · resolved '+resolved,
      'BY STATUS (yours): new '+byStatus['new']+
        ' · responded '+byStatus.responded+
        ' · resolved '+byStatus.resolved+
        ' · escalated '+byStatus.escalated+
        ' · flagged '+byStatus.flagged,
      'BY SENTIMENT: positive '+bySentiment.positive+
        ' · neutral '+bySentiment.neutral+
        ' · negative '+bySentiment.negative+
        ' · unknown '+bySentiment.unknown+
        '  (blank sentiment derived from rating: 4-5 positive, 3 neutral, 1-2 negative)',
      'BY SOURCE: '+srcLine,
      'RATING (entered ratings only, nothing fetched): average '+
        (averageRating==null?'not rated yet':averageRating+' of 5')+
        ' from '+rated.length+' rated review(s)'+
        '  ·  distribution 5★ '+distribution['5']+
        ' · 4★ '+distribution['4']+' · 3★ '+distribution['3']+
        ' · 2★ '+distribution['2']+' · 1★ '+distribution['1'],
      'RESPONSES: response rate '+responseRate+'% ('+answered+'/'+
        items.length+' responded or resolved)'+
        '  ·  average days to respond '+
        (avgResponseDays==null?'not dated yet':avgResponseDays+' day(s)')+
        ' from '+timed.length+' dated response(s)',
      '','REVIEWS, PROBLEMS FIRST THEN ANSWERED'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.date||'?')+
        ' · '+(r.reviewer||'?')+(r.source?' on '+r.source:'')+
        (r.rating!=null?' · '+r.rating+'/5':' · unrated')+
        (r.sentiment?' · '+r.sentiment+(r.derived?' (derived)':''):'')+
        (r.service?' · '+r.service:'')+
        (r.summary?' — '+r.summary:'')+
        (r.responseDate?' · responded '+r.responseDate:'')+
        (r.owner?' · owner '+r.owner:''));
    });
    else L.push('  (add one line per review: source/platform | reviewer | date | rating 1-5 or blank | service/job ref | text summary | sentiment or blank | status | response date | follow-up owner)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: appointment & booking diary,',
      'service menu & price list builder, customer leads &',
      'follow-up pipeline. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['source,reviewer,date,rating,service_ref,text_summary,sentiment,status,response_date,follow_up_owner,computed_status']
      .concat(sorted.map(function(r){
        return [r.source,r.reviewer,r.date,
          r.rating==null?'':r.rating,r.service,r.summary,
          r.sentiment,r.statusRaw,r.responseDate,r.owner,r.status]
          .map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, unknown:unknown,
      negativeOverdue:negativeOverdue,
      negativeUnresponded:negativeUnresponded,
      overdueUnresponded:overdueUnresponded,
      escalated:escalated, flagged:flagged,
      responded:responded, resolved:resolved,
      byStatus:byStatus, bySentiment:bySentiment, bySource:bySource,
      distribution:distribution, averageRating:averageRating,
      rated:rated.length, responseRate:responseRate,
      avgResponseDays:avgResponseDays, windowDays:win,
      score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-30 01:12: referral & partner tracker.
     Leads hold prospects and reviews hold judgement, but
     nothing held the people who send work either way:
     each line direction in/out | partner/referrer |
     contact-how | client/job ref | service | date
     referred | status new/contacted/quoted/won/lost |
     job value | referral fee amount | fee status
     owed/paid/waived/none | thanked yes/no | next
     follow-up date. Unknown first, then follow-up
     overdue (open past its follow-up date, or still new
     past your window), unthanked won past your window,
     fee still owed, open, then won/lost settled.
     Referrals-current gate stays closed while any
     follow-up is overdue, any won referral is unthanked
     past your window, or anything is unknown/invalid.
     Your entries only: this messages, thanks and pays
     nobody, and contact details stay on device. Disclose
     referral fees where law or platform rules require it;
     some fields ban kickbacks — verify officially. */
  function planReferrals(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function r1(n){ return Math.round(n*10)/10; }
    function r2(n){ return Math.round(n*100)/100; }
    function money(n){ return '$'+r2(n).toLocaleString('en-US',
      {minimumFractionDigits:2,maximumFractionDigits:2}); }
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function parseMoney(v){
      var s=String(v||'').trim().replace(/^\$/,'').replace(/,/g,'');
      if(!s) return null;
      var n=Number(s);
      return isFinite(n)?n:NaN;
    }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var win=parseInt(input.windowDays,10);
    if(!isFinite(win)||win<0) win=7;
    if(win>365) win=365;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { directionRaw:clip(p[0]||'',20).toLowerCase(),
          partner:clip(p[1]||'',120), contact:clip(p[2]||'',160),
          client:clip(p[3]||'',160), service:clip(p[4]||'',160),
          date:clip(p[5]||'',40), statusRaw:clip(p[6]||'',40).toLowerCase(),
          valueRaw:clip(p[7]||'',40), feeRaw:clip(p[8]||'',40),
          feeStatusRaw:clip(p[9]||'',40).toLowerCase(),
          thankedRaw:clip(p[10]||'',20).toLowerCase(),
          followUp:clip(p[11]||'',40) };
      });
    if(!project) flags.push('business, shop or practice not named — write whose referrals these are');
    if(asOfT==null) flags.push('no usable as-of date (YYYY-MM-DD) — overdue cannot be judged');
    if(!items.length) flags.push('no referrals listed — one per line: direction in/out | partner/referrer | contact-how | client/job ref | service | date referred YYYY-MM-DD | status new/contacted/quoted/won/lost | job value | referral fee amount | fee status owed/paid/waived/none | thanked yes/no | next follow-up YYYY-MM-DD');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.partner||'?')+(r.client?' for '+r.client:'')+'"';
      r.label=label;
      r.directionKnown=/^(in|out)$/.test(r.directionRaw);
      if(!r.directionKnown) flags.push('direction not written as in/out for: '+label+' — in = sent to you, out = you sent them');
      if(!r.partner) flags.push('partner/referrer name is missing on a line — write who sent or received it');
      if(!r.contact) flags.push('no contact-how written for: '+label);
      if(!r.client) flags.push('no client/job ref written for: '+label);
      if(!r.service) flags.push('no service written for: '+label);
      r.dateT=parseDate(r.date);
      if(r.dateT==null) flags.push('date referred is not a real YYYY-MM-DD date for: '+label);
      r.statusKnown=/^(new|contacted|quoted|won|lost)$/.test(r.statusRaw);
      if(!r.statusKnown) flags.push('status not written as new/contacted/quoted/won/lost for: '+label);
      r.value=parseMoney(r.valueRaw); r.valueBad=false;
      if(r.valueRaw&&(!isFinite(r.value)||r.value<0)){ r.valueBad=true; valid=false;
        flags.push('job value is not a usable amount for: '+label); r.value=null; }
      r.fee=parseMoney(r.feeRaw); r.feeBad=false;
      if(r.feeRaw&&(!isFinite(r.fee)||r.fee<0)){ r.feeBad=true; valid=false;
        flags.push('referral fee is not a usable amount for: '+label); r.fee=null; }
      r.feeStatusKnown=/^(owed|paid|waived|none)$/.test(r.feeStatusRaw);
      if(!r.feeStatusKnown) flags.push('fee status not written as owed/paid/waived/none for: '+label);
      if(r.fee!=null&&r.fee>0&&r.feeStatusRaw==='none')
        flags.push('fee amount written but fee status is none for: '+label+' — owed, paid or waived?');
      if((r.feeStatusRaw==='owed'||r.feeStatusRaw==='paid')&&!(r.fee>0))
        flags.push('fee status is '+r.feeStatusRaw+' but no fee amount written for: '+label);
      r.thankedKnown=/^(yes|no)$/.test(r.thankedRaw);
      if(!r.thankedKnown) flags.push('thanked not written as yes/no for: '+label);
      r.followT=r.followUp?parseDate(r.followUp):null;
      if(r.followUp&&r.followT==null){ valid=false;
        flags.push('next follow-up is not a real YYYY-MM-DD date for: '+label); }
      if(r.followT!=null&&r.dateT!=null&&r.followT<r.dateT){ valid=false;
        flags.push('next follow-up is before the date referred for: '+label+' — check the dates'); }
      var key=(r.directionRaw+'|'+r.partner+'|'+r.client+'|'+r.date).toLowerCase();
      if(r.partner&&seen[key]) flags.push('same direction, partner, client and date listed twice: '+label);
      seen[key]=true;
      r.ageDays=(asOfT!=null&&r.dateT!=null)?
        Math.round((asOfT-r.dateT)/86400000):null;
      if(r.ageDays!=null&&r.ageDays<0)
        flags.push('date referred is after the as-of date for: '+label+' — check the dates');
      r.open=/^(new|contacted|quoted)$/.test(r.statusRaw);
      r.usable=r.directionKnown&&r.statusKnown&&r.dateT!=null&&
        r.feeStatusKnown&&r.thankedKnown&&!r.valueBad&&!r.feeBad;
      r.followOverdue=r.usable&&r.open&&asOfT!=null&&
        ((r.followT!=null&&r.followT<asOfT)||
         (r.statusRaw==='new'&&r.followT==null&&r.ageDays!=null&&r.ageDays>win));
      r.unthanked=r.usable&&r.statusRaw==='won'&&r.thankedRaw==='no';
      r.unthankedOverdue=r.unthanked&&r.ageDays!=null&&r.ageDays>win;
      r.feeOwed=r.usable&&r.feeStatusRaw==='owed';
    });
    items.forEach(function(r){
      if(!r.usable) r.status='unknown';
      else if(r.followOverdue) r.status='follow-up-overdue';
      else if(r.unthankedOverdue) r.status='unthanked-overdue';
      else if(r.feeOwed) r.status='fee-owed';
      else if(r.open) r.status='open-'+r.statusRaw;
      else r.status=r.statusRaw;
      if(r.status==='unknown') flags.push('UNKNOWN — no usable direction, date, status, fee status or thanked to judge: '+r.label);
      if(r.status==='follow-up-overdue') flags.push(
        'FOLLOW-UP OVERDUE ('+r.ageDays+' day(s) since referred'+
        (r.followUp?', follow-up was '+r.followUp:', still new past your '+win+'-day window')+
        '): '+r.label+' — follow up yourself; this page messages nobody');
      if(r.status==='unthanked-overdue') flags.push(
        'WON BUT UNTHANKED OVERDUE ('+r.ageDays+' day(s) since referred, past your '+
        win+'-day window): '+r.label+' — thank them yourself; this page thanks nobody');
      else if(r.unthanked&&r.status!=='unknown') flags.push(
        'won but not thanked yet: '+r.label);
      if(r.feeOwed) flags.push('REFERRAL FEE STILL OWED ('+
        money(r.fee||0)+'): '+r.label+
        ' — pay it yourself if it is truly owed; this page pays nobody');
    });
    var rank={unknown:0,'follow-up-overdue':1,'unthanked-overdue':2,
      'fee-owed':3,'open-new':4,'open-contacted':5,'open-quoted':6,
      won:7,lost:8};
    var sorted=items.slice().sort(function(x,y){
      return (rank[x.status]-rank[y.status])||
        ((x.dateT==null?9e15:x.dateT)-(y.dateT==null?9e15:y.dateT))||
        x.partner.localeCompare(y.partner); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    function sum(list,f){ return r2(list.reduce(function(s,r){return s+(f(r)||0);},0)); }
    var unknown=count('unknown'),
        followOverdue=count('follow-up-overdue'),
        unthankedOverdue=count('unthanked-overdue'),
        unthanked=items.filter(function(r){return r.unthanked;}).length,
        feeOwedCount=items.filter(function(r){return r.feeOwed;}).length;
    var byDirection={ 'in':0, out:0 };
    var byStatus={ 'new':0, contacted:0, quoted:0, won:0, lost:0 };
    var byPartner={};
    items.forEach(function(r){
      if(r.directionKnown) byDirection[r.directionRaw]++;
      if(r.statusKnown) byStatus[r.statusRaw]++;
      var p=r.partner||'(no partner)';
      byPartner[p]=(byPartner[p]||0)+1;
    });
    var wonIn=items.filter(function(r){return r.statusRaw==='won'&&r.directionRaw==='in';});
    var wonOut=items.filter(function(r){return r.statusRaw==='won'&&r.directionRaw==='out';});
    var openItems=items.filter(function(r){return r.open&&r.usable;});
    var decided=byStatus.won+byStatus.lost;
    var conversion=decided?r1(byStatus.won/decided*100):null;
    var feesOwed=sum(items.filter(function(r){return r.feeOwed;}),
      function(r){return r.fee;});
    var feesPaid=sum(items.filter(function(r){return r.feeStatusRaw==='paid';}),
      function(r){return r.fee;});
    var topPartners=Object.keys(byPartner).sort(function(a,b){
      return (byPartner[b]-byPartner[a])||a.localeCompare(b); })
      .slice(0,5).map(function(k){return k+' '+byPartner[k];}).join(' · ')||'none yet';
    var gate=[!!project,asOfT!=null,items.length>0&&valid,
      unknown===0&&items.length>0,
      followOverdue===0&&unthankedOverdue===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — REFERRAL & PARTNER TRACKER (your entries, built on this device)',
      'Free to use. This messages, thanks and pays nobody —',
      'every entry is yours, and contact details you type stay',
      'on this device and in downloads you make, so guard them.',
      'Disclose referral fees where law or platform rules',
      'require it; some fields ban kickbacks — verify officially.','',
      'BUSINESS / SHOP / PRACTICE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOf||'not dated yet')+
        '  ·  ACT WITHIN: '+win+' day(s)',
      'REFERRALS-CURRENT: '+(ready?'yes — no follow-up overdue, no won referral unthanked past your window, nothing unknown':
        'NOT CURRENT — clear the flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  referrals '+items.length+' · unknown '+unknown+
        ' · follow-up-overdue '+followOverdue+
        ' · unthanked-overdue '+unthankedOverdue+
        ' · unthanked '+unthanked+
        ' · fee-owed lines '+feeOwedCount,
      'DIRECTION: in to you '+byDirection['in']+' · out from you '+byDirection.out+
        '  ·  BY STATUS (yours): new '+byStatus['new']+
        ' · contacted '+byStatus.contacted+' · quoted '+byStatus.quoted+
        ' · won '+byStatus.won+' · lost '+byStatus.lost,
      'VALUE (your amounts only): won in '+money(sum(wonIn,function(r){return r.value;}))+
        ' ('+wonIn.length+') · won out '+money(sum(wonOut,function(r){return r.value;}))+
        ' ('+wonOut.length+') · open pipeline '+
        money(sum(openItems,function(r){return r.value;}))+
        ' ('+openItems.length+')',
      'FEES (your amounts only): still owed '+money(feesOwed)+
        ' · paid '+money(feesPaid)+
        '  ·  CONVERSION: '+(conversion==null?'no won/lost decided yet':
          conversion+'% won of '+decided+' decided'),
      'TOP PARTNERS (by lines entered): '+topPartners,
      '','REFERRALS, PROBLEMS FIRST THEN SETTLED'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.date||'?')+
        ' · '+(r.directionRaw||'?')+' · '+(r.partner||'?')+
        (r.client?' · '+r.client:'')+(r.service?' · '+r.service:'')+
        ' · '+(r.statusRaw||'?')+
        (r.value!=null?' · value '+money(r.value):'')+
        (r.fee!=null&&r.fee>0?' · fee '+money(r.fee)+' '+(r.feeStatusRaw||'?'):'')+
        ' · thanked '+(r.thankedRaw||'?')+
        (r.followUp?' · follow up '+r.followUp:''));
    });
    else L.push('  (add one line per referral: direction in/out | partner | contact-how | client/job ref | service | date referred | status new/contacted/quoted/won/lost | job value | referral fee | fee status owed/paid/waived/none | thanked yes/no | next follow-up)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: customer reviews & feedback',
      'tracker, appointment & booking diary, customer leads &',
      'follow-up pipeline. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['direction,partner,contact_how,client_ref,service,date_referred,status,job_value,referral_fee,fee_status,thanked,next_follow_up,computed_status']
      .concat(sorted.map(function(r){
        return [r.directionRaw,r.partner,r.contact,r.client,r.service,
          r.date,r.statusRaw,r.value==null?'':r.value,
          r.fee==null?'':r.fee,r.feeStatusRaw,r.thankedRaw,
          r.followUp,r.status].map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, unknown:unknown,
      followOverdue:followOverdue, unthankedOverdue:unthankedOverdue,
      unthanked:unthanked, feeOwedCount:feeOwedCount,
      byDirection:byDirection, byStatus:byStatus, byPartner:byPartner,
      wonInValue:sum(wonIn,function(r){return r.value;}),
      wonOutValue:sum(wonOut,function(r){return r.value;}),
      openValue:sum(openItems,function(r){return r.value;}),
      feesOwed:feesOwed, feesPaid:feesPaid, conversion:conversion,
      windowDays:win, score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-30 02:12: expenses & receipts tracker.
     Payments due held bills and orders held buying, but
     nothing held money already going out: each line
     date | vendor/payee | what for | category | amount |
     method cash/card/bank/check/other | receipt yes/no |
     billable to client/job (blank = your own cost) |
     reimbursed yes/no/na | status paid/due/void |
     due date if due. Unknown first, then due past its
     due date, receipt missing over your threshold
     (blank $25), billable-but-unreimbursed past your
     window (blank 30 days), due, paid, void. Expenses-
     current gate stays closed while anything is due
     overdue, a receipt over your threshold is missing,
     or anything is unknown/invalid. Your entries only:
     this pays, files and claims nothing, judges no tax
     deductibility, and is not tax advice — keep your
     receipts and verify tax rules officially. Never
     type full card or bank account numbers here. */
  function planExpenses(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function r2(n){ return Math.round(n*100)/100; }
    function money(n){ return '$'+r2(n).toLocaleString('en-US',
      {minimumFractionDigits:2,maximumFractionDigits:2}); }
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]);
      var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function parseMoney(v){
      var s=String(v||'').trim().replace(/^\$/,'').replace(/,/g,'');
      if(!s) return null;
      var n=Number(s);
      return isFinite(n)?n:NaN;
    }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var receiptOver=parseMoney(input.receiptOver);
    if(receiptOver==null||!isFinite(receiptOver)||receiptOver<0) receiptOver=25;
    var win=parseInt(input.windowDays,10);
    if(!isFinite(win)||win<0) win=30;
    if(win>3650) win=3650;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { date:clip(p[0]||'',40), vendor:clip(p[1]||'',120),
          what:clip(p[2]||'',200), category:clip(p[3]||'',80),
          amountRaw:clip(p[4]||'',40),
          methodRaw:clip(p[5]||'',40).toLowerCase(),
          receiptRaw:clip(p[6]||'',20).toLowerCase(),
          billableTo:clip(p[7]||'',160),
          reimbursedRaw:clip(p[8]||'',20).toLowerCase(),
          statusRaw:clip(p[9]||'',40).toLowerCase(),
          dueDate:clip(p[10]||'',40) };
      });
    if(!project) flags.push('business, shop or practice not named — write whose expenses these are');
    if(asOfT==null) flags.push('no usable as-of date (YYYY-MM-DD) — overdue cannot be judged');
    if(!items.length) flags.push('no expenses listed — one per line: date YYYY-MM-DD | vendor/payee | what for | category | amount | method cash/card/bank/check/other | receipt yes/no | billable to client/job or blank | reimbursed yes/no/na | status paid/due/void | due date YYYY-MM-DD if due');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.vendor||'?')+(r.what?' — '+r.what:'')+'"';
      r.label=label;
      r.dateT=parseDate(r.date);
      if(r.dateT==null) flags.push('date is not a real YYYY-MM-DD date for: '+label);
      if(!r.vendor) flags.push('vendor/payee name is missing on a line — write who was paid');
      if(!r.what) flags.push('no what-for written for: '+label);
      if(!r.category) flags.push('no category written for: '+label);
      r.amount=parseMoney(r.amountRaw); r.amountBad=false;
      if(r.amount==null||!isFinite(r.amount)||r.amount<=0){ r.amountBad=true; valid=false;
        flags.push('amount is not a usable amount above zero for: '+label); r.amount=null; }
      r.methodKnown=/^(cash|card|bank|check|other)$/.test(r.methodRaw);
      if(!r.methodKnown) flags.push('method not written as cash/card/bank/check/other for: '+label);
      r.receiptKnown=/^(yes|no)$/.test(r.receiptRaw);
      if(!r.receiptKnown) flags.push('receipt not written as yes/no for: '+label);
      r.reimbursedKnown=/^(yes|no|na)$/.test(r.reimbursedRaw);
      if(!r.reimbursedKnown) flags.push('reimbursed not written as yes/no/na for: '+label);
      if(r.billableTo&&r.reimbursedRaw==='na')
        flags.push('billable to '+r.billableTo+' but reimbursed is na for: '+label+' — yes or no?');
      if(!r.billableTo&&(r.reimbursedRaw==='yes'||r.reimbursedRaw==='no'))
        flags.push('reimbursed is '+r.reimbursedRaw+' but nobody is written as billable-to for: '+label+' — write who, or na');
      r.statusKnown=/^(paid|due|void)$/.test(r.statusRaw);
      if(!r.statusKnown) flags.push('status not written as paid/due/void for: '+label);
      r.dueT=r.dueDate?parseDate(r.dueDate):null;
      if(r.dueDate&&r.dueT==null){ valid=false;
        flags.push('due date is not a real YYYY-MM-DD date for: '+label); }
      if(r.dueT!=null&&r.dateT!=null&&r.dueT<r.dateT){ valid=false;
        flags.push('due date is before the expense date for: '+label+' — check the dates'); }
      if(r.statusRaw==='due'&&!r.dueDate)
        flags.push('status is due but no due date written for: '+label+' — overdue cannot be judged');
      var key=(r.date+'|'+r.vendor+'|'+r.what+'|'+r.amountRaw).toLowerCase();
      if(r.vendor&&seen[key]) flags.push('same date, vendor, what-for and amount listed twice: '+label);
      seen[key]=true;
      r.ageDays=(asOfT!=null&&r.dateT!=null)?
        Math.round((asOfT-r.dateT)/86400000):null;
      if(r.ageDays!=null&&r.ageDays<0)
        flags.push('expense date is after the as-of date for: '+label+' — check the dates');
      r.usable=r.dateT!=null&&!r.amountBad&&r.methodKnown&&
        r.receiptKnown&&r.reimbursedKnown&&r.statusKnown;
      r.dueOverdue=r.usable&&r.statusRaw==='due'&&r.dueT!=null&&
        asOfT!=null&&r.dueT<asOfT;
      r.missingReceipt=r.usable&&r.statusRaw!=='void'&&r.receiptRaw==='no';
      r.missingOver=r.missingReceipt&&r.amount>receiptOver;
      r.unreimbursed=r.usable&&!!r.billableTo&&r.reimbursedRaw==='no'&&
        r.statusRaw==='paid';
      r.unreimbursedOverdue=r.unreimbursed&&r.ageDays!=null&&r.ageDays>win;
    });
    items.forEach(function(r){
      if(!r.usable) r.status='unknown';
      else if(r.dueOverdue) r.status='due-overdue';
      else if(r.missingOver) r.status='missing-receipt';
      else if(r.unreimbursedOverdue) r.status='unreimbursed-overdue';
      else r.status=r.statusRaw;
      if(r.status==='unknown') flags.push('UNKNOWN — no usable date, amount, method, receipt, reimbursed or status to judge: '+r.label);
      if(r.dueOverdue) flags.push('DUE OVERDUE (due '+r.dueDate+', '+
        money(r.amount)+'): '+r.label+
        ' — pay it yourself if it is truly owed; this page pays nobody');
      if(r.missingOver) flags.push('RECEIPT MISSING OVER YOUR '+money(receiptOver)+
        ' THRESHOLD ('+money(r.amount)+'): '+r.label+
        ' — find or request the receipt yourself; keep receipts for your records');
      else if(r.missingReceipt) flags.push('no receipt kept ('+money(r.amount)+
        ', at or under your threshold): '+r.label);
      if(r.unreimbursedOverdue) flags.push('BILLABLE BUT UNREIMBURSED OVERDUE ('+
        r.ageDays+' day(s) old, past your '+win+'-day window, '+money(r.amount)+
        ' billable to '+r.billableTo+'): '+r.label+
        ' — chase it yourself; this page messages and claims nothing');
      else if(r.unreimbursed) flags.push('billable to '+r.billableTo+
        ' and not reimbursed yet ('+money(r.amount)+'): '+r.label);
    });
    var rank={unknown:0,'due-overdue':1,'missing-receipt':2,
      'unreimbursed-overdue':3,due:4,paid:5,void:6};
    var sorted=items.slice().sort(function(x,y){
      return (rank[x.status]-rank[y.status])||
        ((x.dateT==null?9e15:x.dateT)-(y.dateT==null?9e15:y.dateT))||
        x.vendor.localeCompare(y.vendor); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    function sum(list,f){ return r2(list.reduce(function(s,r){return s+(f(r)||0);},0)); }
    var unknown=count('unknown'),
        dueOverdue=count('due-overdue'),
        missingOver=items.filter(function(r){return r.missingOver;}).length,
        missingReceipt=items.filter(function(r){return r.missingReceipt;}).length,
        unreimbursedOverdue=items.filter(function(r){return r.unreimbursedOverdue;}).length;
    var live=items.filter(function(r){return r.usable&&r.statusRaw!=='void';});
    var paid=live.filter(function(r){return r.statusRaw==='paid';});
    var due=live.filter(function(r){return r.statusRaw==='due';});
    var voided=items.filter(function(r){return r.usable&&r.statusRaw==='void';});
    var byCategory={}, byMethod={}, byMonth={};
    live.forEach(function(r){
      var c=r.category||'(no category)';
      byCategory[c]=r2((byCategory[c]||0)+r.amount);
      byMethod[r.methodRaw]=r2((byMethod[r.methodRaw]||0)+r.amount);
      var m=r.date.slice(0,7);
      byMonth[m]=r2((byMonth[m]||0)+r.amount);
    });
    function topOf(map,limit){
      return Object.keys(map).sort(function(a,b){
        return (map[b]-map[a])||a.localeCompare(b); })
        .slice(0,limit).map(function(k){return k+' '+money(map[k]);})
        .join(' · ')||'none yet';
    }
    var months=Object.keys(byMonth).sort().map(function(k){
      return k+' '+money(byMonth[k]); }).join(' · ')||'none yet';
    var largest=live.slice().sort(function(a,b){return b.amount-a.amount;})[0]||null;
    var unreimbursedList=items.filter(function(r){return r.unreimbursed;});
    var gate=[!!project,asOfT!=null,items.length>0&&valid,
      unknown===0&&items.length>0,
      dueOverdue===0&&missingOver===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — EXPENSES & RECEIPTS TRACKER (your entries, built on this device)',
      'Free to use. This pays, files and claims nothing, and',
      'judges no tax deductibility — it is not tax advice.',
      'Keep your receipts and verify tax rules officially.',
      'Never type full card or bank account numbers here.','',
      'BUSINESS / SHOP / PRACTICE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOf||'not dated yet')+
        '  ·  RECEIPT OVER: '+money(receiptOver)+
        '  ·  REIMBURSE WITHIN: '+win+' day(s)',
      'EXPENSES-CURRENT: '+(ready?'yes — nothing due overdue, no receipt over your threshold missing, nothing unknown':
        'NOT CURRENT — clear the flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  expenses '+items.length+' · unknown '+unknown+
        ' · due-overdue '+dueOverdue+
        ' · missing-receipt-over-threshold '+missingOver+
        ' · missing-receipt '+missingReceipt+
        ' · unreimbursed-overdue '+unreimbursedOverdue,
      'TOTALS (your amounts only, void excluded): all '+
        money(sum(live,function(r){return r.amount;}))+' ('+live.length+')'+
        ' · paid '+money(sum(paid,function(r){return r.amount;}))+
        ' ('+paid.length+') · still due '+
        money(sum(due,function(r){return r.amount;}))+' ('+due.length+')'+
        ' · void '+money(sum(voided,function(r){return r.amount;}))+
        ' ('+voided.length+')',
      'AVERAGE EXPENSE: '+(live.length?
        money(sum(live,function(r){return r.amount;})/live.length):'none yet')+
        '  ·  LARGEST: '+(largest?money(largest.amount)+' '+largest.label:'none yet'),
      'BY CATEGORY: '+topOf(byCategory,8),
      'BY METHOD: '+topOf(byMethod,5),
      'BY MONTH: '+months,
      'BILLABLE UNREIMBURSED: '+
        money(sum(unreimbursedList,function(r){return r.amount;}))+
        ' ('+unreimbursedList.length+' line(s))',
      '','EXPENSES, PROBLEMS FIRST THEN SETTLED'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.date||'?')+
        ' · '+(r.vendor||'?')+(r.what?' · '+r.what:'')+
        (r.category?' · '+r.category:'')+
        (r.amount!=null?' · '+money(r.amount):'')+
        ' · '+(r.methodRaw||'?')+' · receipt '+(r.receiptRaw||'?')+
        (r.billableTo?' · billable to '+r.billableTo+
          ' · reimbursed '+(r.reimbursedRaw||'?'):'')+
        ' · '+(r.statusRaw||'?')+
        (r.dueDate?' · due '+r.dueDate:''));
    });
    else L.push('  (add one line per expense: date | vendor/payee | what for | category | amount | method cash/card/bank/check/other | receipt yes/no | billable to or blank | reimbursed yes/no/na | status paid/due/void | due date if due)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: referral & partner tracker,',
      'customer reviews & feedback tracker, appointment &',
      'booking diary. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['date,vendor,what_for,category,amount,method,receipt,billable_to,reimbursed,status,due_date,computed_status']
      .concat(sorted.map(function(r){
        return [r.date,r.vendor,r.what,r.category,
          r.amount==null?'':r.amount,r.methodRaw,r.receiptRaw,
          r.billableTo,r.reimbursedRaw,r.statusRaw,r.dueDate,
          r.status].map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, unknown:unknown,
      dueOverdue:dueOverdue, missingOver:missingOver,
      missingReceipt:missingReceipt,
      unreimbursedOverdue:unreimbursedOverdue,
      total:sum(live,function(r){return r.amount;}),
      paidTotal:sum(paid,function(r){return r.amount;}),
      dueTotal:sum(due,function(r){return r.amount;}),
      voidTotal:sum(voided,function(r){return r.amount;}),
      unreimbursedTotal:sum(unreimbursedList,function(r){return r.amount;}),
      byCategory:byCategory, byMethod:byMethod, byMonth:byMonth,
      receiptOver:receiptOver, windowDays:win,
      score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-30 03:12: asset & equipment register.
     Inventory held stock counts and maintenance held
     service due dates, but nothing held what you own:
     each line asset | tag/serial | category | location |
     assigned to / held by | acquired YYYY-MM-DD |
     purchase cost | current value (your estimate) |
     condition good/fair/poor/broken |
     status in-use/stored/loaned-out/repair/retired/lost |
     critical yes/no | next check / return YYYY-MM-DD.
     Unknown first, then lost, check/return overdue,
     broken, repair, loaned-out, in-use, stored, retired.
     Register-current gate stays closed while anything
     is lost, check-overdue, critical-and-broken, or
     unknown/invalid. Your entries only: this values,
     insures, tracks and recovers nothing, is not an
     appraisal or insurance/tax record — verify values
     and cover officially. Never type passwords, keys
     or safe combinations here; a tag/serial is fine. */
  function planAssets(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function r2(n){ return Math.round(n*100)/100; }
    function money(n){ return '$'+r2(n).toLocaleString('en-US',
      {minimumFractionDigits:2,maximumFractionDigits:2}); }
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]); var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function parseMoney(v){
      var s=String(v||'').trim().replace(/^\$/,'').replace(/,/g,'');
      if(!s) return null; var n=Number(s);
      return isFinite(n)?n:NaN;
    }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { asset:clip(p[0]||'',160), tag:clip(p[1]||'',80),
          category:clip(p[2]||'',80), location:clip(p[3]||'',160),
          assigned:clip(p[4]||'',160), acquired:clip(p[5]||'',40),
          costRaw:clip(p[6]||'',40), valueRaw:clip(p[7]||'',40),
          conditionRaw:clip(p[8]||'',40).toLowerCase(),
          statusRaw:clip(p[9]||'',40).toLowerCase(),
          criticalRaw:clip(p[10]||'',20).toLowerCase(),
          nextCheck:clip(p[11]||'',40) };
      });
    if(!project) flags.push('business, shop or practice not named — write whose assets these are');
    if(asOfT==null) flags.push('no usable as-of date (YYYY-MM-DD) — overdue cannot be judged');
    if(!items.length) flags.push('no assets listed — one per line: asset | tag/serial | category | location | assigned to / held by | acquired YYYY-MM-DD | purchase cost | current value (your estimate) | condition good/fair/poor/broken | status in-use/stored/loaned-out/repair/retired/lost | critical yes/no | next check / return YYYY-MM-DD');
    var seenTag={}, seenAsset={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.asset||'?')+(r.tag?' ('+r.tag+')':'')+'"';
      r.label=label;
      if(!r.asset) flags.push('asset name is missing on a line — write what it is');
      if(!r.tag) flags.push('no tag/serial written for: '+label+' — a tag helps prove which one it is');
      if(!r.category) flags.push('no category written for: '+label);
      if(!r.location&&r.statusRaw!=='lost') flags.push('no location written for: '+label+' — where is it kept?');
      if(r.statusRaw==='loaned-out'&&!r.assigned)
        flags.push('loaned out but nobody is written as holding it for: '+label);
      r.acquiredT=parseDate(r.acquired);
      if(r.acquiredT==null) flags.push('acquired date is not a real YYYY-MM-DD date for: '+label);
      if(r.acquiredT!=null&&asOfT!=null&&r.acquiredT>asOfT){ valid=false;
        flags.push('acquired date is after the as-of date for: '+label+' — check the dates'); }
      r.cost=parseMoney(r.costRaw); r.costBad=false;
      if(r.cost==null||!isFinite(r.cost)||r.cost<0){ r.costBad=true; valid=false;
        flags.push('purchase cost is not a usable amount for: '+label); r.cost=null; }
      r.value=parseMoney(r.valueRaw); r.valueBad=false;
      if(r.value==null||!isFinite(r.value)||r.value<0){ r.valueBad=true; valid=false;
        flags.push('current value is not a usable amount for: '+label); r.value=null; }
      if(r.cost!=null&&r.value!=null&&r.value>r.cost)
        flags.push('current value is above purchase cost for: '+label+' — fine if it truly gained value, check the numbers');
      r.conditionKnown=/^(good|fair|poor|broken)$/.test(r.conditionRaw);
      if(!r.conditionKnown) flags.push('condition not written as good/fair/poor/broken for: '+label);
      r.statusKnown=/^(in-use|stored|loaned-out|repair|retired|lost)$/.test(r.statusRaw);
      if(!r.statusKnown) flags.push('status not written as in-use/stored/loaned-out/repair/retired/lost for: '+label);
      r.criticalKnown=/^(yes|no)$/.test(r.criticalRaw);
      if(!r.criticalKnown) flags.push('critical not written as yes/no for: '+label);
      r.critical=r.criticalRaw==='yes';
      if(r.conditionRaw==='broken'&&r.statusRaw==='in-use')
        flags.push('broken but still marked in-use for: '+label+' — repair, store or retire it');
      if(r.critical&&r.statusRaw==='retired')
        flags.push('marked critical but retired for: '+label+' — is it still needed?');
      r.nextT=r.nextCheck?parseDate(r.nextCheck):null;
      if(r.nextCheck&&r.nextT==null){ valid=false;
        flags.push('next check / return date is not a real YYYY-MM-DD date for: '+label); }
      if((r.statusRaw==='loaned-out'||r.statusRaw==='repair')&&!r.nextCheck)
        flags.push(r.statusRaw+' but no return/check date written for: '+label+' — overdue cannot be judged');
      var tk=r.tag.toLowerCase();
      if(r.tag&&seenTag[tk]) flags.push('same tag/serial listed twice: '+label);
      if(r.tag) seenTag[tk]=true;
      var ak=(r.asset+'|'+r.tag).toLowerCase();
      if(r.asset&&seenAsset[ak]) flags.push('same asset and tag listed twice: '+label);
      seenAsset[ak]=true;
      r.ageDays=(asOfT!=null&&r.acquiredT!=null)?Math.round((asOfT-r.acquiredT)/86400000):null;
      r.usable=!!r.asset&&r.acquiredT!=null&&!r.costBad&&!r.valueBad&&
        r.conditionKnown&&r.statusKnown&&r.criticalKnown;
      r.lost=r.usable&&r.statusRaw==='lost';
      r.checkOverdue=r.usable&&r.nextT!=null&&asOfT!=null&&r.nextT<asOfT&&
        /^(in-use|stored|loaned-out|repair)$/.test(r.statusRaw);
      r.broken=r.usable&&r.conditionRaw==='broken'&&r.statusRaw!=='retired'&&!r.lost;
      r.criticalBroken=r.broken&&r.critical;
    });
    items.forEach(function(r){
      if(!r.usable) r.status='unknown';
      else if(r.lost) r.status='lost';
      else if(r.checkOverdue) r.status='check-overdue';
      else if(r.broken&&r.statusRaw!=='repair') r.status='broken';
      else r.status=r.statusRaw;
      if(r.status==='unknown') flags.push('UNKNOWN — no usable asset, acquired date, cost, value, condition, status or critical flag to judge: '+r.label);
      if(r.lost) flags.push('LOST'+(r.critical?' AND CRITICAL':'')+': '+r.label+
        ' — search, ask who held it last, and report it yourself where needed; this page tracks and recovers nothing');
      if(r.checkOverdue) flags.push('CHECK / RETURN OVERDUE (was due '+r.nextCheck+'): '+r.label+
        (r.assigned?' — held by '+r.assigned:'')+' — check on it yourself; this page messages nobody');
      if(r.broken&&r.statusRaw!=='repair') flags.push('BROKEN'+(r.critical?' AND CRITICAL':'')+': '+r.label+
        ' — repair, replace or retire it yourself; a critical broken asset can stop the work');
      else if(r.conditionRaw==='poor'&&r.usable&&r.statusRaw!=='retired')
        flags.push('poor condition, plan ahead: '+r.label);
      if(r.usable&&r.statusRaw==='loaned-out'&&!r.checkOverdue)
        flags.push('loaned out'+(r.assigned?' to '+r.assigned:'')+
          (r.nextCheck?', return due '+r.nextCheck:'')+': '+r.label);
    });
    var rank={unknown:0,lost:1,'check-overdue':2,broken:3,repair:4,
      'loaned-out':5,'in-use':6,stored:7,retired:8};
    var sorted=items.slice().sort(function(x,y){
      return (rank[x.status]-rank[y.status])||
        ((x.nextT==null?9e15:x.nextT)-(y.nextT==null?9e15:y.nextT))||
        x.asset.localeCompare(y.asset); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    function sum(list,f){ return r2(list.reduce(function(s,r){return s+(f(r)||0);},0)); }
    var unknown=count('unknown'), lost=count('lost'),
        checkOverdue=items.filter(function(r){return r.checkOverdue;}).length,
        broken=items.filter(function(r){return r.broken;}).length,
        criticalBroken=items.filter(function(r){return r.criticalBroken;}).length,
        loanedOut=items.filter(function(r){return r.usable&&r.statusRaw==='loaned-out';}).length;
    var live=items.filter(function(r){return r.usable&&r.statusRaw!=='retired'&&!r.lost;});
    var retired=items.filter(function(r){return r.usable&&r.statusRaw==='retired';});
    var byCategory={}, byLocation={}, byStatus={};
    live.forEach(function(r){
      var c=r.category||'(no category)';
      byCategory[c]=r2((byCategory[c]||0)+r.value);
      var l=r.location||'(no location)';
      byLocation[l]=r2((byLocation[l]||0)+r.value);
      byStatus[r.statusRaw]=(byStatus[r.statusRaw]||0)+1;
    });
    function topOf(map,limit){
      return Object.keys(map).sort(function(a,b){
        return (map[b]-map[a])||a.localeCompare(b); })
        .slice(0,limit).map(function(k){return k+' '+money(map[k]);})
        .join(' · ')||'none yet';
    }
    var costTotal=sum(live,function(r){return r.cost;}),
        valueTotal=sum(live,function(r){return r.value;});
    var aged=live.filter(function(r){return r.ageDays!=null&&r.ageDays>=0;});
    var avgAgeYears=aged.length?r2(aged.reduce(function(s,r){return s+r.ageDays;},0)/aged.length/365.25):null;
    var mostValuable=live.slice().sort(function(a,b){return b.value-a.value;})[0]||null;
    var gate=[!!project,asOfT!=null,items.length>0&&valid,
      unknown===0&&items.length>0,
      lost===0&&checkOverdue===0&&criticalBroken===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — ASSET & EQUIPMENT REGISTER (your entries, built on this device)',
      'Free to use. This values, insures, tracks and',
      'recovers nothing, and is not an appraisal or an',
      'insurance/tax record — verify values and cover',
      'officially. Never type passwords, keys or safe',
      'combinations here; a tag/serial is fine.','',
      'BUSINESS / SHOP / PRACTICE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOf||'not dated yet'),
      'REGISTER-CURRENT: '+(ready?'yes — nothing lost, check-overdue or critical-and-broken, nothing unknown':
        'NOT CURRENT — clear the flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  assets '+items.length+' · unknown '+unknown+
        ' · lost '+lost+' · check-overdue '+checkOverdue+
        ' · broken '+broken+' · critical-broken '+criticalBroken+
        ' · loaned-out '+loanedOut+' · retired '+retired.length,
      'TOTALS (your amounts only, lost/retired excluded): purchase cost '+
        money(costTotal)+' · current value '+money(valueTotal)+
        ' ('+live.length+' asset(s))'+
        (costTotal>0?' · value change '+money(valueTotal-costTotal)+
          ' ('+r2((valueTotal-costTotal)/costTotal*100)+'%)':''),
      'AVERAGE AGE: '+(avgAgeYears!=null?avgAgeYears+' year(s)':'none yet')+
        '  ·  MOST VALUABLE: '+(mostValuable?money(mostValuable.value)+' '+mostValuable.label:'none yet'),
      'VALUE BY CATEGORY: '+topOf(byCategory,8),
      'VALUE BY LOCATION: '+topOf(byLocation,8),
      'COUNT BY STATUS: '+(Object.keys(byStatus).sort().map(function(k){
        return k+' '+byStatus[k]; }).join(' · ')||'none yet'),
      '','ASSETS, PROBLEMS FIRST THEN SETTLED'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.asset||'?')+
        (r.tag?' · '+r.tag:'')+(r.category?' · '+r.category:'')+
        (r.location?' · '+r.location:'')+
        (r.assigned?' · held by '+r.assigned:'')+
        ' · acquired '+(r.acquired||'?')+
        (r.cost!=null?' · cost '+money(r.cost):'')+
        (r.value!=null?' · value '+money(r.value):'')+
        ' · '+(r.conditionRaw||'?')+' · '+(r.statusRaw||'?')+
        (r.critical?' · critical':'')+
        (r.nextCheck?' · next check/return '+r.nextCheck:''));
    });
    else L.push('  (add one line per asset: asset | tag/serial | category | location | assigned to / held by | acquired YYYY-MM-DD | purchase cost | current value | condition good/fair/poor/broken | status in-use/stored/loaned-out/repair/retired/lost | critical yes/no | next check / return YYYY-MM-DD)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: insurance policy & renewal',
      'tracker, expenses & receipts tracker, referral &',
      'partner tracker. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['asset,tag_serial,category,location,assigned_to,acquired,purchase_cost,current_value,condition,status,critical,next_check_return,computed_status']
      .concat(sorted.map(function(r){
        return [r.asset,r.tag,r.category,r.location,r.assigned,
          r.acquired,r.cost==null?'':r.cost,r.value==null?'':r.value,
          r.conditionRaw,r.statusRaw,r.criticalRaw,r.nextCheck,
          r.status].map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, unknown:unknown,
      lost:lost, checkOverdue:checkOverdue, broken:broken,
      criticalBroken:criticalBroken, loanedOut:loanedOut,
      costTotal:costTotal, valueTotal:valueTotal,
      byCategory:byCategory, byLocation:byLocation, byStatus:byStatus,
      avgAgeYears:avgAgeYears,
      score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-30 04:12: insurance policy & renewal
     tracker. Warranty held product guarantees and assets
     held what you own, but nothing held insurance cover:
     each line policy | provider | type | policy ref
     (last digits only) | what it covers | starts
     YYYY-MM-DD | expires YYYY-MM-DD | premium | premium
     cycle monthly/quarterly/yearly/one-time | deductible
     | coverage limit | claim status none/open/closed/
     denied | critical yes/no | renew-by YYYY-MM-DD
     (blank = expires date). Unknown first, then open
     claims, expired, renew-overdue, expiring soon
     (your window, blank 45 days), active. Annualized
     premium from your cycle only; one-time premiums are
     totaled separately, never annualized. Cover-current
     gate stays closed while anything is expired,
     renew-overdue, or unknown/invalid. Your entries
     only: this buys, renews, cancels, claims and decides
     nothing and is not a coverage determination — the
     policy paper wins, verify cover, exclusions and
     deadlines with the provider officially. Never type
     a full policy number, passwords or payment details
     here; last digits only. */
  function planInsurance(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function r2(n){ return Math.round(n*100)/100; }
    function money(n){ return '$'+r2(n).toLocaleString('en-US',
      {minimumFractionDigits:2,maximumFractionDigits:2}); }
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]); var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    function parseMoney(v){
      var s=String(v||'').trim().replace(/^\$/,'').replace(/,/g,'');
      if(!s) return null; var n=Number(s);
      return isFinite(n)?n:NaN;
    }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var withinRaw=clip(input.renewWithin,40);
    var within=withinRaw===''?45:Number(withinRaw);
    var withinBad=!(isFinite(within)&&within>=0&&Math.floor(within)===within);
    if(withinBad) within=45;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { policy:clip(p[0]||'',160), provider:clip(p[1]||'',160),
          type:clip(p[2]||'',80), ref:clip(p[3]||'',80),
          covers:clip(p[4]||'',200), starts:clip(p[5]||'',40),
          expires:clip(p[6]||'',40), premiumRaw:clip(p[7]||'',40),
          cycleRaw:clip(p[8]||'',40).toLowerCase(),
          deductibleRaw:clip(p[9]||'',40), limitRaw:clip(p[10]||'',40),
          claimRaw:clip(p[11]||'',40).toLowerCase(),
          criticalRaw:clip(p[12]||'',20).toLowerCase(),
          renewBy:clip(p[13]||'',40) };
      });
    if(!project) flags.push('business, shop or practice not named — write whose cover this is');
    if(asOfT==null) flags.push('no usable as-of date (YYYY-MM-DD) — expiry cannot be judged');
    if(withinBad) flags.push('expiring-soon window is not a whole number of days — 45 used; write your own window');
    if(!items.length) flags.push('no policies listed — one per line: policy | provider | type | policy ref (last digits only) | what it covers | starts YYYY-MM-DD | expires YYYY-MM-DD | premium | premium cycle monthly/quarterly/yearly/one-time | deductible | coverage limit | claim status none/open/closed/denied | critical yes/no | renew-by YYYY-MM-DD (blank = expires date)');
    var seenRef={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.policy||'?')+(r.provider?' ('+r.provider+')':'')+'"';
      r.label=label;
      if(!r.policy) flags.push('policy name is missing on a line — write which cover it is');
      if(!r.provider) flags.push('no provider written for: '+label);
      if(!r.type) flags.push('no type written for: '+label+' — liability, property, vehicle, professional, health or your own word');
      if(!r.ref) flags.push('no policy ref written for: '+label+' — last digits only, never the full number');
      if(r.ref.replace(/[^0-9a-z]/gi,'').length>10)
        flags.push('policy ref looks long for: '+label+' — keep only the last digits here, never a full policy number');
      if(!r.covers) flags.push('nothing written for what it covers for: '+label+' — exclusions live in the policy paper, not here');
      r.startsT=parseDate(r.starts); r.expiresT=parseDate(r.expires);
      if(r.startsT==null) flags.push('starts date is not a real YYYY-MM-DD date for: '+label);
      if(r.expiresT==null) flags.push('expires date is not a real YYYY-MM-DD date for: '+label);
      if(r.startsT!=null&&r.expiresT!=null&&r.startsT>r.expiresT){ valid=false;
        flags.push('starts date is after the expires date for: '+label+' — check the dates'); }
      if(r.startsT!=null&&asOfT!=null&&r.startsT>asOfT)
        flags.push('cover has not started yet as of '+asOf+' for: '+label);
      r.premium=parseMoney(r.premiumRaw); r.premiumBad=false;
      if(r.premium==null||!isFinite(r.premium)||r.premium<0){ r.premiumBad=true; valid=false;
        flags.push('premium is not a usable amount for: '+label); r.premium=null; }
      r.cycleKnown=/^(monthly|quarterly|yearly|one-time)$/.test(r.cycleRaw);
      if(!r.cycleKnown) flags.push('premium cycle not written as monthly/quarterly/yearly/one-time for: '+label);
      r.deductible=parseMoney(r.deductibleRaw); r.deductibleBad=false;
      if(r.deductible==null||!isFinite(r.deductible)||r.deductible<0){ r.deductibleBad=true; valid=false;
        flags.push('deductible is not a usable amount for: '+label+' — write 0 if there is none'); r.deductible=null; }
      r.limit=parseMoney(r.limitRaw); r.limitBad=false;
      if(r.limit==null||!isFinite(r.limit)||r.limit<0){ r.limitBad=true; valid=false;
        flags.push('coverage limit is not a usable amount for: '+label); r.limit=null; }
      if(r.deductible!=null&&r.limit!=null&&r.limit>0&&r.deductible>=r.limit)
        flags.push('deductible is at or above the coverage limit for: '+label+' — check the numbers against the policy paper');
      r.claimKnown=/^(none|open|closed|denied)$/.test(r.claimRaw);
      if(!r.claimKnown) flags.push('claim status not written as none/open/closed/denied for: '+label);
      r.criticalKnown=/^(yes|no)$/.test(r.criticalRaw);
      if(!r.criticalKnown) flags.push('critical not written as yes/no for: '+label);
      r.critical=r.criticalRaw==='yes';
      r.renewT=r.renewBy?parseDate(r.renewBy):r.expiresT;
      if(r.renewBy&&r.renewT==null){ valid=false;
        flags.push('renew-by date is not a real YYYY-MM-DD date for: '+label); }
      if(r.renewT!=null&&r.expiresT!=null&&r.renewT>r.expiresT)
        flags.push('renew-by is after the expires date for: '+label+' — renewing then would leave a gap; check the dates');
      var rk=(r.provider+'|'+r.ref).toLowerCase();
      if(r.ref&&seenRef[rk]) flags.push('same provider and policy ref listed twice: '+label);
      if(r.ref) seenRef[rk]=true;
      r.annual=r.premium==null||!r.cycleKnown?null:
        r.cycleRaw==='monthly'?r2(r.premium*12):
        r.cycleRaw==='quarterly'?r2(r.premium*4):
        r.cycleRaw==='yearly'?r2(r.premium):null;
      r.usable=!!r.policy&&r.startsT!=null&&r.expiresT!=null&&
        !r.premiumBad&&r.cycleKnown&&!r.deductibleBad&&!r.limitBad&&
        r.claimKnown&&r.criticalKnown;
      r.expired=r.usable&&asOfT!=null&&r.expiresT<asOfT;
      r.claimOpen=r.usable&&r.claimRaw==='open';
      r.renewOverdue=r.usable&&!r.expired&&asOfT!=null&&r.renewT!=null&&r.renewT<asOfT;
      r.expiringSoon=r.usable&&!r.expired&&!r.renewOverdue&&asOfT!=null&&
        r.expiresT<=asOfT+within*86400000;
      r.daysLeft=(asOfT!=null&&r.expiresT!=null)?Math.round((r.expiresT-asOfT)/86400000):null;
    });
    items.forEach(function(r){
      if(!r.usable) r.status='unknown';
      else if(r.claimOpen) r.status='claim-open';
      else if(r.expired) r.status='expired';
      else if(r.renewOverdue) r.status='renew-overdue';
      else if(r.expiringSoon) r.status='expiring-soon';
      else r.status='active';
      if(r.status==='unknown') flags.push('UNKNOWN — no usable policy, dates, premium, cycle, deductible, limit, claim status or critical flag to judge: '+r.label);
      if(r.claimOpen) flags.push('CLAIM OPEN: '+r.label+
        ' — chase it yourself with the provider and keep every letter; this page files and decides nothing');
      if(r.claimRaw==='denied'&&r.usable) flags.push('claim denied: '+r.label+
        ' — read the denial letter and your appeal rights officially; this page is not advice on it');
      if(r.expired) flags.push('EXPIRED'+(r.critical?' AND CRITICAL':'')+' on '+r.expires+': '+r.label+
        ' — if this cover is still needed, renew or replace it yourself now; a gap can leave you uncovered');
      if(r.renewOverdue) flags.push('RENEW-BY PASSED ('+(r.renewBy||r.expires)+') but cover runs to '+r.expires+': '+r.label+
        ' — renew yourself before it lapses; this page renews nothing');
      if(r.expiringSoon) flags.push('expiring soon ('+r.daysLeft+' day(s) left, expires '+r.expires+'): '+r.label+
        ' — line up renewal yourself; do not let critical cover lapse');
    });
    var rank={unknown:0,'claim-open':1,expired:2,'renew-overdue':3,
      'expiring-soon':4,active:5};
    var sorted=items.slice().sort(function(x,y){
      return (rank[x.status]-rank[y.status])||
        ((x.expiresT==null?9e15:x.expiresT)-(y.expiresT==null?9e15:y.expiresT))||
        x.policy.localeCompare(y.policy); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    function sum(list,f){ return r2(list.reduce(function(s,r){return s+(f(r)||0);},0)); }
    var unknown=count('unknown'), claimOpen=count('claim-open'),
        expired=items.filter(function(r){return r.expired;}).length,
        renewOverdue=items.filter(function(r){return r.renewOverdue;}).length,
        expiringSoon=items.filter(function(r){return r.expiringSoon;}).length,
        criticalExpired=items.filter(function(r){return r.expired&&r.critical;}).length;
    var live=items.filter(function(r){return r.usable&&!r.expired;});
    var annualTotal=sum(live,function(r){return r.annual;});
    var oneTimeTotal=sum(live.filter(function(r){return r.cycleRaw==='one-time';}),
      function(r){return r.premium;});
    var limitTotal=sum(live,function(r){return r.limit;});
    var avgDeductible=live.length?r2(sum(live,function(r){return r.deductible;})/live.length):null;
    var byType={}, byProvider={}, byClaim={};
    live.forEach(function(r){
      if(r.annual!=null){
        var t=r.type||'(no type)';
        byType[t]=r2((byType[t]||0)+r.annual);
        var pv=r.provider||'(no provider)';
        byProvider[pv]=r2((byProvider[pv]||0)+r.annual);
      }
      byClaim[r.claimRaw]=(byClaim[r.claimRaw]||0)+1;
    });
    function topOf(map,limit){
      return Object.keys(map).sort(function(a,b){
        return (map[b]-map[a])||a.localeCompare(b); })
        .slice(0,limit).map(function(k){return k+' '+money(map[k])+'/yr';})
        .join(' · ')||'none yet';
    }
    var nextExpiry=live.slice().sort(function(a,b){return a.expiresT-b.expiresT;})[0]||null;
    var gate=[!!project,asOfT!=null,items.length>0&&valid,
      unknown===0&&items.length>0,
      expired===0&&renewOverdue===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — INSURANCE POLICY & RENEWAL TRACKER (your entries, built on this device)',
      'Free to use. This buys, renews, cancels, claims and',
      'decides nothing, and is not a coverage determination',
      '— the policy paper wins. Verify cover, exclusions',
      'and deadlines with the provider officially. Never',
      'type a full policy number, passwords or payment',
      'details here; last digits only.','',
      'BUSINESS / SHOP / PRACTICE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOf||'not dated yet')+
        '  ·  EXPIRING-SOON WINDOW: '+within+' day(s)',
      'COVER-CURRENT: '+(ready?'yes — nothing expired or renew-overdue, nothing unknown':
        'NOT CURRENT — clear the flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  policies '+items.length+' · unknown '+unknown+
        ' · claim-open '+claimOpen+' · expired '+expired+
        ' · renew-overdue '+renewOverdue+' · expiring-soon '+expiringSoon+
        ' · critical-expired '+criticalExpired+' · live '+live.length,
      'PREMIUMS (your amounts only, expired/unknown excluded): annualized '+
        money(annualTotal)+'/yr ('+live.filter(function(r){return r.annual!=null;}).length+
        ' recurring polic(ies)) · one-time '+money(oneTimeTotal)+
        ' (never annualized) · coverage limits on live policies '+money(limitTotal)+
        ' · average deductible '+(avgDeductible!=null?money(avgDeductible):'none yet'),
      'ANNUAL PREMIUM BY TYPE: '+topOf(byType,8),
      'ANNUAL PREMIUM BY PROVIDER: '+topOf(byProvider,8),
      'NEXT EXPIRY: '+(nextExpiry?nextExpiry.expires+' '+nextExpiry.label+
        ' ('+nextExpiry.daysLeft+' day(s) left)':'none yet')+
        '  ·  CLAIM STATUS ON LIVE POLICIES: '+(Object.keys(byClaim).sort().map(function(k){
          return k+' '+byClaim[k]; }).join(' · ')||'none yet'),
      '','POLICIES, PROBLEMS FIRST THEN SETTLED'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.policy||'?')+
        (r.provider?' · '+r.provider:'')+(r.type?' · '+r.type:'')+
        (r.ref?' · ref …'+r.ref:'')+(r.covers?' · covers '+r.covers:'')+
        ' · '+(r.starts||'?')+' to '+(r.expires||'?')+
        (r.premium!=null?' · premium '+money(r.premium)+' '+r.cycleRaw:'')+
        (r.annual!=null?' ('+money(r.annual)+'/yr)':'')+
        (r.deductible!=null?' · deductible '+money(r.deductible):'')+
        (r.limit!=null?' · limit '+money(r.limit):'')+
        ' · claim '+(r.claimRaw||'?')+(r.critical?' · critical':'')+
        (r.renewBy?' · renew by '+r.renewBy:''));
    });
    else L.push('  (add one line per policy: policy | provider | type | policy ref (last digits only) | what it covers | starts YYYY-MM-DD | expires YYYY-MM-DD | premium | premium cycle monthly/quarterly/yearly/one-time | deductible | coverage limit | claim status none/open/closed/denied | critical yes/no | renew-by YYYY-MM-DD)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: documents & records',
      'retention tracker, asset & equipment register,',
      'expenses & receipts tracker. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['policy,provider,type,policy_ref_last_digits,covers,starts,expires,premium,premium_cycle,annualized_premium,deductible,coverage_limit,claim_status,critical,renew_by,computed_status']
      .concat(sorted.map(function(r){
        return [r.policy,r.provider,r.type,r.ref,r.covers,r.starts,
          r.expires,r.premium==null?'':r.premium,r.cycleRaw,
          r.annual==null?'':r.annual,
          r.deductible==null?'':r.deductible,r.limit==null?'':r.limit,
          r.claimRaw,r.criticalRaw,r.renewBy,r.status].map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, unknown:unknown,
      claimOpen:claimOpen, expired:expired, renewOverdue:renewOverdue,
      expiringSoon:expiringSoon, criticalExpired:criticalExpired,
      annualTotal:annualTotal, oneTimeTotal:oneTimeTotal,
      limitTotal:limitTotal, avgDeductible:avgDeductible,
      byType:byType, byProvider:byProvider, byClaim:byClaim,
      score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  /* Hourly 2026-12-30 05:12: documents & records
     retention tracker. Contracts, insurance, warranties
     and training each held their own paper, but nothing
     held the records themselves: each line document |
     category | where kept (general place only) | owner /
     responsible | issued/created YYYY-MM-DD | review
     YYYY-MM-DD (blank = no review date set) | keep-until
     YYYY-MM-DD (blank = keep indefinitely, your call) |
     format paper/digital/both | backup copy yes/no |
     status current/superseded/archived/destroyed/missing
     | critical yes/no | ref (last digits / short code
     only). Unknown first, then missing, review-overdue,
     keep-until passed, critical with no backup copy,
     review soon (your window, blank 30 days), then
     current/archived/superseded/destroyed settled.
     Records-current gate stays closed while anything is
     missing, review-overdue, or unknown/invalid. Your
     entries only: this stores, uploads, files, destroys
     and decides nothing and is not legal retention
     advice — retention duties come from law, contract
     and your regulator, verify officially, and never
     destroy a record on this page's say-so. Never type
     passwords, full account numbers, government IDs or
     safe combinations here; general place + short ref. */
  function planDocuments(job, input){
    input=input||{};
    var project=clip(input.project,160);
    var notes=clip(input.notes,600);
    function parseDate(v){
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'').trim());
      if(!m) return null;
      var t=Date.UTC(+m[1],+m[2]-1,+m[3]); var d=new Date(t);
      if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3]) return null;
      return t;
    }
    var asOf=clip(input.asOf,40), asOfT=parseDate(asOf);
    var withinRaw=clip(input.reviewWithin,40);
    var within=withinRaw===''?30:Number(withinRaw);
    var withinBad=!(isFinite(within)&&within>=0&&Math.floor(within)===within);
    if(withinBad) within=30;
    var flags=[];
    var items=String(input.items==null?'':input.items).split('\n')
      .map(function(s){return s.trim();}).filter(function(s){return !!s;})
      .map(function(line){
        var p=line.split('|').map(function(s){return s.trim();});
        return { doc:clip(p[0]||'',160), category:clip(p[1]||'',80),
          where:clip(p[2]||'',160), owner:clip(p[3]||'',120),
          issued:clip(p[4]||'',40), review:clip(p[5]||'',40),
          keepUntil:clip(p[6]||'',40),
          formatRaw:clip(p[7]||'',40).toLowerCase(),
          backupRaw:clip(p[8]||'',20).toLowerCase(),
          statusRaw:clip(p[9]||'',40).toLowerCase(),
          criticalRaw:clip(p[10]||'',20).toLowerCase(),
          ref:clip(p[11]||'',80) };
      });
    if(!project) flags.push('business, shop or practice not named — write whose records these are');
    if(asOfT==null) flags.push('no usable as-of date (YYYY-MM-DD) — review dates cannot be judged');
    if(withinBad) flags.push('review-soon window is not a whole number of days — 30 used; write your own window');
    if(!items.length) flags.push('no documents listed — one per line: document | category | where kept (general place only) | owner/responsible | issued/created YYYY-MM-DD | review YYYY-MM-DD (blank = none set) | keep-until YYYY-MM-DD (blank = keep indefinitely) | format paper/digital/both | backup copy yes/no | status current/superseded/archived/destroyed/missing | critical yes/no | ref (short code only)');
    var seen={}, valid=true;
    items.forEach(function(r){
      var label='"'+(r.doc||'?')+(r.category?' ('+r.category+')':'')+'"';
      r.label=label;
      if(!r.doc) flags.push('document name is missing on a line — write which record it is');
      if(!r.category) flags.push('no category written for: '+label+' — tax, contract, license, client, safety or your own word');
      if(!r.where) flags.push('no where-kept written for: '+label+' — general place only, never a safe combination or password');
      if(!r.owner) flags.push('no owner/responsible written for: '+label);
      r.issuedT=parseDate(r.issued);
      if(r.issuedT==null) flags.push('issued/created date is not a real YYYY-MM-DD date for: '+label);
      r.reviewT=r.review?parseDate(r.review):null;
      if(r.review&&r.reviewT==null){ valid=false;
        flags.push('review date is not a real YYYY-MM-DD date for: '+label); }
      r.keepT=r.keepUntil?parseDate(r.keepUntil):null;
      if(r.keepUntil&&r.keepT==null){ valid=false;
        flags.push('keep-until date is not a real YYYY-MM-DD date for: '+label); }
      if(r.issuedT!=null&&r.keepT!=null&&r.keepT<r.issuedT){ valid=false;
        flags.push('keep-until is before the issued/created date for: '+label+' — check the dates'); }
      if(r.reviewT!=null&&r.keepT!=null&&r.reviewT>r.keepT)
        flags.push('review date is after keep-until for: '+label+' — review before any disposal decision; check the dates');
      r.formatKnown=/^(paper|digital|both)$/.test(r.formatRaw);
      if(!r.formatKnown) flags.push('format not written as paper/digital/both for: '+label);
      r.backupKnown=/^(yes|no)$/.test(r.backupRaw);
      if(!r.backupKnown) flags.push('backup copy not written as yes/no for: '+label);
      r.statusKnown=/^(current|superseded|archived|destroyed|missing)$/.test(r.statusRaw);
      if(!r.statusKnown) flags.push('status not written as current/superseded/archived/destroyed/missing for: '+label);
      r.criticalKnown=/^(yes|no)$/.test(r.criticalRaw);
      if(!r.criticalKnown) flags.push('critical not written as yes/no for: '+label);
      r.critical=r.criticalRaw==='yes';
      if(r.ref.replace(/[^0-9a-z]/gi,'').length>12)
        flags.push('ref looks long for: '+label+' — keep only a short code or last digits here, never a full account or government ID number');
      var rk=(r.doc+'|'+r.ref).toLowerCase();
      if(r.ref&&seen[rk]) flags.push('same document and ref listed twice: '+label);
      if(r.ref) seen[rk]=true;
      r.usable=!!r.doc&&r.issuedT!=null&&r.formatKnown&&r.backupKnown&&
        r.statusKnown&&r.criticalKnown&&(!r.review||r.reviewT!=null)&&
        (!r.keepUntil||r.keepT!=null);
      r.live=r.usable&&(r.statusRaw==='current'||r.statusRaw==='archived');
      r.isMissing=r.usable&&r.statusRaw==='missing';
      r.reviewOverdue=r.live&&asOfT!=null&&r.reviewT!=null&&r.reviewT<asOfT;
      r.keepPassed=r.live&&!r.reviewOverdue&&asOfT!=null&&r.keepT!=null&&r.keepT<asOfT;
      r.noBackup=r.live&&r.critical&&r.backupRaw==='no'&&!r.reviewOverdue&&!r.keepPassed;
      r.reviewSoon=r.live&&!r.reviewOverdue&&!r.keepPassed&&!r.noBackup&&
        asOfT!=null&&r.reviewT!=null&&r.reviewT<=asOfT+within*86400000;
      r.ageDays=(asOfT!=null&&r.issuedT!=null)?Math.round((asOfT-r.issuedT)/86400000):null;
    });
    items.forEach(function(r){
      if(!r.usable) r.status='unknown';
      else if(r.isMissing) r.status='missing';
      else if(r.reviewOverdue) r.status='review-overdue';
      else if(r.keepPassed) r.status='keep-until-passed';
      else if(r.noBackup) r.status='critical-no-backup';
      else if(r.reviewSoon) r.status='review-soon';
      else r.status=r.statusRaw;
      if(r.status==='unknown') flags.push('UNKNOWN — no usable document, issued date, format, backup, status or critical flag to judge: '+r.label);
      if(r.isMissing) flags.push('MISSING'+(r.critical?' AND CRITICAL':'')+': '+r.label+
        ' — search where it was kept, ask the owner, and reconstruct from the issuer officially if needed; this page finds nothing');
      if(r.reviewOverdue) flags.push('REVIEW OVERDUE (was due '+r.review+'): '+r.label+
        ' — review it yourself and set the next date; this page reviews nothing');
      if(r.keepPassed) flags.push('KEEP-UNTIL PASSED ('+r.keepUntil+'): '+r.label+
        ' — that is a prompt to check law, contract and regulator duties officially before any disposal, never permission to destroy');
      if(r.noBackup) flags.push('CRITICAL WITH NO BACKUP COPY: '+r.label+
        ' — make a second copy yourself in a different place; one fire, flood or lost device should not erase it');
      if(r.reviewSoon) flags.push('review soon ('+r.review+'): '+r.label);
      if(r.usable&&r.statusRaw==='destroyed'&&r.critical)
        flags.push('critical record marked destroyed: '+r.label+' — make sure that was lawful and intended; the entry here proves nothing');
      if(r.live&&!r.review) flags.push('no review date set for: '+r.label+' — records without a review date drift');
    });
    var rank={unknown:0,missing:1,'review-overdue':2,'keep-until-passed':3,
      'critical-no-backup':4,'review-soon':5,current:6,archived:7,
      superseded:8,destroyed:9};
    var sorted=items.slice().sort(function(x,y){
      return (rank[x.status]-rank[y.status])||
        ((x.reviewT==null?9e15:x.reviewT)-(y.reviewT==null?9e15:y.reviewT))||
        x.doc.localeCompare(y.doc); });
    function count(st){ return items.filter(function(r){return r.status===st;}).length; }
    var unknown=count('unknown'), missing=count('missing'),
        reviewOverdue=items.filter(function(r){return r.reviewOverdue;}).length,
        keepPassed=items.filter(function(r){return r.keepPassed;}).length,
        noBackup=items.filter(function(r){return r.noBackup;}).length,
        reviewSoon=items.filter(function(r){return r.reviewSoon;}).length,
        criticalMissing=items.filter(function(r){return r.isMissing&&r.critical;}).length;
    var live=items.filter(function(r){return r.live;});
    var withBackup=live.filter(function(r){return r.backupRaw==='yes';}).length;
    var backupPct=live.length?Math.round(withBackup/live.length*100):null;
    var byCategory={}, byFormat={}, byStatus={};
    items.forEach(function(r){
      if(r.usable){
        var c=r.category||'(no category)';
        byCategory[c]=(byCategory[c]||0)+1;
        byFormat[r.formatRaw]=(byFormat[r.formatRaw]||0)+1;
        byStatus[r.statusRaw]=(byStatus[r.statusRaw]||0)+1;
      }
    });
    function topOf(map){
      return Object.keys(map).sort(function(a,b){
        return (map[b]-map[a])||a.localeCompare(b); })
        .slice(0,8).map(function(k){return k+' '+map[k];})
        .join(' · ')||'none yet';
    }
    var nextReview=live.filter(function(r){return r.reviewT!=null&&asOfT!=null&&r.reviewT>=asOfT;})
      .sort(function(a,b){return a.reviewT-b.reviewT;})[0]||null;
    var oldest=live.slice().sort(function(a,b){return a.issuedT-b.issuedT;})[0]||null;
    var gate=[!!project,asOfT!=null,items.length>0&&valid,
      unknown===0&&items.length>0,
      missing===0&&reviewOverdue===0&&items.length>0];
    var done=gate.filter(Boolean).length;
    var score=Math.round(done/gate.length*100);
    var ready=done===gate.length;
    var L=[job.title+' — DOCUMENTS & RECORDS RETENTION TRACKER (your entries, built on this device)',
      'Free to use. This stores, uploads, files, destroys',
      'and decides nothing, and is not legal retention',
      'advice — retention duties come from law, contract',
      'and your regulator, verify officially, and never',
      'destroy a record on this page\'s say-so. Never type',
      'passwords, full account numbers, government IDs or',
      'safe combinations here; general place + short ref.','',
      'BUSINESS / SHOP / PRACTICE: '+(project||'not named yet')+
        '  ·  AS OF: '+(asOf||'not dated yet')+
        '  ·  REVIEW-SOON WINDOW: '+within+' day(s)',
      'RECORDS-CURRENT: '+(ready?'yes — nothing missing or review-overdue, nothing unknown':
        'NOT CURRENT — clear the flags below')+
        '  ·  completeness '+score+'% ('+done+'/'+gate.length+')'+
        '  ·  documents '+items.length+' · unknown '+unknown+
        ' · missing '+missing+' (critical '+criticalMissing+')'+
        ' · review-overdue '+reviewOverdue+' · keep-until-passed '+keepPassed+
        ' · critical-no-backup '+noBackup+' · review-soon '+reviewSoon+
        ' · live (current+archived) '+live.length,
      'BACKUP: '+(backupPct!=null?withBackup+' of '+live.length+' live record(s) have a backup copy ('+backupPct+'%)':'no live records yet')+
        '  ·  NEXT REVIEW: '+(nextReview?nextReview.review+' '+nextReview.label:'none dated ahead')+
        '  ·  OLDEST LIVE: '+(oldest?oldest.issued+' '+oldest.label+
          (oldest.ageDays!=null?' ('+oldest.ageDays+' day(s) old)':''):'none yet'),
      'BY CATEGORY: '+topOf(byCategory),
      'BY FORMAT: '+topOf(byFormat)+'  ·  BY STATUS: '+topOf(byStatus),
      '','DOCUMENTS, PROBLEMS FIRST THEN SETTLED'];
    if(sorted.length) sorted.forEach(function(r){
      L.push('  ['+r.status.toUpperCase()+'] '+(r.doc||'?')+
        (r.category?' · '+r.category:'')+(r.where?' · kept '+r.where:'')+
        (r.owner?' · owner '+r.owner:'')+' · issued '+(r.issued||'?')+
        (r.review?' · review '+r.review:' · no review date')+
        (r.keepUntil?' · keep until '+r.keepUntil:' · keep indefinitely')+
        ' · '+(r.formatRaw||'?')+' · backup '+(r.backupRaw||'?')+
        ' · '+(r.statusRaw||'?')+(r.critical?' · critical':'')+
        (r.ref?' · ref '+r.ref:''));
    });
    else L.push('  (add one line per document: document | category | where kept | owner/responsible | issued/created YYYY-MM-DD | review YYYY-MM-DD | keep-until YYYY-MM-DD | format paper/digital/both | backup copy yes/no | status current/superseded/archived/destroyed/missing | critical yes/no | ref)');
    L.push('','Safety: '+safetyFor(job));
    if(notes) L.push('','NOTES (yours)','  '+notes);
    L.push('');
    if(flags.length){ L.push('FLAGS'); flags.forEach(function(f){ L.push('  ! '+f); }); L.push(''); }
    L.push('Next on this page: insurance policy & renewal',
      'tracker, asset & equipment register, expenses &',
      'receipts tracker. By Anonymous of Peace.');
    function csvCell(s){ s=String(s==null?'':s); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
    var csv=['document,category,where_kept,owner,issued,review,keep_until,format,backup_copy,status,critical,ref,computed_status']
      .concat(sorted.map(function(r){
        return [r.doc,r.category,r.where,r.owner,r.issued,r.review,
          r.keepUntil,r.formatRaw,r.backupRaw,r.statusRaw,
          r.criticalRaw,r.ref,r.status].map(csvCell).join(','); }))
      .join('\n')+'\n';
    return { project:project, items:items, unknown:unknown,
      missing:missing, criticalMissing:criticalMissing,
      reviewOverdue:reviewOverdue, keepPassed:keepPassed,
      noBackup:noBackup, reviewSoon:reviewSoon,
      live:live.length, withBackup:withBackup, backupPct:backupPct,
      byCategory:byCategory, byFormat:byFormat, byStatus:byStatus,
      score:score, ready:ready,
      flags:flags, text:L.join('\n'), csv:csv };
  }
  var api = { expand: expand, byId: byId, search: search, CALCS: CALCS, calc: calc, money: money,
    hashId: hashId, checklist: checklist, orgPlan: orgPlan, specSheet: specSheet, makeNeed: makeNeed,
    serviceFor: serviceFor, safetyFor: safetyFor, symptomsFor: symptomsFor, guidedFix: guidedFix,
    PRODUCTS: PRODUCTS, productById: productById, specialtiesFor: specialtiesFor, taskPlan: taskPlan,
    ORG_TYPES: ORG_TYPES, orgTypeById: orgTypeById, orgTypePlan: orgTypePlan,
    INDUSTRIES: INDUSTRIES, industriesFor: industriesFor, industryPlan: industryPlan,
    completeSet: completeSet, depthProfile: depthProfile, EMERGING: EMERGING, plainSummary: plainSummary,
    WEBSITE_TYPES: WEBSITE_TYPES, coverageAudit: coverageAudit, jobCoverageMap: jobCoverageMap,
    CASE_STATUSES: CASE_STATUSES, caseRecord: caseRecord, validateCase: validateCase, caseText: caseText,
    importCase: importCase, importCases: importCases, handoffPacket: handoffPacket,
    normalizeQuote: normalizeQuote, compareQuotes: compareQuotes, trackJob: trackJob,
    planAftercare: planAftercare, resolveProblem: resolveProblem,
    RESOLUTION_STAGES: RESOLUTION_STAGES, assessReadiness: assessReadiness,
    READINESS_STATES: READINESS_STATES, planSchedule: planSchedule, planParts: planParts, measureJob: measureJob, planTools: planTools, planPermits: planPermits, planCleanup: planCleanup, planEstimate: planEstimate, planWorkLog: planWorkLog, planIntake: planIntake, planHandover: planHandover, planRiskAssessment: planRiskAssessment, planQualityInspection: planQualityInspection, planTrainingTracker: planTrainingTracker, planIncidentReport: planIncidentReport, planInventory: planInventory, planRoster: planRoster, planMaintenance: planMaintenance, planSupplierOrders: planSupplierOrders, planReturns: planReturns, planPaymentsDue: planPaymentsDue, planWarranties: planWarranties, planLeads: planLeads, planContracts: planContracts, planServiceMenu: planServiceMenu, planAppointments: planAppointments, planReviews: planReviews, planReferrals: planReferrals, planExpenses: planExpenses, planAssets: planAssets, planInsurance: planInsurance, planDocuments: planDocuments };
  g.JobsCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
