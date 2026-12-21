// Samajh Kar Namaz, app logic (vanilla JS, no build step)
// Language modes: "urdu" = English + Urdu script, "roman" = English + Roman Urdu
const $=s=>document.querySelector(s);
const ICON={
 speaker:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/></svg>',
 copy:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
 chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>',
 moon:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/></svg>',
 sun:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19"/></svg>'
};
const store={
  get(k,d){try{const v=localStorage.getItem('skn_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('skn_'+k,JSON.stringify(v))}catch(e){}}
};
let lang=store.get('lang','urdu');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const urNum=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const num=n=>lang==='urdu'?urNum(n):String(n);

const T={
  tagline:{urdu:"نماز کی دعاؤں کا لفظ بہ لفظ ترجمہ, تکبیر سے سلام تک۔ تاکہ نماز صرف پڑھی نہ جائے، سمجھی بھی جائے۔ · Word-by-word meaning of the prayer, with English.",
           roman:"Namaz ki duaaon ka lafz-ba-lafz tarjama, Takbeer se Salam tak. Taake namaz sirf parhi na jaye, samjhi bhi jaye."},
  dailyLabel:{urdu:"آج کی دعا",roman:"Aaj ki dua"},
  continueBtn:{urdu:"سیکھنا جاری رکھیں",roman:"Seekhna jaari rakhein"},
  shareBtn:{urdu:"آج کی دعا شیئر کریں",roman:"Aaj ki dua share karein"},
  namazH:{urdu:"نماز لفظ بہ لفظ",roman:"Namaz Lafz-ba-Lafz"},
  namazSub:{urdu:"ہر دعا: پہلے پوری عربی، پھر ہر لفظ کا معنی، پھر پورا ترجمہ۔ ہر دعا کے ساتھ اس کا حوالہ دیا ہے۔ کسی لفظ پر ٹیپ کریں تو وہ نمایاں ہو جائے گا۔",
            roman:"Har dua: pehle poori Arabic, phir har lafz ka maani, phir poora tarjama. Har dua ke saath us ka source (reference) diya hai. Kisi lafz par tap karein to woh numayan ho jayega."},
  how1T:{urdu:"۱۔ نماز سمجھیں",roman:"1. Namaz samjhein"},
  how1:{urdu:"ہر دعا لفظ بہ لفظ پڑھیں, عربی، معنی اور پورا ترجمہ ساتھ ساتھ۔",roman:"Har dua lafz-ba-lafz parhein, Arabic, maani aur poora tarjama saath saath."},
  how2T:{urdu:"۲۔ قدم بہ قدم چلیں",roman:"2. Qadam-ba-qadam chalein"},
  how2:{urdu:"تکبیر سے سلام تک ۱۳ حصے، ایک ایک کر کے۔ جو مکمل ہو جائے نشان لگا دیں۔",roman:"Takbeer se Salam tak 13 hisse, ek ek karke. Jo mukammal ho jaye nishan laga dein."},
  how3T:{urdu:"۳۔ خود کو آزمائیں",roman:"3. Khud ko aazmayein"},
  how3:{urdu:"معنی چھپا کر خود بتائیں، پھر ٹیپ کر کے دیکھیں۔ روز کا سلسلہ نہ ٹوٹے۔",roman:"Maani chhupa kar khud batayein, phir tap karke dekhein. Roz ka silsila na toote."},
  step:{urdu:"قدم بہ قدم",roman:"Step-by-step"},
  hide:{urdu:"معنی چھپائیں (خود ٹیسٹ)",roman:"Maani chhupayein (khud test)"},
  fullT:{urdu:"پورا ترجمہ:",roman:"Poora tarjama:"},
  source:{urdu:"حوالہ",roman:"Source"},
  prev:{urdu:"پچھلا حصہ",roman:"Pichla hissa"},
  next:{urdu:"اگلا حصہ",roman:"Agla hissa"},
  stepOf:{urdu:(a,b)=>`حصہ ${urNum(a)} / ${urNum(b)}`,roman:(a,b)=>`Hissa ${a} / ${b}`},
  streak:{urdu:n=>`${urNum(n)} دن کا سلسلہ, ماشاء اللہ، جاری رکھیں!`,roman:n=>`${n} din ka silsila, MashaAllah, jaari rakhein!`},
  streakStart:{urdu:"آج پہلا دن ہے, روز ۱۰ منٹ، بس۔",roman:"Aaj pehla din hai, roz 10 minute, bas."},
  namazDoneOf:{urdu:n=>`نماز کے حصے مکمل: ${urNum(n)} / ${urNum(13)}`,roman:n=>`Namaz ke hisse mukammal: ${n} / 13`},
  markDone:{urdu:"مکمل نشان لگائیں",roman:"Mukammal mark karein"},
  done:{urdu:"✓ مکمل",roman:"✓ Mukammal"},
  copied:{urdu:"کاپی ہو گیا, جہاں چاہیں شیئر کریں۔",roman:"Copy ho gaya, jahan chahein share karein."},
  listenDua:{urdu:"پوری دعا سنیں",roman:"Poori dua sunein"},
  copyDua:{urdu:"کاپی کریں",roman:"Copy karein"},
  noVoice:{urdu:"اس ڈیوائس پر عربی آواز دستیاب نہیں، اس لیے سننے والے بٹن بند ہیں۔ عربی متن پڑھیں یا ڈیوائس کی عربی آواز کی سیٹنگ دیکھیں۔",
           roman:"Is device par Arabic voice dastiyab nahi, is liye sunne wale button band hain. Arabic matn parhein ya device ki Arabic voice settings dekhein."},
  celebrate:{urdu:"ماشاء اللہ! نماز کے تمام ۱۳ حصے مکمل, اب معنی چھپا کر خود کو آزمائیں، اور روز دہراتے رہیں۔",
             roman:"MashaAllah! Namaz ke tamaam 13 hisse mukammal, ab maani chhupa kar khud ko aazmayein, aur roz dohrate rahein."},
  chipsLabel:{urdu:"نماز کے حصے",roman:"Namaz sections"},
  fontLabel:{urdu:"حرف کا سائز بدلیں",roman:"Text size badlein / Change text size"},
  themeLabel:{urdu:"ڈارک موڈ بدلیں",roman:"Dark mode badlein / Toggle dark mode"}
};
const t=k=>T[k][lang];
function meaningHTML(text){
  return lang==='urdu'?`<span class="urdu" lang="ur" dir="rtl">${esc(text)}</span>`:esc(text);
}
function toast(msg){const el=$('#toast');el.innerHTML=meaningHTML(msg);el.classList.add('show');
  clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2600);}

/* ---------- Audio: Arabic voice hai ya nahi, pehle se batao ---------- */
let arabicVoice=null,voiceChecked=false;
function detectVoice(){
  if(!('speechSynthesis' in window)){voiceChecked=true;applyAudioState();return;}
  const pick=()=>{arabicVoice=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('ar'))||null;
    voiceChecked=true;applyAudioState();};
  pick();
  speechSynthesis.onvoiceschanged=pick;
}
function applyAudioState(){
  const ok=!!arabicVoice;
  document.querySelectorAll('[data-speak-dua],[data-speak-word]').forEach(b=>{
    b.disabled=!ok;
    b.title=ok?'':t('noVoice');
    b.setAttribute('aria-disabled',String(!ok));
  });
  const note=$('#audioNote');
  if(note){note.hidden=ok||!voiceChecked;note.innerHTML=meaningHTML(t('noVoice'));}
}
function speakArabic(text,btn){
  if(!arabicVoice){toast(t('noVoice'));return;}
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang=arabicVoice.lang;u.voice=arabicVoice;u.rate=.72;
    if(btn){btn.classList.add('playing');u.onend=u.onerror=()=>btn.classList.remove('playing');}
    speechSynthesis.speak(u);
  }catch(e){}
}

/* ---------- Theme + font size (4 steps) ---------- */
if(store.get('dark',false))document.body.classList.add('dark');
function syncThemeBtn(){
  const dark=document.body.classList.contains('dark');
  $('#themeBtn').innerHTML=(dark?ICON.sun:ICON.moon)+`<span>${dark?'Light':'Dark'}</span>`;
  $('#themeBtn').setAttribute('aria-pressed',dark);
  $('#themeBtn').setAttribute('aria-label',t('themeLabel'));
}
$('#themeBtn').onclick=()=>{
  document.body.classList.toggle('dark');
  store.set('dark',document.body.classList.contains('dark'));syncThemeBtn();
};
const FONT_STEPS=[1,1.15,1.3,1.45];
let fontStep=store.get('fontStep',null);
if(fontStep===null)fontStep=store.get('fontScale',1)>1?2:0; // purani setting migrate
function applyFont(){
  const s=FONT_STEPS[fontStep];
  document.documentElement.style.setProperty('--arabicScale',s);
  document.documentElement.style.setProperty('--meanScale',1+(s-1)*.55);
  const btn=$('#fontBtn');
  btn.innerHTML=`<bdi>${fontStep>=FONT_STEPS.length-1?'A−':'A+'}</bdi>`;
  btn.setAttribute('aria-label',`${t('fontLabel')} (${num(fontStep+1)}/${num(FONT_STEPS.length)})`);
  btn.title=btn.getAttribute('aria-label');
}
$('#fontBtn').onclick=()=>{
  fontStep=fontStep>=FONT_STEPS.length-1?0:fontStep+1;
  store.set('fontStep',fontStep);store.set('fontScale',FONT_STEPS[fontStep]);applyFont();
};

/* ---------- Daily dua + streak + share ---------- */
let learned=new Set(store.get('learned',[])); // purana progress mehfooz (Alfaz baad mein wapas aayega)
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
(function streak(){
  const today=new Date();today.setHours(0,0,0,0);
  const last=store.get('lastVisit',null);let n=store.get('streak',0);
  if(last!==today.getTime()){
    n=(last===today.getTime()-86400000)?n+1:1;
    store.set('streak',n);store.set('lastVisit',today.getTime());
  }
  window._streak=n;
})();
function renderStreak(){$('#streakChip').innerHTML=meaningHTML(window._streak>1?t('streak')(window._streak):t('streakStart'));}
$('#shareBtn').onclick=async()=>{
  const {d,i}=dailyDua();
  const text=`Aaj ki dua: ${d.title} — ${d.arabic} (${d.translit}) Maani: ${d.fullU} / ${NAMAZ_URDU[i].full} (${d.fullE}) Source: ${d.ref} — Samajh Kar Namaz`;
  try{
    if(navigator.share)await navigator.share({title:'Samajh Kar Namaz',text});
    else{await navigator.clipboard.writeText(text);toast(t('copied'));}
  }catch(e){}
};
$('#continueBtn').onclick=()=>{
  const next=NAMAZ.findIndex((d,i)=>!namazDone.has(i));
  stepIdx=next>=0?next:0;stepMode=true;
  syncToggle($('#stepBtn'),'step',true);renderNamaz();
  $('#tab-namaz').scrollIntoView({behavior:'smooth'});
};

/* ---------- Namaz sections ---------- */
let stepMode=false,stepIdx=0,namazDone=new Set(store.get('namazDone',[]));
let openSet=new Set([0]); // pehla hissa khula
function shortTitle(d,i){
  const raw=lang==='urdu'?NAMAZ_URDU[i].title:d.title;
  return raw.replace(/^[\d۰-۹]+[.۔]\s*/,'');
}
function arabicHTML(d){
  // ۝ par ayat/hissa alag line mein — akela lafz orphan na ho
  return d.arabic.split('۝').map(p=>p.trim()).filter(Boolean)
    .map(p=>`<span class="verse">${esc(p)} ۝</span>`).join('');
}
function duaHTML(d,i){
  const u=NAMAZ_URDU[i];
  const title=lang==='urdu'?`<span class="urdu" lang="ur" dir="rtl">${esc(u.title)}</span>`:esc(d.title);
  const full=lang==='urdu'?u.full:d.fullU;
  const open=stepMode||openSet.has(i);
  return `<section class="dua ${namazDone.has(i)?'completed':''} ${open?'open':''}" id="dua-${i}">
  <button class="duaHead" type="button" data-toggle="${i}" aria-expanded="${open}" aria-controls="duaBody-${i}">
    <span class="duaNum" aria-hidden="true">${namazDone.has(i)?'✓':num(i+1)}</span>
    <h3>${title}</h3>
    <span class="ref">${t('source')}: ${esc(d.ref)}</span>
    <span class="chev" aria-hidden="true">${ICON.chev}</span>
  </button>
  <div class="duaBody" id="duaBody-${i}">
  <div class="duaActions">
    <button class="actBtn" data-speak-dua="${i}" type="button" aria-label="${esc(t('listenDua'))}: ${esc(d.title)}">${ICON.speaker}${meaningHTML(t('listenDua'))}</button>
    <button class="actBtn" data-copy-dua="${i}" type="button" aria-label="${esc(t('copyDua'))}: ${esc(d.title)}">${ICON.copy}${meaningHTML(t('copyDua'))}</button>
    <button class="doneBtn ${namazDone.has(i)?'done':''}" data-done="${i}" type="button" aria-pressed="${namazDone.has(i)}">${meaningHTML(namazDone.has(i)?t('done'):t('markDone'))}</button>
  </div>
  <div class="arabic" lang="ar" dir="rtl">${arabicHTML(d)}</div>
  <div class="translit" dir="ltr">${esc(d.translit)}</div>
  <div class="words">${d.words.map((w,j)=>`<div class="word" tabindex="0" role="button" aria-label="${esc(w[1])}">
    <button class="speakBtn" data-speak-word="${i}:${j}" type="button" aria-label="${lang==='urdu'?'سنیں':'Sunein'}: ${esc(w[1])}">${ICON.speaker}</button>
    <div class="a" lang="ar" dir="rtl">${esc(w[0])}</div><div class="r" dir="ltr">${esc(w[1])}</div>
    <div class="u ${lang==='urdu'?'urdu':''}" ${lang==='urdu'?'lang="ur" dir="rtl"':''}>${esc(lang==='urdu'?u.words[j]:w[2])}</div>
    <div class="e" lang="en" dir="ltr">${esc(w[3])}</div></div>`).join('')}</div>
  <div class="full"><span class="meaningPart"><b>${meaningHTML(t('fullT'))}</b> ${meaningHTML(full)}<br>
  <b>Full translation:</b> <span lang="en" dir="ltr">${esc(d.fullE)}</span></span></div>
  </div></section>`;
}
function renderChips(){
  const nav=$('#jumpChips');
  nav.setAttribute('aria-label',t('chipsLabel'));
  nav.innerHTML=NAMAZ.map((d,i)=>
    `<button class="chip ${namazDone.has(i)?'done':''}" type="button" data-jump="${i}"
      aria-label="${esc(shortTitle(d,i))}${namazDone.has(i)?(lang==='urdu'?' (مکمل)':' (completed)'):''}">
      ${namazDone.has(i)?'<span class="tick">✓</span> ':''}${num(i+1)}. ${meaningHTML(shortTitle(d,i))}</button>`).join('');
  nav.querySelectorAll('[data-jump]').forEach(btn=>{
    btn.onclick=()=>{
      const i=+btn.dataset.jump;
      if(stepMode){stepIdx=i;renderNamaz();}
      else{openSet.add(i);renderNamaz();
        const el=document.getElementById('dua-'+i);
        if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}
    };
  });
}
function renderNamaz(){
  if(stepMode){
    $('#namazList').innerHTML=
      `<div class="progressWrap"><div class="progressBar" style="transform:scaleX(${(stepIdx+1)/NAMAZ.length})"></div></div>
       <p class="stepDots">${meaningHTML(t('stepOf')(stepIdx+1,NAMAZ.length))}</p>`+duaHTML(NAMAZ[stepIdx],stepIdx)+
      `<div class="stepNav">
         <button class="btn" id="prevStep" type="button" ${stepIdx===0?'disabled':''}>${meaningHTML(t('prev'))}</button>
         <button class="btn primary" id="nextStep" type="button" ${stepIdx===NAMAZ.length-1?'disabled':''}>${meaningHTML(t('next'))}</button>
       </div>`;
    const p=$('#prevStep'),n=$('#nextStep');
    if(p)p.onclick=()=>{stepIdx--;renderNamaz();};
    if(n)n.onclick=()=>{stepIdx++;renderNamaz();};
  }else{
    $('#namazList').innerHTML=NAMAZ.map(duaHTML).join('');
  }
  const done=namazDone.size;
  $('#namazProgress').innerHTML=meaningHTML(t('namazDoneOf')(done));
  $('#namazBar').style.transform=`scaleX(${done/NAMAZ.length})`;
  $('#namazPct').textContent=num(Math.round(done/NAMAZ.length*100))+(lang==='urdu'?'٪':'%');
  $('#namazWrap').setAttribute('aria-valuenow',done);
  const cel=$('#celebrate');
  cel.hidden=done!==NAMAZ.length;
  if(done===NAMAZ.length)cel.innerHTML=meaningHTML(t('celebrate'));
  renderChips();
  document.querySelectorAll('[data-toggle]').forEach(btn=>{
    btn.onclick=()=>{
      if(stepMode)return;
      const i=+btn.dataset.toggle;
      openSet.has(i)?openSet.delete(i):openSet.add(i);
      renderNamaz();
    };
  });
  document.querySelectorAll('[data-done]').forEach(btn=>{
    btn.onclick=()=>{const i=+btn.dataset.done;
      namazDone.has(i)?namazDone.delete(i):namazDone.add(i);
      store.set('namazDone',[...namazDone]);renderNamaz();};
  });
  document.querySelectorAll('[data-speak-dua]').forEach(btn=>{
    btn.onclick=()=>speakArabic(NAMAZ[+btn.dataset.speakDua].arabic.replace(/۝/g,' '),btn);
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
  applyAudioState();
}
function syncToggle(btn,key,on){
  btn.innerHTML=`${meaningHTML(t(key))}: ${on?'ON':'OFF'}`;
  btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on);
}
$('#stepBtn').onclick=function(){stepMode=!stepMode;syncToggle(this,'step',stepMode);renderNamaz();};
$('#hideBtn').onclick=function(){
  document.body.classList.toggle('hideMeanings');
  syncToggle(this,'hide',document.body.classList.contains('hideMeanings'));
};

/* ---------- Back to top ---------- */
const backTop=$('#backTop');
addEventListener('scroll',()=>backTop.classList.toggle('show',scrollY>600),{passive:true});
backTop.onclick=()=>scrollTo({top:0,behavior:'smooth'});

/* ---------- Language switch ---------- */
function applyLang(){
  document.documentElement.lang=lang==='urdu'?'ur':'ur-Latn';
  document.documentElement.dir=lang==='urdu'?'rtl':'ltr';
  $('#langUrdu').setAttribute('aria-pressed',lang==='urdu');
  $('#langRoman').setAttribute('aria-pressed',lang==='roman');
  $('#tagline').innerHTML=meaningHTML(t('tagline'));
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.innerHTML=meaningHTML(t(el.dataset.i18n));});
  syncToggle($('#stepBtn'),'step',stepMode);
  syncToggle($('#hideBtn'),'hide',document.body.classList.contains('hideMeanings'));
  syncThemeBtn();applyFont();
  renderDaily();renderStreak();renderNamaz();
}
$('#langUrdu').onclick=()=>{lang='urdu';store.set('lang',lang);applyLang();};
$('#langRoman').onclick=()=>{lang='roman';store.set('lang',lang);applyLang();};

/* ---------- Init ---------- */
applyLang();detectVoice();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js?v=8-redesign').catch(()=>{});
}

/* ---------- Header: static gold stars, drawn once ---------- */
(function(){
  const c=$('#bgCanvas');if(!c)return;
  const ctx=c.getContext('2d');
  function draw(){
    const W=c.width=c.offsetWidth,H=c.height=c.offsetHeight;
    ctx.clearRect(0,0,W,H);
    let seed=42;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
    const n=Math.min(80,Math.floor(W/16));
    for(let i=0;i<n;i++){
      ctx.beginPath();ctx.arc(rnd()*W,rnd()*H,rnd()*1.7+.5,0,7);
      ctx.fillStyle=`rgba(253,230,138,${.18+rnd()*.5})`;ctx.fill();
    }
  }
  draw();addEventListener('resize',draw);
})();
