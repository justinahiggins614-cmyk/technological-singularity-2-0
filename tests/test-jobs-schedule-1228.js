/* Hourly 2026-12-28 18:12: schedule planner, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.planSchedule === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber'));

// 2027-01-04 is a Monday. 16h + 25% buffer = 20h at 8h/day = 3 sessions.
const a = C.planSchedule(plumber, { task: 'Replace faucet, test; done', startDate: '2027-01-04',
  startTime: '09:00', workHours: 16, hoursPerDay: 8, bufferPct: 25,
  prepDaysBefore: 2, followUpDaysAfter: 7, today: '2026-12-28' });
ok(a.bufferedHours === 20 && a.workDays === 3, 'buffer/day math');
ok(a.sessions.map(s => s.date).join() === '2027-01-04,2027-01-05,2027-01-06', 'session dates');
ok(a.sessions[0].weekday === 'Monday' && a.sessions[2].hours === 4 && a.sessions[2].end === '13:00', 'last partial session');
ok(a.finishDate === '2027-01-06', 'finish date');
ok(a.milestones.length === 5 && a.milestones[0].date === '2027-01-02' &&
   a.milestones[2].date === '2027-01-05' && a.milestones[4].date === '2027-01-13', 'milestones');
ok(a.flags.length === 0, 'no flags on clean plan: ' + a.flags.join('|'));
ok(a.text.includes('Shut off the water'), 'trade safety line');

// weekend skipping: Fri 2027-01-08 start, 3 days -> Fri, Mon, Tue
const w = C.planSchedule(plumber, { task: 'x', startDate: '2027-01-08', workHours: 24,
  hoursPerDay: 8, bufferPct: 0, skipWeekends: true, today: '2026-12-28' });
ok(w.sessions.map(s => s.date).join() === '2027-01-08,2027-01-11,2027-01-12', 'skip weekends ' + w.sessions.map(s => s.date));
ok(w.flags.some(f => f.includes('no buffer')), 'no-buffer flag');

// ics: structure, escaping, events = prep + 3 sessions + follow-up
ok(a.ics.startsWith('BEGIN:VCALENDAR\r\n') && a.ics.trimEnd().endsWith('END:VCALENDAR'), 'ics envelope');
ok((a.ics.match(/BEGIN:VEVENT/g) || []).length === 5, 'ics event count');
ok(a.ics.includes('DTSTART:20270104T090000') && a.ics.includes('DTEND:20270106T130000'), 'ics stamps');
ok(a.ics.includes('Replace faucet\\, test\\; done'), 'ics escaping');
ok(a.ics.includes('UID:') && a.ics.includes('@jobs-singularity'), 'ics uid');
const a2 = C.planSchedule(plumber, { task: 'Replace faucet, test; done', startDate: '2027-01-04',
  startTime: '09:00', workHours: 16, hoursPerDay: 8, bufferPct: 25,
  prepDaysBefore: 2, followUpDaysAfter: 7, today: '2026-12-28' });
ok(a2.ics === a.ics, 'ics deterministic');

// flags: past start, prep past, invalid date, no hours, long day, marathon
const p = C.planSchedule(plumber, { task: 'x', startDate: '2026-12-20', workHours: 4,
  today: '2026-12-28' });
ok(p.flags.some(f => f.includes('in the past')), 'past start flag');
const pp = C.planSchedule(plumber, { task: 'x', startDate: '2026-12-29', workHours: 4,
  prepDaysBefore: 5, today: '2026-12-28' });
ok(pp.flags.some(f => f.includes('prep-by')), 'prep past flag');
const bad = C.planSchedule(plumber, { startDate: '2027-02-30', workHours: 0, hoursPerDay: 99 });
ok(bad.startDate === null && bad.workDays === 0 && bad.sessions.length === 0, 'invalid date sanitized');
ok(bad.hoursPerDay === 16, 'hours/day capped');
for (const s of ['no task written', 'no valid start date', 'no work hours', 'very long day'])
  ok(bad.flags.some(f => f.includes(s)), 'flag: ' + s);
const m = C.planSchedule(plumber, { task: 'x', startDate: '2027-01-04', workHours: 14,
  hoursPerDay: 16, bufferPct: 0, today: '2026-12-28' });
ok(m.flags.some(f => f.includes('marathon')), 'marathon flag');
const big = C.planSchedule(plumber, { task: 'x', startDate: '2027-01-04', workHours: 800,
  hoursPerDay: 8, bufferPct: 0, today: '2026-12-28' });
ok(big.workDays === 100 && (big.ics.match(/BEGIN:VEVENT/g) || []).length <= 62, 'ics capped at 60 sessions');
ok(big.flags.some(f => f.includes('first 60')), 'cap flag');

// defaults: 9am start, 8h/day
const d = C.planSchedule(plumber, { task: 'x', startDate: '2027-01-04', workHours: 8, today: '2026-12-28' });
ok(d.startTime === '09:00' && d.hoursPerDay === 8, 'defaults');

// honesty labels
for (const s of ['SCHEDULE PLAN', 'No fake employees', 'Nothing is booked',
                 'MILESTONES', 'SESSIONS', 'Anonymous of Peace'])
  ok(a.text.includes(s), 'text: ' + s);

// every occupation + product + universal
let badCount = 0;
for (const j of D.jobs) {
  const r = C.planSchedule(C.expand(D, j), { task: 'Job', startDate: '2027-01-04',
    workHours: 8, today: '2026-12-28' });
  if (!r.text.includes(j.title) || !r.ics.includes('BEGIN:VEVENT') || r.workDays < 1) badCount++;
}
ok(badCount === 0, 'all ' + D.jobs.length + ' occupations schedule capable, bad=' + badCount);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.planSchedule(C.expand(D, prod), { task: 'Make it', startDate: '2027-01-04', workHours: 8 })
  .text.includes('SCHEDULE'), 'product schedule');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.planSchedule(need, { task: 'Weave', startDate: '2027-01-04', workHours: 8 })
  .text.includes(need.title), 'universal new-need schedule');

// page wiring + accessible parity
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Schedule it — sessions, milestones, calendar file', 'schBtn', 'planSchedule',
                 'schIcs', 'nothing is booked or sent for you', 'aria-live="polite"'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('schedule planner'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const tx = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(tx.includes('Schedule planner') && tx.includes('.ics calendar file'), f + ' parity');
}
console.log('schedule: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
