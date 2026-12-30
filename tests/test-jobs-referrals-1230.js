/* Hourly 2026-12-30 01:12: referral & partner tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planReferrals === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
// happy path
const a = C.planReferrals(plumber, { project:'Corner plumbing', asOf:'2026-12-30', windowDays:'7',
  items:'in | Ada Realty | text | Lopez kitchen | leak repair | 2026-12-20 | won | 850 | 50 | paid | yes | \n' +
        'out | Ben Electric | call | Nguyen panel | panel swap | 2026-12-22 | won | 1200 | 0 | none | yes | \n' +
        'in | Ada Realty | text | Park bath | drain clear | 2026-12-28 | quoted | 400 | 25 | owed | yes | 2027-01-02\n' +
        'in | Cid Homes | email | Diaz quote | repipe quote | 2026-12-29 | new | 3000 |  | none | no | 2027-01-03' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.byDirection.in===3 && a.byDirection.out===1, 'direction');
ok(a.byStatus.won===2 && a.byStatus.quoted===1 && a.byStatus['new']===1, 'status');
ok(a.wonInValue===850 && a.wonOutValue===1200 && a.openValue===3400, 'values');
ok(a.feesOwed===25 && a.feesPaid===50 && a.feeOwedCount===1, 'fees');
ok(a.conversion===100, 'conversion '+a.conversion);
ok(a.text.includes('REFERRALS-CURRENT: yes'), 'ready wording');
ok(a.text.includes('messages, thanks and pays nobody'), 'honesty');
ok(a.text.includes('some fields ban kickbacks'), 'kickback honesty');
ok(a.csv.startsWith('direction,partner,contact_how,client_ref'), 'csv header');
ok(a.csv.includes('in,Ada Realty,text,Lopez kitchen,leak repair,2026-12-20,won,850,50,paid,yes,,won'), 'csv row '+a.csv);
// problems: unknown, follow-up overdue both ways, unthanked overdue, fee owed; ordering; blank window=7
const b = C.planReferrals(plumber, { project:'Shop', asOf:'2026-12-30', windowDays:'',
  items:'in | Eve | text | job one | fix | 2026-12-10 | new | 500 |  | none | no | \n' +
        'in | Fay | call | job two | fix | 2026-12-25 | contacted | 600 |  | none | no | 2026-12-28\n' +
        'in | Gil | text | job three | fix | 2026-12-15 | won | 900 | 40 | owed | no | \n' +
        'out | Hal | email | job four | fix | 2026-12-28 | lost | 700 |  | none | yes | \n' +
        'sideways | Ida |  |  |  | 2026-13-40 | pending | lots | -5 | maybe | perhaps | 2026-12-01' });
ok(b.ready===false && b.windowDays===7, 'gate closed, blank window 7');
ok(b.unknown===1 && b.followOverdue===2 && b.unthankedOverdue===1, 'counts '+b.flags);
ok(b.feesOwed===40 && b.conversion===50, 'fee/conversion');
for (const s of ['FOLLOW-UP OVERDUE','WON BUT UNTHANKED OVERDUE','REFERRAL FEE STILL OWED',
                 'UNKNOWN','direction not written as in/out',
                 'status not written as new/contacted/quoted/won/lost',
                 'date referred is not a real YYYY-MM-DD',
                 'job value is not a usable amount',
                 'fee status not written as owed/paid/waived/none',
                 'thanked not written as yes/no'])
  ok(b.flags.some(x=>x.includes(s)), 'flag: '+s);
const bl=b.text.slice(b.text.indexOf('REFERRALS, PROBLEMS'));
ok(bl.indexOf('Ida') < bl.indexOf('Eve'), 'unknown first');
ok(bl.indexOf('Eve') < bl.indexOf('Gil'), 'follow-up before unthanked');
ok(bl.indexOf('Gil') < bl.indexOf('Hal'), 'unthanked/fee before lost');
// window boundary: new age 7 not overdue, age 8 overdue; won unthanked age 7 ok
const c = C.planReferrals(plumber, { project:'Shop', asOf:'2026-12-30', windowDays:'7',
  items:'in | Kim | text | job | fix | 2026-12-23 | new | 100 |  | none | no | ' });
ok(c.ready===true && c.followOverdue===0, 'age 7 = window '+c.flags);
const d = C.planReferrals(plumber, { project:'Shop', asOf:'2026-12-30', windowDays:'7',
  items:'in | Kim | text | job | fix | 2026-12-22 | new | 100 |  | none | no | ' });
ok(d.ready===false && d.followOverdue===1, 'age 8 > window');
// fee owed alone does not close gate; follow-up today not overdue
const e = C.planReferrals(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'in | Kim | text | job | fix | 2026-12-29 | quoted | 100 | 10 | owed | yes | 2026-12-30' });
ok(e.ready===true && e.feesOwed===10, 'fee owed flagged not gating '+e.flags);
// empty
const g = C.planReferrals(plumber, {});
ok(g.ready===false && g.score===0 && g.conversion===null, 'empty '+g.score);
for (const s of ['business, shop or practice not named','no usable as-of date','no referrals listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad combos: fee amount with none, owed without amount, duplicate, future, follow-up before referred
const h = C.planReferrals(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'in | Lee | text | x | fix | 2026-12-20 | won | 100 | 20 | none | yes | \n' +
        'in | Lee | text | x | fix | 2026-12-20 | won | 100 |  | owed | yes | \n' +
        'in | Mia | text | y | fix | 2027-01-05 | new | 100 |  | none | no | 2027-01-01' });
for (const s of ['fee amount written but fee status is none',
                 'fee status is owed but no fee amount',
                 'same direction, partner, client and date listed twice',
                 'date referred is after the as-of date',
                 'next follow-up is before the date referred'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
// csv escaping
const j = C.planReferrals(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'in | "Fix, fast" Co | text | x | fix | 2026-12-29 | won | 100 |  | none | yes | ' });
ok(j.ready===true && j.csv.includes('"Fix, fast"'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['refBtn','planReferrals','Referral &amp; partner tracker','aria-live'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('referral &amp; partner tracker'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Referral and partner tracker'), p+' parity');
  ok(t.includes('some fields ban kickbacks'), p+' honesty');
}
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planReferrals(C.expand(D, C.byId(D,id)), { project:'X', asOf:'2026-12-30',
    items:'in | A | text | client | service | 2026-12-29 | won | 100 |  | none | yes | ' });
  ok(r.ready===true, id+' ready');
}
console.log('referrals: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
