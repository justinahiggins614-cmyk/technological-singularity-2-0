/* Hourly 2026-12-30 03:12: asset & equipment register, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planAssets === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
// happy path
const a = C.planAssets(plumber, { project:'Corner plumbing', asOf:'2026-12-30',
  items:'Pipe threader | TAG-104 | tools | van 2 | Sam | 2024-03-01 | 650 | 420 | good | in-use | yes | 2027-03-01\n' +
        'Drain camera | TAG-105 | tools | shop shelf |  | 2025-06-15 | 1200 | 900 | good | stored | no | 2027-06-15\n' +
        'Old auger | TAG-090 | tools | shop corner |  | 2019-01-10 | 300 | 40 | poor | retired | no | ' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.costTotal===1850 && a.valueTotal===1320, 'totals '+a.costTotal+'/'+a.valueTotal);
ok(a.byCategory.tools===1320 && a.byLocation['van 2']===420, 'category/location');
ok(a.byStatus['in-use']===1 && a.byStatus.stored===1 && !a.byStatus.retired, 'status counts');
ok(a.lost===0 && a.checkOverdue===0 && a.broken===0 && a.loanedOut===0, 'clean counts');
ok(a.avgAgeYears>0, 'age '+a.avgAgeYears);
ok(a.text.includes('REGISTER-CURRENT: yes'), 'ready wording');
ok(a.text.includes('values, insures, tracks and'), 'honesty');
ok(a.text.includes('not an appraisal'), 'appraisal honesty');
ok(a.text.includes('Never type passwords'), 'secret honesty');
ok(a.csv.startsWith('asset,tag_serial,category,location'), 'csv header');
ok(a.csv.includes('Pipe threader,TAG-104,tools,van 2,Sam,2024-03-01,650,420,good,in-use,yes,2027-03-01,in-use'), 'csv row '+a.csv);
// problems: unknown, lost, check-overdue, critical broken, loaned; ordering
const b = C.planAssets(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'Thermal camera | TAG-201 | tools |  | Jo | 2025-01-05 | 800 | 600 | good | lost | yes | \n' +
        'Ladder | TAG-202 | access | yard | Kim | 2023-05-01 | 250 | 150 | fair | loaned-out | no | 2026-12-01\n' +
        'Generator | TAG-203 | power | shop |  | 2022-09-01 | 900 | 300 | broken | stored | yes | 2027-01-01\n' +
        'Drill | TAG-204 | tools | van 1 | Sam | 2026-02-01 | 180 | 140 | good | in-use | no | 2027-02-01\n' +
        ' |  |  |  |  | 2026-13-40 | lots | many | shiny | somewhere | perhaps | ' });
ok(b.ready===false, 'gate closed');
ok(b.unknown===1 && b.lost===1 && b.checkOverdue===1 && b.broken===1 && b.criticalBroken===1 && b.loanedOut===1, 'counts '+b.flags);
ok(b.costTotal===1330 && b.valueTotal===590, 'money excludes lost/unknown '+b.costTotal+'/'+b.valueTotal);
for (const s of ['LOST AND CRITICAL','CHECK / RETURN OVERDUE','BROKEN AND CRITICAL',
                 'UNKNOWN','acquired date is not a real YYYY-MM-DD',
                 'purchase cost is not a usable amount',
                 'condition not written as good/fair/poor/broken',
                 'status not written as in-use/stored/loaned-out/repair/retired/lost',
                 'critical not written as yes/no'])
  ok(b.text.includes(s), 'flag: '+s);
const order = ['[UNKNOWN]','[LOST]','[CHECK-OVERDUE]','[BROKEN]','[IN-USE]']
  .map(s => b.text.indexOf(s));
ok(order.every((v,i) => v >= 0 && (i===0 || v > order[i-1])), 'problems-first order '+order);
// duplicates, conflicts, value>cost, loaned without holder/date
const c = C.planAssets(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'Saw | TAG-300 | tools | shop |  | 2024-01-01 | 200 | 260 | broken | in-use | no | \n' +
        'Saw 2 | TAG-300 | tools | shop |  | 2024-02-01 | 200 | 150 | good | loaned-out | no | ' });
for (const s of ['same tag/serial listed twice','broken but still marked in-use',
                 'current value is above purchase cost',
                 'loaned out but nobody is written as holding it',
                 'no return/check date written'])
  ok(c.text.includes(s), 'flag2: '+s);
// empty / missing project / bad as-of
const d = C.planAssets(plumber, { project:'', asOf:'soon', items:'' });
ok(d.ready===false && d.text.includes('no assets listed') &&
   d.text.includes('not named') && d.text.includes('no usable as-of date'), 'empty state');
// every occupation + product/universal shell carries it (core fn is job-agnostic; spot-check spread)
const sample = [D.jobs[0], D.jobs[Math.floor(D.jobs.length/2)], D.jobs[D.jobs.length-1]];
for (const j of sample) {
  const r = C.planAssets(C.expand(D, j), { project:'X', asOf:'2026-12-30',
    items:'Kit | T1 | tools | shelf |  | 2025-01-01 | 100 | 80 | good | stored | no | 2027-01-01' });
  ok(r.ready===true && r.text.includes(j.title), 'job shell: '+j.id);
}
ok(D.jobs.length===1858, 'directory 1858, got '+D.jobs.length);
// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['Asset and equipment register','astBtn','astDownload','astCsv','astCopy','planAssets'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('asset &amp; equipment register'), 'index mentions');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Asset and equipment register'), p+' parity');
  ok(t.includes('never type passwords, keys or safe combinations'), p+' honesty');
}
console.log(`assets: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
