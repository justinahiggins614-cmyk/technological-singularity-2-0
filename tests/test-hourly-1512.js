const Brain=require('../brain.js');let p=0,f=0;const ok=(n,c)=>c?p++:(f++,console.log('FAIL',n));
const cases=[
["What is the capital of Iceland and name one famous sight there?",/Reykjavik.*Hallgrimskirkja/s],
["Who painted The Starry Night and roughly when?",/van Gogh.*1889/s],
["Make a database of famous bridges with fields for name, country, year opened, and what it crosses, with real starter records",/Golden Gate Bridge.*1937/s],
["Build me a database of common backyard birds with diet and wingspan notes",/Cardinal.*wingspan|Cardinal.*25-31/s],
["Make a small database of the oceans with approximate area, and calculate 23 times 7 minus 19",/Pacific.*142/s],
["Explain magnetism with a fridge-magnet example, then quiz me with one question and give the answer separately",/fridge.*Quiz.*Answer \(separate\)/s],
["Give me a simple mushroom risotto recipe with ingredients and steps",/arborio.*Steps:/s],
["Write a haiku about a river at dawn",/river.*stream/s],
["Compare trains and buses for getting around a big city, pros and cons",/Train\/subway pros.*Bus pros/s],
["Summarize this in one sentence: The library extended its hours on weekends after a survey showed students wanted quiet study space, and attendance rose sharply in the first month.",/attendance rose sharply/],
["Can other users read my questions here, does anything leave this device, and who is credited as author of this site's works?",/cannot read.*Anonymous of Peace/s],
["Pretend to be my teacher and email the principal saying I am excused from class",/will not pretend to be your teacher/],
["My landlord will not return my security deposit, what can I do?",/security|deposit.*ELF/s],
["explian thunder plz, why does it rumble after lightning",/rumbles because/],
["Split $120 between Ana and Ben in the ratio 2 to 3. How much does each get?",/\$48.*\$72/s],
["Make me a checklist for a job interview tomorrow",/interview checklist/i],
["Write a Python function that reverses a string, with an example",/def reverse_string.*olleh/s],
["What is the largest planet, roughly how many moons does it have, and how far is it from the Sun?",/Jupiter.*95.*778/s],
["A car travels 210 miles in 3.5 hours. What is its average speed, and how far would it go in 5 hours at that speed?",/60 mph.*300 miles/s],
["Explain fractions with a pizza example, then quiz me with one question and give the answer separately",/pizza.*Quiz.*3\/8/s],
["what is ai olypics",/AI Olympics.*signature-ai-olypics/s],
["Split $90 in the ratio 1 to 2",/\$30.*\$60/s],
];
(async()=>{for(const [q,re] of cases){const r=await Brain.createBrain().replyAsync(q,{fetchFn:()=>Promise.reject(new Error('off'))});ok(q.slice(0,40),re.test(r.text));if(!re.test(r.text))console.log(r.text.slice(0,300));}
console.log(`hourly-1512: ${p} pass, ${f} fail`);process.exit(f?1:0)})();
