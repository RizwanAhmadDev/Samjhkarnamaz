// Verify: har dua ke word cards jod kar poori Arabic banti hai, aur Urdu counts match hain.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
eval(fs.readFileSync(path.join(root,'js/data.js'),'utf8').replace('const NAMAZ','global.NAMAZ').replace('const WORDS','global.WORDS'));
eval(fs.readFileSync(path.join(root,'js/urdu.js'),'utf8').replace('const WORDS_URDU','global.WORDS_URDU').replace('const NAMAZ_URDU','global.NAMAZ_URDU'));
const norm=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED،.]/g,'').replace(/\s+/g,' ').trim();
let fail=0;
NAMAZ.forEach((d,i)=>{
  const full=norm(d.arabic).split(' ').filter(Boolean);
  const cards=d.words.map(w=>norm(w[0])).join(' ').split(' ').filter(Boolean);
  const ok=JSON.stringify(full)===JSON.stringify(cards);
  const uOk=NAMAZ_URDU[i]&&NAMAZ_URDU[i].words.length===d.words.length;
  if(!ok||!uOk)fail++;
  console.log(`${ok&&uOk?'PASS':'FAIL'} ${d.title} — full ${full.length} alfaz, cards ${cards.length}, Urdu entries ${NAMAZ_URDU[i]?NAMAZ_URDU[i].words.length:'?'}`);
  if(!ok){console.log('  full :',full.join(' '));console.log('  cards:',cards.join(' '));}
});
console.log(fail?`\n${fail} section(s) FAIL`:`\n13/13 PASS — saaray alfaz cards mein maujood hain.`);
process.exit(fail?1:0);
