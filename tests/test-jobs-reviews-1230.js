/* Hourly 2026-12-30 00:12: customer reviews & feedback tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planReviews === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
// happy path: derived sentiment, averages, distribution, response stats
const a = C.planReviews(plumber, { project:'Corner plumbing', asOf:'2026-12-30', windowDays:'3',
  items:'Google | Ada L. | 2026-12-28 | 5 | leak repair #104 | fast and tidy |  | responded | 2026-12-29 | Sam\n' +
        'Yelp | Ben R. | 2026-12-27 | 4 | drain clear | good, bit pricey |  | resolved | 2026-12-30 | Sam\n' +
        'Google | Cid M. | 2026-12-29 | 3 | quote visit | average |  | responded | 2026-12-30 | Jo\n' +
        'Nextdoor | Dee P. | 2026-12-30 |  | inspection | kind crew | positive | new |  | Jo' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.byStatus['new']===1 && a.byStatus.responded===2 && a.byStatus.resolved===1, 'by status');
ok(a.bySentiment.positive===3 && a.bySentiment.neutral===1 && a.bySentiment.negative===0, 'derived sentiment '+JSON.stringify(a.bySentiment));
ok(a.bySource.Google===2 && a.bySource.Yelp===1 && a.bySource.Nextdoor===1, 'by source');
ok(a.averageRating===4 && a.rated===3, 'average rating entered only '+a.averageRating);
ok(a.distribution['5']===1 && a.distribution['4']===1 && a.distribution['3']===1 &&
   a.distribution['2']===0 && a.distribution['1']===0, 'distribution');
ok(a.responseRate===75, 'response rate '+a.responseRate);
ok(a.avgResponseDays===1.7, 'avg days to respond '+a.avgResponseDays);
ok(a.overdueUnresponded===0 && a.negativeOverdue===0 && a.unknown===0, 'no overdue');
ok(a.text.includes('REVIEWS-CURRENT: yes'), 'ready wording');
ok(a.text.includes('posts, replies, messages and removes'), 'honesty');
ok(a.text.includes('Never post or'), 'never fake reviews');
ok(a.csv.startsWith('source,reviewer,date,rating,service_ref'), 'csv header');
ok(a.csv.includes('Google,Ada L.,2026-12-28,5,leak repair #104,fast and tidy,positive,responded,2026-12-29,Sam,responded'), 'csv row '+a.csv);
// problems: unknown, negative overdue (blank window = 3), negative fresh,
// unresponded overdue, escalated, flagged block the gate; ordering
const b = C.planReviews(plumber, { project:'Shop', asOf:'2026-12-30', windowDays:'',
  items:'Google | Eve | 2026-12-20 | 1 | job one | flooded the kitchen |  | new |  | Sam\n' +
        'Yelp | Fay | 2026-12-29 | 2 | job two | late and rude |  | new |  | Sam\n' +
        'Google | Gil | 2026-12-10 | 5 | job three | great |  | new |  | Jo\n' +
        'Bing | Hal | 2026-12-15 | 2 | job four | billing dispute | negative | escalated |  | Jo\n' +
        'Bing | Ida | 2026-12-16 | 1 | job five | looks fake | negative | flagged |  | Jo\n' +
        '??? | Jay | 2026-13-40 | 9 |  |  | angry | pending |  | ' });
ok(b.ready===false, 'gate closed');
ok(b.windowDays===3, 'blank window = 3');
ok(b.unknown===1 && b.negativeOverdue===1 && b.negativeUnresponded===1, 'counts '+b.flags);
ok(b.overdueUnresponded===2, 'overdue unresponded incl positive '+b.overdueUnresponded);
ok(b.escalated===1 && b.flagged===1, 'escalated/flagged');
for (const s of ['NEGATIVE UNRESPONDED OVERDUE','NEGATIVE UNRESPONDED (',
                 'UNRESPONDED OVERDUE','ESCALATED, still unresolved',
                 'FLAGGED, still unresolved','UNKNOWN',
                 'rating is not a whole number 1-5',
                 'sentiment not written as positive/neutral/negative',
                 'status not written as new/responded/resolved/escalated/flagged',
                 'date is not a real YYYY-MM-DD'])
  ok(b.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(b.text.indexOf('Jay') < b.text.indexOf('Eve'), 'unknown first');
ok(b.text.indexOf('Eve') < b.text.indexOf('Fay'), 'negative overdue before fresh negative');
ok(b.text.indexOf('Fay') < b.text.indexOf('Gil'), 'negative before other unresponded');
ok(b.text.indexOf('Gil') < b.text.indexOf('Hal'), 'unresponded before escalated');
ok(b.averageRating===2.2, 'average excludes bad rating '+b.averageRating);
// negative within window alone does not close gate; overdue does
const c = C.planReviews(plumber, { project:'Shop', asOf:'2026-12-30', windowDays:'3',
  items:'Google | Kim | 2026-12-28 | 2 | job | meh |  | new |  | Sam' });
ok(c.ready===true && c.negativeUnresponded===1, 'fresh negative still current '+c.flags);
const d = C.planReviews(plumber, { project:'Shop', asOf:'2026-12-30', windowDays:'3',
  items:'Google | Kim | 2026-12-26 | 2 | job | meh |  | new |  | Sam' });
ok(d.ready===false && d.negativeOverdue===1, 'age 4 > window 3 overdue');
const e = C.planReviews(plumber, { project:'Shop', asOf:'2026-12-30', windowDays:'3',
  items:'Google | Kim | 2026-12-27 | 2 | job | meh |  | new |  | Sam' });
ok(e.ready===true && e.negativeOverdue===0, 'age 3 = window not overdue');
// empty
const g = C.planReviews(plumber, {});
ok(g.ready===false && g.score===0 && g.averageRating===null && g.avgResponseDays===null, 'empty '+g.score);
for (const s of ['business, shop or place not named','no usable as-of date','no reviews listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values: response before review, responded w/o date, duplicate,
// no sentiment+no rating, missing owner on negative, future date
const h = C.planReviews(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'Google | Lee | 2026-12-20 | 5 | x | great |  | responded | 2026-12-19 | Sam\n' +
        'Google | Lee | 2026-12-20 | 5 | x | great |  | responded |  | Sam\n' +
        'Yelp | Mia | 2027-01-05 |  | x | words |  | new |  | \n' +
        'Yelp | Ned | 2026-12-29 | 1 | x | awful |  | new |  | ' });
for (const s of ['response date is before the review date',
                 'marked responded but no response date',
                 'same source, reviewer and date listed twice',
                 'no sentiment and no rating to derive it from',
                 'review date is after the as-of date',
                 'no follow-up owner written'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false && h.unknown===1, 'unclassifiable is unknown');
// explicit sentiment wins over rating; csv escaping
const j = C.planReviews(plumber, { project:'Shop', asOf:'2026-12-30',
  items:'Google | "Fix, fast" fan | 2026-12-29 | 5 | x | stars but words unhappy | negative | responded | 2026-12-30 | Sam' });
ok(j.bySentiment.negative===1 && j.ready===true, 'explicit sentiment wins '+j.flags);
ok(j.csv.includes('Google,"""Fix, fast"" fan",2026-12-29,5,x,stars but words unhappy,negative,responded,2026-12-30,Sam,responded'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['revBtn','planReviews','Customer reviews &amp; feedback tracker','aria-live'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('customer reviews &amp; feedback tracker'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Customer reviews and feedback tracker'), p+' parity');
  ok(t.includes('never post or solicit fake reviews'), p+' honesty');
}
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planReviews(C.expand(D, C.byId(D,id)), { project:'X', asOf:'2026-12-30',
    items:'Google | A | 2026-12-29 | 5 | service | happy |  | responded | 2026-12-30 | Sam' });
  ok(r.ready===true, id+' ready');
}
console.log('reviews: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
