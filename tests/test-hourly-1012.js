'use strict';
/* Hourly 2026-12-22 10:12 stress regressions: 24 Singularity 2.0
   non-pass generalized. Run: node tests/test-hourly-1012.js */
const { createBrain } = require('../brain.js');
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }
(async () => {
  const cases = [
    ['What is the capital of Finland and one fact about it?', /Helsinki/],
    ['Who wrote Pride and Prejudice and when roughly?', /Jane Austen.*1813/],
    ['Make a database of famous mountains with fields for name, country, height, and first climbed, with real starter records', /first climbed[\s\S]*1953/],
    ['Build me a database of backyard birds with identification and feeding notes', /Northern Cardinal[\s\S]*sunflower/],
    ['Make a small database of the continents with approximate area, and calculate how many minutes are in 3.5 hours', /Asia[\s\S]*210 minutes/],
    ['Explain evaporation with a real-life example, then quiz me with one question and give the answer separately', /Evaporation[\s\S]*Quiz:[\s\S]*Answer/],
    ['A shopkeeper has 11 crates with 16 oranges each, sells 97 oranges, then packs the rest in bags of 9. How many full bags and how many left over?', /8 full bags, with 7 left over/],
    ["Translate 'the train station is near the river' into German", /Der Bahnhof ist in der/],
    ['Give me a simple lentil curry recipe with ingredients and steps', /red lentils[\s\S]*Simmer/],
    ['Play a word guessing game with me: pick a 5-letter word, tell me the rules, and ask for my first guess', /secret word with 5 letters: _ _ _ _ _/],
    ['explian volkanoes plz, i dont get how they erupt', /magma[\s\S]*erupts/],
    ['Make me a morning routine checklist for someone who starts work at 6am', /6:00 AM start[\s\S]*\[ \]/],
    ['A jacket price dropped from $160 to $124. What is the percent decrease?', /22\.5% decrease/],
    ['List the primary colors and explain what happens when you mix red and blue paint', /red, blue, and yellow[\s\S]*purple/],
    ['Explain what inflation is simply, with one everyday example', /Inflation[\s\S]*bread/],
    ['Build me a simple loan payment calculator and show an example with $10,000 at 5% for 3 years', /\$10000 at 5%[\s\S]*\$299\.71/],
    ["Rewrite this sentence more politely: 'Send me the report now, you are late again.'", /could you please send me the report/],
    ['How many days are there from March 3 to March 29 in the same year, and how many weeks is that?', /26 days/],
    ["What does the word 'serendipity' mean, with an example sentence?", /Serendipity means[\s\S]*Example/],
    ['A farmer has chickens and cows, 14 heads and 44 legs total. How many chickens and how many cows?', /cows = .*8[\s\S]*chickens = .*6/],
    ["Write a JavaScript function that reverses a string, and show what it returns for 'planet'", /reverseString[\s\S]*tenalp/],
    ['What are some general tips for sleeping better at night without medication?', /same wake-up time/],
    ['Make it bigger and better', /Bigger and better how/]
  ];
  for (const [q, re] of cases) {
    const r = await createBrain().replyAsync(q);
    check(q.slice(0, 50), re.test(r.text) && (!/databases match/.test(r.text) || /DATABASE OF/.test(r.text)));
  }
  const b = createBrain();
  await b.replyAsync('My favorite color is teal and my dog is named Biscuit.');
  const mem = await b.replyAsync("What is my dog's name and my favorite color?");
  check('memory recall both facts', /Biscuit/.test(mem.text) && /teal/.test(mem.text));
  console.log(pass + '/' + (pass + fail) + ' hourly-1012 tests pass');
  if (fail) process.exit(1);
})();
