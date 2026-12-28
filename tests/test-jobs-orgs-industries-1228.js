/* Hourly queue #4/#5 (2026-12-28): organization types + industry verticals.
   Corrected framing: service/product bundles, budget math, no fake staff. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(C.ORG_TYPES.length >= 24, 'org types >= 24: ' + C.ORG_TYPES.length);
ok(new Set(C.ORG_TYPES.map(t => t.id)).size === C.ORG_TYPES.length, 'org type ids unique');
ok(C.ORG_TYPES.every(t => C.byId(D, t.center)), 'every org center resolves');
for (const id of ['startup','clinic','restaurant','factory','agency','nonprofit','school','farm','retail-shop','workshop'])
  ok(!!C.orgTypeById(id), 'org type present: ' + id);

let bad = 0;
for (const t of C.ORG_TYPES) {
  const r = C.orgTypePlan(D, t.id, { setup: 5000, fixed: 3000, varCost: 20, price: 80, customers: 60 });
  if (r.breakEven !== 50 || r.profit !== 600) bad++;
  for (const s of ['No fake employees','30 / 60 / 90','SERVICE NETWORK','HONEST LABELS','job.html?id='])
    if (!r.text.includes(s)) bad++;
  if (/hire order|first hires|org chart/i.test(r.text)) bad++;
}
ok(bad === 0, 'all org plans: math 50/600, network, 30/60/90, no fake-staff framing, bad=' + bad);
const never = C.orgTypePlan(D, 'startup', { fixed: 1000, varCost: 90, price: 80, customers: 10 });
ok(never.text.includes('NEVER at this price'), 'negative margin break-even honest');
ok(C.orgTypePlan(D, 'nope', {}).type.id === 'general-business', 'unknown org type falls back labeled bundle');

ok(C.INDUSTRIES.length >= 16, 'industries >= 16: ' + C.INDUSTRIES.length);
let vTotal = 0, vBad = 0;
for (const j of D.jobs) {
  const e = C.expand(D, j), vs = C.industriesFor(e);
  vTotal += vs.length;
  if (vs.length !== C.INDUSTRIES.length || vs.some(v => !v.href.startsWith('job.html?need=') || !v.generated)) vBad++;
}
ok(vBad === 0, 'every occupation x every industry vertical, bad=' + vBad);
ok(vTotal === D.total * C.INDUSTRIES.length, 'vertical pages generated-on-spot: ' + vTotal);
const ip = C.industryPlan(D, C.byId(D, 'frontend-engineer'), 'Healthcare');
ok(ip.includes('WHAT CHANGES IN HEALTHCARE') && ip.includes('No fake employees') && ip.includes('cloud vision not deployed'), 'industry plan honest + adapted');

const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs/index.html'), 'utf8');
ok(hub.includes('orgTypeBtn') && hub.includes('ORG_TYPES') && hub.includes('break-even'), 'hub wires org types');
const job = fs.readFileSync(path.join(__dirname, '..', 'jobs/job.html'), 'utf8');
ok(job.includes('Industry verticals') && job.includes('industriesFor'), 'job page wires industry verticals');
console.log('jobs-orgs-industries-1228: ' + pass + '/' + (pass + fail) + ' (' + C.ORG_TYPES.length + ' org types, ' + vTotal + ' industry verticals)');
process.exit(fail ? 1 : 0);
