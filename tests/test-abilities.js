/* Ability router: main chat uses all website abilities, backend behind. */
const fs = require('fs'), path = require('path');
const A = require('../abilities.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) { pass++; } else { fail++; console.log('FAIL', n); } }
const fetchFn = p => Promise.resolve({ ok: true, status: 200,
  json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(__dirname, '..', p), 'utf8'))) });
const router = A.createRouter({ fetchFn });
(async () => {
  ok(A.intent('Make cup speck') === null, 'spec not hijacked');
  ok(A.intent('Write an essay about libraries') === null, 'essay not hijacked');
  ok(A.intent('open the dictionary') === 'open', 'open intent');
  ok(A.intent('what calculators do you have') === 'registry', 'calculators intent');
  ok(A.intent('spell check: teh fox') === 'spellcheck', 'spellcheck intent');
  const cases = [
    ['what can you do', /every website ability/],
    ['show me the ecosystem', /43 members live/],
    ['open container registry', /150 entries/],
    ['open the dictionary', /Dictionary/],
    ['use the cookbook', /Cookbook/],
    ['which generator can make a website', /Generator|Maker|Website/],
    ['what calculators do you have', /Calculator/],
    ['search databases for volcanoes', /88,336/],
    ['list ai models', /AI Models|AI/],
    ['show all options', /options\.html/],
    ['spell check: teh quik brown fox', /the quick brown fox/]
  ];
  for (const [q, re] of cases) {
    const r = await router.answer(q);
    ok(r && re.test(r.text), 'answer: ' + q);
    ok(r && !/Let me work that instead/.test(r.text), 'no engage: ' + q);
  }
  const fb = await router.fallback('signature dictionary definition word meaning');
  ok(fb && /Dictionary/.test(fb.text), 'fallback registry+QA');
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  ok(/SingularityAbilities/.test(app) && /abilityPromise/.test(app), 'app wired');
  ok(/abilities\.fallback/.test(app), 'fallback wired');
  const idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  ok(idx.indexOf('abilities.js') < idx.indexOf('app.js'), 'index loads abilities first');
  const tie=await router.tieIn('Make cup speck');
  ok(tie&&/TIED IN/.test(tie)&&/Generators:/.test(tie)&&/Patents \/ specks:/.test(tie),'tieIn cup generators+patents');
  ok(A.subjectOf('Build')===null&&A.subjectOf('Make cup speck')==='cup','subjectOf verb vs subject');
  console.log('abilities: ' + pass + ' pass, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
