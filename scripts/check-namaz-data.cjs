// Checks that every Arabic word card covers the displayed dua in order.
// No translations or religious text are authored here.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'js/data.js'), 'utf8') + '\nthis.namaz = NAMAZ;', context);
vm.runInContext(fs.readFileSync(path.join(root, 'js/urdu.js'), 'utf8') + '\nthis.namazUrdu = NAMAZ_URDU;', context);

const letters = value => String(value).normalize('NFD').replace(/[^\p{L}\p{M}]/gu, '');
let failures = 0;
if (context.namaz.length !== context.namazUrdu.length) {
  console.error(`Section count differs: Arabic ${context.namaz.length}, Urdu ${context.namazUrdu.length}`);
  failures++;
}
context.namaz.forEach((dua, index) => {
  const urdu = context.namazUrdu[index];
  const expected = letters(dua.arabic);
  const actual = letters(dua.words.map(word => word[0]).join(' '));
  const countOk = !!urdu && dua.words.length === urdu.words.length;
  const textOk = expected === actual;
  const refOk = !!dua.ref?.trim();
  const state = textOk && countOk && refOk ? 'PASS' : 'FAIL';
  console.log(`${state} ${index + 1}. ${dua.title}: ${dua.words.length} Arabic cards / ${urdu?.words.length ?? 0} Urdu meanings`);
  if (!textOk) {
    let at = 0;
    while (at < expected.length && expected[at] === actual[at]) at++;
    console.error(`  Arabic differs near character ${at + 1}: dua “…${expected.slice(at, at + 24)}”, cards “…${actual.slice(at, at + 24)}”`);
  }
  if (!countOk) console.error('  Urdu meaning count does not match the cards.');
  if (!refOk) console.error('  Dua source reference is missing.');
  if (state === 'FAIL') failures++;
});
if (failures) process.exitCode = 1;
