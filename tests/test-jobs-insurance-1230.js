/* Hourly 2026-12-30 04:12: insurance policy & renewal tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planInsurance === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
// happy path: monthly + yearly + one-time
const a = C.planInsurance(plumber, { project:'Corner plumbing', asOf:'2026-12-30', renewWithin:'',
  items:'General liability | Provider Co | liability | 4821 | third-party injury and property | 2026-07-01 | 2027-07-01 | 145 | monthly | 1000 | 1000000 | none | yes | 2027-06-01\n' +
        'Tools cover | Provider Co | property | 4822 | tools in van and shop | 2026-01-15 | 2027-06-15 | 600 | yearly | 500 | 25000 | closed | no | \n' +
        'Event cover | Events Mutual | liability | 9910 | one market day | 2026-12-01 | 2027-03-01 | 90 | one-time | 0 | 500000 | none | no | ' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.annualTotal===2340, 'annualized 145*12+600 '+a.annualTotal);
ok(a.oneTimeTotal===90, 'one-time separate '+a.oneTimeTotal);
ok(a.limitTotal===1525000, 'limits '+a.limitTotal);
ok(a.avgDeductible===500, 'avg deductible '+a.avgDeductible);
ok(a.byType.liability===1740 && a.byType.property===600, 'by type');
ok(a.byProvider['Provider Co']===2340, 'by provider');
ok(a.expired===0 && a.renewOverdue===0 && a.claimOpen===0 && a.expiringSoon===0, 'clean counts');
ok(a.text.includes('COVER-CURRENT: yes'), 'ready wording');
ok(a.text.includes('not a coverage determination'), 'honesty');
ok(a.text.includes('policy paper wins'), 'paper wins');
ok(a.text.includes('Never'), 'secret honesty');
ok(a.text.includes('NEXT EXPIRY: 2027-03-01'), 'next expiry');
ok(a.csv.startsWith('policy,provider,type,policy_ref_last_digits'), 'csv header');
ok(a.csv.includes('General liability,Provider Co,liability,4821,third-party injury and property,2026-07-01,2027-07-01,145,monthly,1740,1000,1000000,none,yes,2027-06-01,active'), 'csv row '+a.csv);
// problems: unknown, claim-open, expired critical, renew-overdue, expiring-soon; ordering
const b = C.planInsurance(plumber, { project:'Shop', asOf:'2026-12-30', renewWithin:'45',
  items:'Van cover | Auto Mutual | vehicle | 2210 | work van | 2026-02-01 | 2027-02-01 | 210 | monthly | 1000 | 300000 | open | yes | 2027-01-15\n' +
        'Liability | Provider Co | liability | 4821 | third-party | 2025-07-01 | 2026-07-01 | 145 | monthly | 1000 | 1000000 | none | yes | \n' +
        'Property | Provider Co | property | 4822 | shop contents | 2026-03-01 | 2027-03-01 | 300 | quarterly | 500 | 50000 | none | no | 2026-12-01\n' +
        'Professional | Pro Mutual | professional | 7731 | advice errors | 2026-01-20 | 2027-01-20 | 900 | yearly | 2500 | 500000 | denied | yes | \n' +
        ' |  |  |  |  | 2026-13-40 | soon | lots | weekly | many | plenty | pending | perhaps | ' });
ok(b.ready===false, 'gate closed');
ok(b.unknown===1 && b.claimOpen===1 && b.expired===1 && b.criticalExpired===1 &&
   b.renewOverdue===1 && b.expiringSoon===2, 'counts '+b.flags);
ok(b.annualTotal===2520+1200+900, 'annual excludes expired/unknown '+b.annualTotal);
for (const s of ['CLAIM OPEN','EXPIRED AND CRITICAL','RENEW-BY PASSED','expiring soon',
                 'claim denied','UNKNOWN',
                 'starts date is not a real YYYY-MM-DD',
                 'premium is not a usable amount',
                 'premium cycle not written as monthly/quarterly/yearly/one-time',
                 'claim status not written as none/open/closed/denied',
                 'critical not written as yes/no'])
  ok(b.text.includes(s), 'flag: '+s);
const order = ['[UNKNOWN]','[CLAIM-OPEN]','[EXPIRED]','[RENEW-OVERDUE]','[EXPIRING-SOON]']
  .map(s => b.text.indexOf(s));
ok(order.every((v,i) => v >= 0 && (i===0 || v > order[i-1])), 'problems-first order '+order);
// duplicates, long ref, deductible>=limit, renew after expiry, not started, bad window
const c = C.planInsurance(plumber, { project:'Shop', asOf:'2026-12-30', renewWithin:'soon',
  items:'Cover A | Provider Co | liability | 12345678901 | x | 2027-02-01 | 2028-02-01 | 100 | yearly | 5000 | 4000 | none | no | 2028-03-01\n' +
        'Cover B | Provider Co | liability | 12345678901 | y | 2026-02-01 | 2027-02-01 | 100 | yearly | 500 | 40000 | none | no | ' });
for (const s of ['same provider and policy ref listed twice',
                 'policy ref looks long',
                 'deductible is at or above the coverage limit',
                 'renew-by is after the expires date',
                 'cover has not started yet',
                 'expiring-soon window is not a whole number'])
  ok(c.text.includes(s), 'flag2: '+s);
// empty / missing project / bad as-of
const d = C.planInsurance(plumber, { project:'', asOf:'soon', items:'' });
ok(d.ready===false && d.text.includes('no policies listed') &&
   d.text.includes('not named') && d.text.includes('no usable as-of date'), 'empty state');
// every occupation + product/universal shell carries it (core fn is job-agnostic; spot-check spread)
const sample = [D.jobs[0], D.jobs[Math.floor(D.jobs.length/2)], D.jobs[D.jobs.length-1]];
for (const j of sample) {
  const r = C.planInsurance(C.expand(D, j), { project:'X', asOf:'2026-12-30',
    items:'Liability | P | liability | 1234 | third-party | 2026-07-01 | 2027-07-01 | 100 | yearly | 500 | 100000 | none | yes | ' });
  ok(r.ready===true && r.text.includes(j.title), 'job shell: '+j.id);
}
ok(D.jobs.length===1858, 'directory 1858, got '+D.jobs.length);
// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['Insurance policy and renewal tracker','insBtn','insDownload','insCsv','insCopy','planInsurance'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('insurance policy &amp; renewal tracker'), 'index mentions');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Insurance policy and renewal tracker'), p+' parity');
  ok(t.includes('never type a full policy number'), p+' honesty');
}
console.log(`insurance: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
