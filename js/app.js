// Samajh Kar Namaz v3 — app logic (vanilla JS, no build step, Vercel-ready)
// Language modes: "urdu" = English + Urdu script, "roman" = English + Roman Urdu
const $=s=>document.querySelector(s);
const store={
  get(k,d){try{const v=localStorage.getItem('skn_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('skn_'+k,JSON.stringify(v))}catch(e){}}
};
let lang=store.get('lang','urdu'); // default: English + اردو
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- UI text (dono zubano mein) ---------- */
const T={
  tagline:{urdu:"نماز کی دعاؤں کا لفظ بہ لفظ ترجمہ — تکبیر سے سلام تک۔ تاکہ نماز صرف پڑھی نہ جائے، سمجھی بھی جائے۔ · Word-by-word meaning of the prayer, with English.",
           roman:"Namaz ki duaaon ka lafz-ba-lafz tarjama — Takbeer se Salam tak. Taake namaz sirf parhi na jaye, samjhi bhi jaye."},
  tabNamaz:{urdu:"نماز لفظ بہ لفظ",roman:"Namaz Lafz-ba-Lafz"},
  tabAlfaz:{urdu:"قرآن کے 100 الفاظ",roman:"Quran ke 100 Alfaz"},
  tabQuiz:{urdu:"کوئز",roman:"Quiz"},
  dailyLabel:{urdu:"آج کی دعا — روز کی ریل",roman:"AAJ KI DUA — ROZ KI REEL"},
  continueBtn:{urdu:"سیکھنا جاری رکھیں",roman:"Seekhna jaari rakhein"},
  namazH:{urdu:"نماز لفظ بہ لفظ · Prayer, word by word",roman:"Namaz Lafz-ba-Lafz"},
  namazSub:{urdu:"ہر دعا: پہلے پوری عربی، پھر ہر لفظ کا معنی، پھر پورا ترجمہ۔ ہر دعا کے ساتھ اس کا حوالہ دیا ہے۔ کسی لفظ پر ٹیپ کریں تو وہ نمایاں ہو جائے گا۔",
            roman:"Har dua: pehle poori Arabic, phir har lafz ka maani, phir poora tarjama. Har dua ke saath us ka source (reference) diya hai. Kisi lafz par tap karein to woh numayan ho jayega."},
  alfazH:{urdu:"قرآن کے 100 سب سے زیادہ آنے والے الفاظ",roman:"Quran ke 100 Sab Se Zyada Aane Wale Alfaz"},
  alfazSub:{urdu:"یہ 100 الفاظ قرآن کے کل 77,429 الفاظ میں سے 42,900 ہیں — یعنی 55.4 فیصد۔ گنتی Quranic Arabic Corpus سے ہے۔",
            roman:"Ye 100 alfaz Quran ke kul 77,429 alfaz mein se 42,900 hain — yani 55.4%. Counts Quranic Arabic Corpus se hain."},
  stat25:{urdu:"الفاظ = قرآن کا 36.5%",roman:"alfaz = 36.5% Quran"},
  stat50:{urdu:"الفاظ = قرآن کا 45.9%",roman:"alfaz = 45.9% Quran"},
  stat100:{urdu:"الفاظ = قرآن کا 55.4%",roman:"alfaz = 55.4% Quran"},
  quizH:{urdu:"الفاظ کوئز · Words Quiz",roman:"Alfaz Quiz"},
  quizSub:{urdu:"10 سوال، ہر سوال میں ایک عربی لفظ اور 4 معنی۔ صحیح معنی چنیں۔",
           roman:"10 sawal, har sawal mein ek Arabic lafz aur 4 maani. Sahi maani chunein."},
  step:{urdu:"قدم بہ قدم",roman:"Step-by-step"},
  hide:{urdu:"معنی چھپائیں (خود ٹیسٹ)",roman:"Maani chhupayein (khud test)"},
  flip:{urdu:"فلیش کارڈ",roman:"Flashcard"},
  flipHint:{urdu:"فلیش کارڈ: پہلے خود سوچ کر جواب دیں، پھر کارڈ پر ٹیپ کر کے معنی دیکھیں۔",
            roman:"Flashcard mode: pehle khud soch kar jawab dein, phir card par tap karke maani dekhein."},
  fullT:{urdu:"پورا ترجمہ:",roman:"Poora tarjama:"},
  source:{urdu:"حوالہ",roman:"Source"},
  prev:{urdu:"← پچھلا",roman:"← Pichla"},
  next:{urdu:"اگلا →",roman:"Agla →"},
  stepOf:{urdu:(a,b)=>`قدم ${a} / ${b}`,roman:(a,b)=>`Qadam ${a} / ${b}`},
  learnedOf:{urdu:n=>`${n} / 100 الفاظ سیکھ لیے`,roman:n=>`${n} / 100 alfaz seekh liye`},
  markLearned:{urdu:"سیکھ لیا نشان لگائیں",roman:"Seekh liya mark karein"},
  learned:{urdu:"✓ سیکھ لیا",roman:"✓ Seekh liya"},
  freq:{urdu:n=>`قرآن میں ${n.toLocaleString()} مرتبہ`,roman:n=>`Quran mein ${n.toLocaleString()} martaba`},
  rank:{urdu:n=>`درجہ #${n}`,roman:n=>`Rank #${n}`},
  noWord:{urdu:"کوئی لفظ نہیں ملا۔",roman:"Koi lafz nahi mila."},
  quizReady:{urdu:"تیار ہیں؟",roman:"Tayyar hain?"},
  quizStart:{urdu:"کوئز شروع کریں / Start",roman:"Quiz shuru karein / Start"},
  quizDone:{urdu:"کوئز مکمل!",roman:"Quiz mukammal!"},
  quizAgain:{urdu:"دوبارہ کوئز",roman:"Dobara quiz"},
  nextQ:{urdu:"اگلا سوال →",roman:"Agla sawal →"},
  seeResult:{urdu:"نتیجہ دیکھیں",roman:"Result dekhein"},
  question:{urdu:(a,b,s)=>`سوال ${a} / ${b} · اسکور: ${s}`,roman:(a,b,s)=>`Sawal ${a} / ${b} · Score: ${s}`},
  meaningOf:{urdu:"اس کا معنی کیا ہے؟",roman:"is ka maani kya hai?"},
  cover25:{urdu:c=>`اس کا مطلب: قرآن کا تقریباً ${c} حصہ اب پہچانا ہوا لگے گا، ان شاء اللہ۔`,roman:c=>`Is ka matlab: Quran ka taqreeban ${c} hissa ab pehchana hua lagega, In Sha Allah.`},
  coverStart:{urdu:"پہلے 25 الفاظ سیکھ لیں — قرآن کا 36.5% حصہ پہچانا ہوا لگنے لگے گا۔",roman:"Pehle 25 alfaz seekh lein — Quran ka 36.5% hissa pehchana hua lagne lagega."},
  allDone:{urdu:"ماشاء اللہ! سارے 100 الفاظ مکمل — اب کوئز میں خود کو آزمائیں۔",roman:"MashaAllah! Saare 100 alfaz mukammal — ab quiz mein khud ko aazmayein."},
  shareBtn:{urdu:"آج کی دعا شیئر کریں",roman:"Aaj ki dua share karein"},
  how1T:{urdu:"1۔ نماز سمجھیں",roman:"1. Namaz samjhein"},
  how1:{urdu:"ہر دعا لفظ بہ لفظ پڑھیں — عربی، معنی اور پورا ترجمہ ساتھ ساتھ۔",roman:"Har dua lafz-ba-lafz parhein — Arabic, maani aur poora tarjama saath saath."},
  how2T:{urdu:"2۔ قدم بہ قدم چلیں",roman:"2. Qadam-ba-qadam chalein"},
  how2:{urdu:"تکبیر سے سلام تک 13 حصے، ایک ایک کر کے۔ جو مکمل ہو جائے نشان لگا دیں۔",roman:"Takbeer se Salam tak 13 hisse, ek ek karke. Jo mukammal ho jaye nishan laga dein."},
  how3T:{urdu:"3۔ خود کو آزمائیں",roman:"3. Khud ko aazmayein"},
  how3:{urdu:"معنی چھپا کر خود بتائیں، پھر ٹیپ کر کے دیکھیں۔ روز کا سلسلہ نہ ٹوٹے۔",roman:"Maani chhupa kar khud batayein, phir tap karke dekhein. Roz ka silsila na toote."},
  streak:{urdu:n=>`🔥 ${n} دن کا سلسلہ — ماشاء اللہ، جاری رکھیں!`,roman:n=>`🔥 ${n} din ka silsila — MashaAllah, jaari rakhein!`},
  streakStart:{urdu:"🌱 آج پہلا دن ہے — روز 10 منٹ، بس۔",roman:"🌱 Aaj pehla din hai — roz 10 minute, bas."},
  namazDoneOf:{urdu:n=>`نماز کے حصے مکمل: ${n} / 13`,roman:n=>`Namaz ke hisse mukammal: ${n} / 13`},
  markDone:{urdu:"مکمل نشان لگائیں",roman:"Mukammal mark karein"},
  done:{urdu:"✓ مکمل",roman:"✓ Mukammal"},
  copied:{urdu:"آج کا لفظ کاپی ہو گیا — جہاں چاہیں شیئر کریں۔",roman:"Aaj ka lafz copy ho gaya — jahan chahein share karein."},
  level:{urdu:n=>`لیول ${n}`,roman:n=>`Level ${n}`}
};
const t=k=>T[k][lang];

/* ---------- Sunna (speaker) — browser ki Arabic awaz ---------- */
function speakArabic(text,btn){
  try{
    if(!('speechSynthesis' in window)){toast(lang==='urdu'?'اس ڈیوائس پر آواز دستیاب نہیں۔':'Is device par awaz dastiyab nahi.');return;}
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='ar-SA';u.rate=.72;
    const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('ar'));
    if(v)u.voice=v;
    if(btn){btn.classList.add('playing');u.onend=u.onerror=()=>btn.classList.remove('playing');}
    speechSynthesis.speak(u);
  }catch(e){}
}
if('speechSynthesis' in window)speechSynthesis.getVoices();

/* ---------- Meaning helpers ---------- */
function wordMeaning(w){ // WORDS item -> selected-language meaning
  return lang==='urdu'?WORDS_URDU[w[0]-1]:w[3];
}
function meaningHTML(text){ // Urdu script ko sahi font/direction ke saath
  return lang==='urdu'?`<span class="urdu" lang="ur" dir="rtl">${esc(text)}</span>`:esc(text);
}

/* ---------- Theme + font size ---------- */
if(store.get('dark',false))document.body.classList.add('dark');
function syncThemeBtn(){
  const dark=document.body.classList.contains('dark');
  $('#themeBtn').textContent=dark?'☀️ Light':'🌙 Dark';
  $('#themeBtn').setAttribute('aria-pressed',dark);
}
$('#themeBtn').onclick=()=>{
  document.body.classList.toggle('dark');
  store.set('dark',document.body.classList.contains('dark'));syncThemeBtn();
};
let fontScale=store.get('fontScale',1);
function applyFont(){document.documentElement.style.setProperty('--arabicScale',fontScale);
  $('#fontBtn').textContent=fontScale>1?'A−':'A+';}
$('#fontBtn').onclick=()=>{fontScale=fontScale>1?1:1.25;store.set('fontScale',fontScale);applyFont();};

/* ---------- Tabs ---------- */
function showTab(name){
  document.querySelectorAll('nav button[data-tab]').forEach(b=>{
    const on=b.dataset.tab===name;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);
  });
  document.querySelectorAll('.tabPage').forEach(p=>p.classList.toggle('on',p.id==='tab-'+name));
}
document.querySelectorAll('nav button[data-tab]').forEach(btn=>{
  btn.onclick=()=>{showTab(btn.dataset.tab);window.scrollTo({top:0,behavior:'smooth'});};
});

/* ---------- Daily word + continue ---------- */
let learned=new Set(store.get('learned',[]));
function dailyDua(){
  const now=new Date(),start=new Date(now.getFullYear(),0,0);
  const i=Math.floor((now-start)/86400000)%NAMAZ.length;
  return {d:NAMAZ[i],i};
}
function renderDaily(){
  const {d,i}=dailyDua();
  $('#dailyArabic').textContent=d.arabic;
  $('#dailyMeaning').innerHTML=meaningHTML(lang==='urdu'?NAMAZ_URDU[i].title:d.title);
  $('#dailyFreq').textContent=`${t('source')}: ${d.ref}`;
}
function toast(msg){const el=$('#toast');el.innerHTML=meaningHTML(msg);el.classList.add('show');
  clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2600);}
(function streak(){
  const today=new Date();today.setHours(0,0,0,0);
  const last=store.get('lastVisit',null);let n=store.get('streak',0);
  if(last!==today.getTime()){
    const yest=today.getTime()-86400000;
    n=(last===yest)?n+1:1;
    store.set('streak',n);store.set('lastVisit',today.getTime());
  }
  window._streak=n;
})();
function renderStreak(){$('#streakChip').innerHTML=meaningHTML(window._streak>1?t('streak')(window._streak):t('streakStart'));}
$('#shareBtn').onclick=async()=>{
  const {d,i}=dailyDua();
  const text=`Aaj ki dua: ${d.title} — ${d.arabic} (${d.translit}) Maani: ${d.fullU} / ${NAMAZ_URDU[i].full} (${d.fullE}) Source: ${d.ref} — Samajh Kar Namaz`;
  try{
    if(navigator.share){await navigator.share({title:'Samajh Kar Namaz',text});}
    else{await navigator.clipboard.writeText(text);toast(t('copied'));}
  }catch(e){}
};
$('#continueBtn').onclick=()=>{
  const next=NAMAZ.findIndex((d,i)=>!namazDone.has(i));
  stepIdx=next>=0?next:0;stepMode=true;
  syncToggle($('#stepBtn'),'step',true);renderNamaz();
  $('#tab-namaz').scrollIntoView({behavior:'smooth'});
};

/* ---------- Namaz ---------- */
let stepMode=false,stepIdx=0,namazDone=new Set(store.get('namazDone',[]));
function duaHTML(d,i){
  const u=NAMAZ_URDU[i];
  const title=lang==='urdu'?`<span class="urdu" lang="ur" dir="rtl">${esc(u.title)}</span>`:esc(d.title);
  const full=lang==='urdu'?u.full:d.fullU;
  return `<section class="dua ${namazDone.has(i)?'completed':''}"><div class="duaHead"><h3>${title}</h3>
  <button class="doneBtn ${namazDone.has(i)?'done':''}" data-done="${i}" aria-pressed="${namazDone.has(i)}">${namazDone.has(i)?t('done'):t('markDone')}</button></div>
  <div class="ref">${t('source')}: ${esc(d.ref)}</div>
  <div class="duaActions">
    <button class="actBtn" data-speak-dua="${i}" type="button" aria-label="Poori dua sunein">🔊 ${lang==='urdu'?'پوری دعا سنیں':'Poori dua sunein'}</button>
    <button class="actBtn" data-copy-dua="${i}" type="button" aria-label="Dua copy karein">⧉ ${lang==='urdu'?'کاپی کریں':'Copy karein'}</button>
  </div>
  <div class="arabic" lang="ar" dir="rtl">${esc(d.arabic)}</div><div class="translit">${esc(d.translit)}</div>
  <div class="words">${d.words.map((w,j)=>`<div class="word" tabindex="0" role="button" aria-label="${esc(w[1])}">
    <button class="speakBtn" data-speak-word="${i}:${j}" type="button" aria-label="${esc(w[1])} sunein">🔊</button>
    <div class="a" lang="ar">${esc(w[0])}</div><div class="r">${esc(w[1])}</div>
    <div class="u ${lang==='urdu'?'urdu':''}" ${lang==='urdu'?'lang="ur" dir="rtl"':''}>${esc(lang==='urdu'?u.words[j]:w[2])}</div>
    <div class="e" lang="en">${esc(w[3])}</div></div>`).join('')}</div>
  <div class="full"><b>${t('fullT')}</b> ${meaningHTML(full)}<br><b>Full translation:</b> <span lang="en">${esc(d.fullE)}</span></div></section>`;
}
function renderNamaz(){
  if(stepMode){
    $('#namazList').innerHTML=
      `<div class="progressWrap"><div class="progressBar" style="width:${(stepIdx+1)/NAMAZ.length*100}%"></div></div>
       <p class="stepDots">${t('stepOf')(stepIdx+1,NAMAZ.length)}</p>`+duaHTML(NAMAZ[stepIdx],stepIdx)+
      `<div class="stepNav">
         <button class="btn" id="prevStep" ${stepIdx===0?'disabled':''}>${t('prev')}</button>
         <button class="btn primary" id="nextStep" ${stepIdx===NAMAZ.length-1?'disabled':''}>${t('next')}</button>
       </div>`;
    const p=$('#prevStep'),n=$('#nextStep');
    if(p)p.onclick=()=>{stepIdx--;renderNamaz();};
    if(n)n.onclick=()=>{stepIdx++;renderNamaz();};
  }else{
    $('#namazList').innerHTML=NAMAZ.map(duaHTML).join('');
  }
  $('#namazProgress').textContent=t('namazDoneOf')(namazDone.size);
  $('#namazBar').style.width=(namazDone.size/NAMAZ.length*100)+'%';
  document.querySelectorAll('[data-done]').forEach(btn=>{
    btn.onclick=()=>{const i=+btn.dataset.done;
      namazDone.has(i)?namazDone.delete(i):namazDone.add(i);
      store.set('namazDone',[...namazDone]);renderNamaz();};
  });
  document.querySelectorAll('[data-speak-dua]').forEach(btn=>{
    btn.onclick=()=>speakArabic(NAMAZ[+btn.dataset.speakDua].arabic,btn);
  });
  document.querySelectorAll('[data-copy-dua]').forEach(btn=>{
    btn.onclick=async()=>{const d=NAMAZ[+btn.dataset.copyDua];
      try{await navigator.clipboard.writeText(`${d.arabic}\n${d.translit}\n${d.fullU} (${d.fullE}) — ${d.ref}`);toast(t('copied'));}catch(e){}};
  });
  document.querySelectorAll('[data-speak-word]').forEach(btn=>{
    btn.onclick=e=>{e.stopPropagation();const [i,j]=btn.dataset.speakWord.split(':').map(Number);
      speakArabic(NAMAZ[i].words[j][0],btn);};
  });
  document.querySelectorAll('.word').forEach(chip=>{
    const toggle=()=>{
      if(document.body.classList.contains('hideMeanings'))chip.classList.toggle('revealed');
      document.querySelectorAll('.word.active').forEach(c=>{if(c!==chip)c.classList.remove('active');});
      chip.classList.toggle('active');
    };
    chip.onclick=toggle;
    chip.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};
  });
}
function syncToggle(btn,key,on){btn.textContent=`${t(key)}: ${on?'ON':'OFF'}`;btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on);}
$('#stepBtn').onclick=function(){stepMode=!stepMode;syncToggle(this,'step',stepMode);renderNamaz();};
$('#hideBtn').onclick=function(){
  document.body.classList.toggle('hideMeanings');
  syncToggle(this,'hide',document.body.classList.contains('hideMeanings'));
};

/* ---------- Quran words ---------- */
let flip=false;
function saveLearned(){store.set('learned',[...learned]);updateProgress();}
function updateProgress(){if(!$('#learnedCount'))return;
  const n=learned.size;
  $('#learnedCount').textContent=t('learnedOf')(n);
  $('#learnedBar').style.width=n+'%';
  $('#learnedWrap').setAttribute('aria-valuenow',n);
  const cover=n>=100?'55.4%':n>=50?'45.9%':n>=25?'36.5%':null;
  $('#coverText').textContent=n>=100?t('allDone'):cover?t('cover25')(cover):t('coverStart');
}
function renderWords(){if(!$('#wordGrid'))return;
  const f=$('#search').value.trim().toLowerCase();
  const filter=$('#filter').value;
  const level=$('#level').value;
  const list=WORDS.filter(w=>{
    if(level!=='all'&&Math.ceil(w[0]/25)!==+level)return false;
    if(filter==='learned'&&!learned.has(w[0]))return false;
    if(filter==='remaining'&&learned.has(w[0]))return false;
    return !f||w[1].includes(f)||WORDS_URDU[w[0]-1].includes(f)||w[2].toLowerCase().includes(f)||w[3].toLowerCase().includes(f)||w[4].toLowerCase().includes(f);
  });
  $('#wordGrid').innerHTML=list.map(w=>`
  <div class="wcard ${learned.has(w[0])?'learned':''}" data-rank="${w[0]}">
    <div class="rank">#${w[0]} · <span class="levelTag">${t('level')(Math.ceil(w[0]/25))}</span></div><div class="a" lang="ar" dir="rtl">${esc(w[1])}</div><div class="r">${esc(w[2])}</div>
    <div class="meaning ${flip?'hidden':''}">
      <div class="u ${lang==='urdu'?'urdu':''}" ${lang==='urdu'?'lang="ur" dir="rtl"':''}>${esc(wordMeaning(w))}</div>
      <div class="e" lang="en">${esc(w[4])}</div>
    </div>
    <div class="freq">${t('freq')(w[5])}</div>
    <button class="learnBtn" data-learn="${w[0]}" aria-pressed="${learned.has(w[0])}">${learned.has(w[0])?t('learned'):t('markLearned')}</button>
  </div>`).join('')||`<p>${t('noWord')}</p>`;
  document.querySelectorAll('.wcard').forEach(card=>{
    card.onclick=e=>{
      if(e.target.closest('[data-learn]'))return;
      card.querySelector('.meaning').classList.toggle('hidden');
    };
  });
  document.querySelectorAll('[data-learn]').forEach(btn=>{
    btn.onclick=()=>{
      const r=+btn.dataset.learn;
      learned.has(r)?learned.delete(r):learned.add(r);
      saveLearned();renderWords();
    };
  });
}
if($('#search'))$('#search').addEventListener('input',renderWords);
if($('#filter'))$('#filter').addEventListener('change',renderWords);
if($('#level'))$('#level').addEventListener('change',renderWords);
if($('#flipBtn'))$('#flipBtn').onclick=function(){
  flip=!flip;syncToggle(this,'flip',flip);
  $('#flipHint').hidden=!flip;renderWords();
};

/* ---------- Quiz ---------- */
let quiz=[],qIdx=0,score=0,answered=false;
function shuffle(a){return a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);}
function renderQuizHome(){if(!$('#quizBox'))return;
  $('#quizBox').innerHTML=`<div class="quizCard"><p class="quizReady">${meaningHTML(t('quizReady'))}</p>
    <button class="btn primary big" id="startQuizBtn" type="button">${esc(t('quizStart'))}</button></div>`;
  $('#startQuizBtn').onclick=startQuiz;
}
function startQuiz(){quiz=shuffle(WORDS).slice(0,10);qIdx=0;score=0;showQuestion();}
function showQuestion(){
  answered=false;
  if(qIdx>=quiz.length){
    const msg=score>=8?(lang==='urdu'?'ماشاء اللہ، بہت خوب!':'MashaAllah, bohat khoob!')
      :score>=5?(lang==='urdu'?'اچھا ہے — فلیش کارڈ میں تھوڑی اور مشق کریں۔':'Acha hai — flashcard mode mein thodi aur practice karein.')
      :(lang==='urdu'?'کوئی بات نہیں — الفاظ والے حصے میں سیکھ کر دوبارہ کوشش کریں۔':'Koi baat nahi — alfaz wale hisse mein seekh kar dobara try karein.');
    $('#quizBox').innerHTML=`<div class="quizCard"><h3>${meaningHTML(t('quizDone'))}</h3>
      <p style="font-size:1.5rem;margin:.8rem 0">Score: <b>${score} / ${quiz.length}</b></p>
      <p class="sub">${meaningHTML(msg)}</p>
      <button class="btn primary" id="againBtn">${esc(t('quizAgain'))}</button></div>`;
    $('#againBtn').onclick=startQuiz;return;
  }
  const w=quiz[qIdx];
  const opts=shuffle([w,...shuffle(WORDS.filter(x=>x[0]!==w[0])).slice(0,3)]);
  $('#quizBox').innerHTML=`<div class="quizCard">
    <div class="sub">${t('question')(qIdx+1,quiz.length,score)}</div>
    <div class="progressWrap"><div class="progressBar" style="width:${qIdx/quiz.length*100}%"></div></div>
    <div class="a" lang="ar" dir="rtl">${esc(w[1])}</div>
    <div class="sub">${esc(w[2])} — ${meaningHTML(t('meaningOf'))}</div>
    <div class="quizOpts">${opts.map(o=>`<button data-rank="${o[0]}">${meaningHTML(wordMeaning(o))}<small lang="en">${esc(o[4])}</small></button>`).join('')}</div>
    <div id="quizNext" style="margin-top:1rem"></div></div>`;
  document.querySelectorAll('.quizOpts button').forEach(btn=>{
    btn.onclick=()=>{
      if(answered)return;answered=true;
      const ok=+btn.dataset.rank===w[0];
      btn.classList.add(ok?'correct':'wrong');
      if(ok)score++;else document.querySelector(`.quizOpts button[data-rank="${w[0]}"]`).classList.add('correct');
      $('#quizNext').innerHTML=`<button class="btn primary" id="nextQ">${esc(qIdx===quiz.length-1?t('seeResult'):t('nextQ'))}</button>`;
      $('#nextQ').onclick=()=>{qIdx++;showQuestion();};
    };
  });
}

/* ---------- Language switch ---------- */
function applyLang(){
  document.documentElement.lang=lang==='urdu'?'ur':'ur-Latn';
  $('#langUrdu').setAttribute('aria-pressed',lang==='urdu');
  $('#langRoman').setAttribute('aria-pressed',lang==='roman');
  $('#tagline').innerHTML=meaningHTML(t('tagline'));
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.innerHTML=meaningHTML(t(el.dataset.i18n));});
  syncToggle($('#stepBtn'),'step',stepMode);
  syncToggle($('#hideBtn'),'hide',document.body.classList.contains('hideMeanings'));
  if($('#flipBtn'))syncToggle($('#flipBtn'),'flip',flip);
  if($('#flipHint'))$('#flipHint').innerHTML=meaningHTML(t('flipHint'));
  renderDaily();renderStreak();renderNamaz();renderWords();updateProgress();
  if(!quiz.length||qIdx>=quiz.length)renderQuizHome();
}
$('#langUrdu').onclick=()=>{lang='urdu';store.set('lang',lang);applyLang();};
$('#langRoman').onclick=()=>{lang='roman';store.set('lang',lang);applyLang();};

/* ---------- Init ---------- */
syncThemeBtn();applyFont();applyLang();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}

/* ---------- Animated header (halki si roshni ke zarre) ---------- */
(function(){
  const c=$('#bgCanvas');if(!c)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=c.getContext('2d');let W,H,pts=[];
  function resize(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight;
    pts=Array.from({length:Math.min(70,W/14)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.2+.6,s:Math.random()*.35+.08,o:Math.random()*.6+.25}));}
  resize();addEventListener('resize',resize);
  (function tick(){
    ctx.clearRect(0,0,W,H);
    for(const p of pts){
      p.y-=p.s;if(p.y<-4){p.y=H+4;p.x=Math.random()*W;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);
      ctx.fillStyle=`rgba(253,230,138,${p.o})`;ctx.fill();
    }
    requestAnimationFrame(tick);
  })();
})();
