/* Hourly queue #2/#3: specialty depth + task-level mini-services, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
let bad = 0, specTotal = 0, taskTotal = 0;
for (const j of D.jobs) {
  const e = C.expand(D, j), specs = C.specialtiesFor(e);
  specTotal += specs.length;
  if (specs.length < 5 || specs.some(s => !s.href.startsWith('job.html?need=') || !s.generated)) bad++;
  e.tasks.forEach((t, i) => {
    taskTotal++;
    const p = C.taskPlan(D, e, i, 'test goal');
    if (!p.includes(t) || !p.includes('SAFETY FIRST') || !p.includes('VERIFY') || !p.includes('No fake employees')) bad++;
  });
}
ok(bad === 0, 'all occupations specialties+task plans, bad=' + bad);
ok(specTotal >= D.total * 5, 'specialty pages generated-on-spot: ' + specTotal);
ok(taskTotal >= D.total * 3, 'task mini-services: ' + taskTotal);
ok(C.specialtiesFor(C.byId(D, 'registered-nurse')).some(s => s.modifier === 'ICU'), 'nurse ICU specialty');
ok(C.specialtiesFor(C.byId(D, 'plumber')).some(s => /Drain/.test(s.modifier)), 'plumber drain specialty');
const job = fs.readFileSync(path.join(__dirname, '..', 'jobs/job.html'), 'utf8');
ok(job.includes('Task mini-services') && job.includes('specialtiesFor') && job.includes('taskBtn'), 'job page wires tasks+specialties');
console.log('jobs-tasks-specialties-1227: ' + pass + '/' + (pass + fail) + ' (' + specTotal + ' specialties, ' + taskTotal + ' task services)');
process.exit(fail ? 1 : 0);
