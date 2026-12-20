// Samajh Kar Namaz — app logic (vanilla JS, no build step, Vercel-ready)
const $=s=>document.querySelector(s);
const store={
  get(k,d){try{const v=localStorage.getItem('skn_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('skn_'+k,JSON.stringify(v))}catch(e){}}
};

/* ---------- Theme ---------- */
if(store.get('dark',false))document.body.classList.add('dark');
$('#themeBtn').onclick=()=>{
  document.body.classList.toggle('dark');
  store.set('dark',document.body.classList.contains('dark'));
};

/* ---------- Tabs ---------- */
document.querySelectorAll('nav button[data-tab]').forEach(btn=>{
  btn.onclick=()=>{
    document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));
    document.querySelectorAll('.tabPage').forEach(p=>p.classList.remove('on'));
    btn.classList.add('on');
    $('#tab-'+btn.dataset.tab).classList.add('on');
    window.scrollTo({top:0,behavior:'smooth'});
  };
});

/* ---------- Daily word ---------- */
(function(){
  const now=new Date(),start=new Date(now.getFullYear(),0,0);
  const day=Math.floor((now-start)/86400000);
  const w=WORDS[day%WORDS.length];
  $('#dailyArabic').textContent=w[1];
  $('#dailyMeaning').textContent=`${w[2]} — ${w[3]} (${w[4]})`;
  $('#dailyFreq').textContent=`Quran mein ${w[5].toLocaleString()} martaba · Rank #${w[0]}`;
})();

/* ---------- Namaz ---------- */
let stepMode=false,stepIdx=0;
function duaHTML(d){
  return `<section class="dua"><h3>${d.title}</h3><div class="ref">Source: ${d.ref}</div>
  <div class="arabic">${d.arabic}</div><div class="translit">${d.translit}</div>
  <div class="words">${d.words.map(w=>`<div class="word"><div class="a">${w[0]}</div><div class="r">${w[1]}</div><div class="u">${w[2]}</div><div class="e">${w[3]}</div></div>`).join('')}</div>
  <div class="full"><b>Poora tarjama:</b> ${d.fullU}<br><b>Full translation:</b> ${d.fullE}</div></section>`;
}
function renderNamaz(){
  if(stepMode){
    $('#namazList').innerHTML=
      `<div class="progressWrap"><div class="progressBar" style="width:${(stepIdx+1)/NAMAZ.length*100}%"></div></div>
       <p class="sub">Qadam ${stepIdx+1} / ${NAMAZ.length}</p>`+duaHTML(NAMAZ[stepIdx])+
      `<div class="stepNav">
         <button class="btn" id="prevStep" ${stepIdx===0?'disabled':''}>← Pichla</button>
         <button class="btn primary" id="nextStep" ${stepIdx===NAMAZ.length-1?'disabled':''}>Agla →</button>
       </div>`;
    const p=$('#prevStep'),n=$('#nextStep');
    if(p)p.onclick=()=>{stepIdx--;renderNamaz()};
    if(n)n.onclick=()=>{stepIdx++;renderNamaz()};
  }else{
    $('#namazList').innerHTML=NAMAZ.map(duaHTML).join('');
  }
}
$('#stepBtn').onclick=function(){stepMode=!stepMode;this.classList.toggle('on',stepMode);
  this.textContent='Step-by-step mode: '+(stepMode?'ON':'OFF');renderNamaz();};
$('#hideBtn').onclick=function(){document.body.classList.toggle('hideMeanings');
  const on=document.body.classList.contains('hideMeanings');
  this.classList.toggle('on',on);this.textContent='Maani chhupayein (khud test): '+(on?'ON':'OFF');};

/* ---------- Quran words ---------- */
let flip=false,learned=new Set(store.get('learned',[]));
function saveLearned(){store.set('learned',[...learned]);updateProgress();}
function updateProgress(){
  const n=learned.size;
  $('#learnedCount').textContent=n+' / 100 alfaz seekh liye';
  $('#learnedBar').style.width=n+'%';
  const cover=n>=100?'55.4%':n>=50?'45.9%':n>=25?'36.5%':'—';
  $('#coverText').textContent=n>=25?`Is ka matlab: Quran ka taqreeban ${cover} hissa ab pehchana hua lagega, In Sha Allah.`:'Pehle 25 alfaz seekh lein — Quran ka 36.5% hissa pehchana hua lagne lagega.';
}
function renderWords(){
  const f=$('#search').value.trim().toLowerCase();
  const filter=$('#filter').value;
  const list=WORDS.filter(w=>{
    if(filter==='learned'&&!learned.has(w[0]))return false;
    if(filter==='remaining'&&learned.has(w[0]))return false;
    return !f||w[1].includes(f)||w[2].toLowerCase().includes(f)||w[3].toLowerCase().includes(f)||w[4].toLowerCase().includes(f);
  });
  $('#wordGrid').innerHTML=list.map(w=>`
  <div class="wcard ${learned.has(w[0])?'learned':''}" data-rank="${w[0]}">
    <div class="rank">#${w[0]}</div><div class="a">${w[1]}</div><div class="r">${w[2]}</div>
    <div class="meaning ${flip?'hidden':''}"><div class="u">${w[3]}</div><div class="e">${w[4]}</div></div>
    <div class="freq">Quran mein ${w[5].toLocaleString()} martaba</div>
    <button class="learnBtn" data-learn="${w[0]}">${learned.has(w[0])?'✓ Seekh liya':'Seekh liya mark karein'}</button>
  </div>`).join('')||'<p>Koi lafz nahi mila.</p>';
  document.querySelectorAll('.wcard').forEach(card=>{
    card.onclick=e=>{
      if(e.target.dataset.learn)return;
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
$('#search').addEventListener('input',renderWords);
$('#filter').addEventListener('change',renderWords);
$('#flipBtn').onclick=function(){flip=!flip;this.classList.toggle('on',flip);
  this.textContent='Flashcard mode: '+(flip?'ON':'OFF');
  $('#flipHint').style.display=flip?'block':'none';renderWords();};

/* ---------- Quiz ---------- */
let quiz=[],qIdx=0,score=0,answered=false;
function shuffle(a){return a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);}
function startQuiz(){
  quiz=shuffle(WORDS).slice(0,10);qIdx=0;score=0;showQuestion();
}
function showQuestion(){
  answered=false;
  if(qIdx>=quiz.length){
    $('#quizBox').innerHTML=`<div class="quizCard"><h3>Quiz mukammal!</h3>
      <p style="font-size:1.4rem;margin:.8rem 0">Score: <b>${score} / ${quiz.length}</b></p>
      <p class="sub">${score>=8?'MashaAllah, bohat khoob!':score>=5?'Acha hai — flashcard mode mein thodi aur practice karein.':'Koi baat nahi — alfaz wale hisse mein seekh kar dobara try karein.'}</p>
      <button class="btn primary" onclick="startQuiz()">Dobara quiz</button></div>`;
    return;
  }
  const w=quiz[qIdx];
  const wrong=shuffle(WORDS.filter(x=>x[0]!==w[0])).slice(0,3);
  const opts=shuffle([w,...wrong]);
  $('#quizBox').innerHTML=`<div class="quizCard">
    <div class="sub">Sawal ${qIdx+1} / ${quiz.length} · Score: ${score}</div>
    <div class="a">${w[1]}</div><div class="sub">${w[2]} — is ka maani kya hai?</div>
    <div class="quizOpts">${opts.map(o=>`<button data-rank="${o[0]}">${o[3]}</button>`).join('')}</div>
    <div id="quizNext" style="margin-top:1rem"></div></div>`;
  document.querySelectorAll('.quizOpts button').forEach(btn=>{
    btn.onclick=()=>{
      if(answered)return;answered=true;
      const ok=+btn.dataset.rank===w[0];
      btn.classList.add(ok?'correct':'wrong');
      if(ok)score++;else document.querySelector(`.quizOpts button[data-rank="${w[0]}"]`).classList.add('correct');
      $('#quizNext').innerHTML=`<button class="btn primary" id="nextQ">${qIdx===quiz.length-1?'Result dekhein':'Agla sawal →'}</button>`;
      $('#nextQ').onclick=()=>{qIdx++;showQuestion();};
    };
  });
}
$('#startQuizBtn').onclick=startQuiz;

/* ---------- Init ---------- */
renderNamaz();renderWords();updateProgress();
