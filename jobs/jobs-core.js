/* Singularity Jobs Universe core — calculator, generator, org builder,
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
    return null;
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
      'Goal: ' + (goal || 'Do the job well, safely, and prove it with the outputs below.'), '', 'CORE TASKS'];
    job.tasks.forEach(function (t, i) { L.push('[ ] ' + (i + 1) + '. ' + t); });
    L.push('', 'TOOLS', job.tools.join(' · '), '', 'DELIVERABLES TO PRODUCE');
    job.outputs.forEach(function (o) { L.push('[ ] ' + o); });
    L.push('', 'BEFORE YOU START', '[ ] Confirm scope, deadline, price/terms in writing',
      '[ ] Check licensing/credential/insurance requirements where required',
      '[ ] Safety + privacy check for people, data and property',
      '', 'Filed in Singularity Jobs Universe · ' + hashId(job.id) + ' · Free to use · By Anonymous of Peace');
    return L.join('\n');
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
    var L = ['Organization plan — built around ' + job.title, 'Field: ' + job.field + ' · Team size: ' + team.length, '',
      'TEAM (hire/assign in this order)'];
    team.forEach(function (j, i) {
      L.push((i + 1) + '. ' + j.title + ' — ' + (j.org || j.family));
      L.push('   Owns: ' + j.outputs.slice(0, 2).join('; '));
      L.push('   Page: job.html?id=' + j.id);
    });
    L.push('', 'HOW THEY NETWORK',
      '- ' + job.title + ' is the center; each teammate hands off through the deliverables above.',
      '- Daily: 15-minute standup on blockers. Weekly: numbers, quality, next week plan.',
      '- Every role gets its own website page (above) with calculator + generator + AI help.',
      '- Add roles from the works-with network as demand proves out; do not hire ahead of work.',
      '', 'FIRST 30 DAYS', '[ ] Week 1: offers, prices, tools, checklists live',
      '[ ] Week 2: first customers/cases, measure time and quality',
      '[ ] Week 3: fix the biggest bottleneck, document the process',
      '[ ] Week 4: review money, safety, satisfaction; decide next hire',
      '', 'Filed in Singularity Jobs Universe · ' + hashId(job.id + ':' + size) + ' · Free to use · By Anonymous of Peace');
    return { text: L.join('\n'), team: team };
  }
  function specSheet(D, job) {
    var L = [job.title + ' — job website specification', 'Filed: ' + hashId(job.id),
      'Field: ' + job.field + ' · Family: ' + job.family + ' · Organization role: ' + job.org, '',
      'WHAT THIS JOB DOES', job.tasks.map(function (t) { return '- ' + t; }).join('\n'), '',
      'TOOLS', job.tools.join(' · '), '', 'GENERATOR OUTPUTS', job.outputs.map(function (o) { return '- ' + o; }).join('\n'), '',
      'CALCULATOR', (CALCS[job.calc] || CALCS.rate).label + ' — real math on the job page, your numbers in, answer out.', '',
      'WORKS WITH (organization network)'];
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
      org: 'New role — center of its own organization network' };
    var text = specSheet(D, job) + '\n\nGENERATED ON THE SPOT\nThis job was not in the directory, so the universal generator made its full website spec now.\nFiled locally as ' + hashId(id + ':' + need) + '. Hourly coverage adds it to the directory permanently.\nSpeck route: ask Singularity "Make a ' + title + ' speck" for the full specification.';
    return { job: job, text: text, filedId: hashId(id + ':' + need) };
  }
  var api = { expand: expand, byId: byId, search: search, CALCS: CALCS, calc: calc, money: money,
    hashId: hashId, checklist: checklist, orgPlan: orgPlan, specSheet: specSheet, makeNeed: makeNeed };
  g.JobsCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
