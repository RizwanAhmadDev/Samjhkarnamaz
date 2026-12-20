// Namaz reading experience. Religious text comes only from data.js and urdu.js.
const $ = selector => document.querySelector(selector);
const store = {
  get(key, fallback) { try { const value = localStorage.getItem('skn_' + key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('skn_' + key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ } }
};
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let lang = store.get('lang', 'urdu') === 'roman' ? 'roman' : 'urdu';
let fontScale = store.get('fontScale', 1) === 1.25 ? 1.25 : 1;
let done = new Set((Array.isArray(store.get('namazDone', [])) ? store.get('namazDone', []) : []).filter(i => Number.isInteger(i) && i >= 0 && i < NAMAZ.length));
let stepMode = false, stepIndex = 0, hideMeanings = false, speakingButton = null;
const T = {
  heroKicker:{urdu:'تکبیر سے سلام تک · ۱۳ حصے',roman:'Takbeer se Salam tak · 13 hisse'},
  heroTitle:{urdu:'نماز کو سمجھیں، لفظ بہ لفظ',roman:'Namaz ko samjhein, lafz-ba-lafz'},
  heroCopy:{urdu:'ہر حصے میں عربی، تلفظ، ہر لفظ کا معنی اور مکمل ترجمہ ساتھ پڑھیں۔ اپنی رفتار سے ایک ایک حصہ سیکھیں۔',roman:'Har hisse mein Arabic, talaffuz, har lafz ka maani aur poora tarjama saath parhein. Apni raftaar se aik aik hissa seekhein.'},
  start:{urdu:'اگلا حصہ شروع کریں',roman:'Agla hissa shuru karein'},
  sectionKicker:{urdu:'آپ کا نماز کا سفر',roman:'Aap ka Namaz ka safar'},
  sectionTitle:{urdu:'نماز کے ۱۳ حصے',roman:'Namaz ke 13 hisse'},
  sectionIntro:{urdu:'پہلے پوری دعا پڑھیں، پھر لفظ بہ لفظ معنی دیکھیں، آخر میں مکمل ترجمہ۔',roman:'Pehle poori dua parhein, phir lafz-ba-lafz maani dekhein, aakhir mein poora tarjama.'},
  progress:n=>lang==='urdu'?`${n} / ۱۳ مکمل`:`${n} / 13 mukammal`,
  step:{urdu:'مرحلہ وار',roman:'Step-by-step'},
  hide:{urdu:'معنی چھپائیں',roman:'Maani chhupayein'},
  on:{urdu:'چالو',roman:'ON'},off:{urdu:'بند',roman:'OFF'},
  help:{urdu:'سننے کے لیے آلے پر عربی آواز دستیاب ہونی چاہیے۔ آواز مشینی ہے؛ تلفظ کی تصدیق استاد سے کریں۔',roman:'Sunne ke liye device par Arabic voice honi chahiye. Aawaz machine ki hai; talaffuz ki tasdeeq ustad se karein.'},
  source:{urdu:'حوالہ',roman:'Source'},
  listenDua:{urdu:'پوری دعا سنیں',roman:'Poori dua sunein'},
  listenWord:roman=>lang==='urdu'?`${roman} سنیں`:`Sunain: ${roman}`,
  copy:{urdu:'دعا کاپی کریں',roman:'Dua copy karein'},
  mark:{urdu:'مکمل نشان لگائیں',roman:'Mukammal mark karein'},
  marked:{urdu:'✓ مکمل',roman:'✓ Mukammal'},
  wordLabel:{urdu:'لفظ بہ لفظ',roman:'Lafz-ba-lafz'},
  fullLabel:{urdu:'مکمل ترجمہ',roman:'Poora tarjama'},
  show:{urdu:'معنی دیکھیں',roman:'Maani dekhein'},
  conceal:{urdu:'معنی چھپائیں',roman:'Maani chhupayein'},
  prev:{urdu:'← پچھلا حصہ',roman:'← Pichla hissa'},
  next:{urdu:'اگلا حصہ →',roman:'Agla hissa →'},
  part:(n,total)=>lang==='urdu'?`حصہ ${n} / ${total}`:`Hissa ${n} / ${total}`,
  copied:{urdu:'دعا، ترجمہ اور حوالہ کاپی ہو گئے۔',roman:'Dua, tarjama aur hawala copy ho gaye.'},
  copyFail:{urdu:'کاپی نہیں ہو سکا۔ دوبارہ کوشش کریں۔',roman:'Copy nahi ho saka. Dobara koshish karein.'},
  voiceFinding:{urdu:'عربی آواز تلاش کی جا رہی ہے…',roman:'Arabic voice dhoond rahe hain…'},
  voiceMissing:{urdu:'اس آلے پر عربی آواز دستیاب نہیں۔ عربی text پڑھیں یا آلے کی Arabic voice settings دیکھیں۔',roman:'Is device par Arabic voice dastiyab nahi. Arabic matn parhein ya device ki Arabic voice settings dekhein.'},
  speechMissing:{urdu:'یہ browser بول کر سنانے کی سہولت نہیں دیتا۔',roman:'Ye browser bol kar sunane ki sahulat nahi deta.'},
  speechFail:{urdu:'آواز چل نہیں سکی۔ دوبارہ کوشش کریں۔',roman:'Aawaz chal nahi saki. Dobara koshish karein.'},
  dark:{urdu:'ڈارک موڈ',roman:'Dark mode'},light:{urdu:'لائٹ موڈ',roman:'Light mode'},
  sourceNote:{urdu:'ہر دعا کا اصل حوالہ اس کے ساتھ درج ہے۔',roman:'Har dua ka asal hawala us ke saath diya gaya hai.'},
  reviewNote:{urdu:'یہ رضاکارانہ تعلیمی منصوبہ ہے؛ دینی متن کی نظرثانی اہلِ علم سے ہونی چاہیے۔',roman:'Ye volunteer taleemi project hai; deeni matn ki review ahl-e-ilm se honi chahiye.'}
};
const t = key => typeof T[key] === 'function' ? T[key] : T[key][lang];
const meaning = value => lang === 'urdu' ? `<span class="urdu" lang="ur" dir="rtl">${esc(value)}</span>` : `<span lang="ur-Latn">${esc(value)}</span>`;
const speakerIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zm12.5 3a3.5 3.5 0 0 0-2-3.16v6.32a3.5 3.5 0 0 0 2-3.16zm-2-8v2.1a6 6 0 0 1 0 11.8V20a8 8 0 0 0 0-16z"/></svg>';
function toast(message) {
  const node = $('#toast'); node.textContent = message; node.classList.add('is-visible');
  clearTimeout(node._timer); node._timer = setTimeout(() => node.classList.remove('is-visible'), 3500);
}
function stopSpeech() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  speakingButton?.classList.remove('is-speaking'); speakingButton = null;
}
async function arabicVoice() {
  const synth = window.speechSynthesis;
  let voices = synth.getVoices();
  if (!voices.length) {
    toast(t('voiceFinding'));
    await new Promise(resolve => {
      const finish = () => { clearTimeout(timer); synth.removeEventListener('voiceschanged', finish); resolve(); };
      const timer = setTimeout(finish, 1600);
      synth.addEventListener('voiceschanged', finish, {once:true});
    });
    voices = synth.getVoices();
  }
  return voices.find(voice => /^ar[-_]SA$/i.test(voice.lang)) || voices.find(voice => /^ar([-_]|$)/i.test(voice.lang));
}
async function speakArabic(text, button) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { toast(t('speechMissing')); return; }
  const voice = await arabicVoice();
  if (!voice) { toast(t('voiceMissing')); return; }
  stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ar-SA'; utterance.voice = voice; utterance.rate = .78;
  speakingButton = button; button.classList.add('is-speaking');
  utterance.onend = () => { button.classList.remove('is-speaking'); if (speakingButton === button) speakingButton = null; };
  utterance.onerror = event => {
    button.classList.remove('is-speaking'); if (speakingButton === button) speakingButton = null;
    if (event.error !== 'canceled' && event.error !== 'interrupted') toast(t('speechFail'));
  };
  window.speechSynthesis.speak(utterance);
}
async function copyDua(index) {
  const dua = NAMAZ[index], urdu = NAMAZ_URDU[index];
  const text = [dua.title, dua.arabic, dua.translit, lang === 'urdu' ? urdu.full : dua.fullU, dua.fullE, 'Source: ' + dua.ref].join('\n');
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    else {
      const field = document.createElement('textarea'); field.value = text; field.style.position = 'fixed'; field.style.opacity = '0';
      document.body.append(field); field.select(); const copied = document.execCommand('copy'); field.remove();
      if (!copied) throw new Error('copy unavailable');
    }
    toast(t('copied'));
  } catch { toast(t('copyFail')); }
}
function syncTheme() {
  const dark = document.body.classList.contains('dark');
  $('#themeBtn').textContent = dark ? t('light') : t('dark');
  $('#themeBtn').setAttribute('aria-pressed', String(dark));
  $('#themeBtn').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
function syncToggle(button, key, active) {
  button.textContent = `${t(key)}: ${active ? t('on') : t('off')}`;
  button.setAttribute('aria-pressed', String(active));
}
function updateProgress() {
  $('#progressCount').textContent = t('progress')(done.size);
  $('#progressTrack').setAttribute('aria-valuenow', String(done.size));
  $('#progressBar').style.width = `${done.size / NAMAZ.length * 100}%`;
}
function cardHTML(dua, index) {
  const urdu = NAMAZ_URDU[index];
  const title = lang === 'urdu' ? meaning(urdu.title) : esc(dua.title);
  const selectedFull = lang === 'urdu' ? urdu.full : dua.fullU;
  const words = dua.words.map((word, number) => `
    <div class="dua-word" data-word-card="${index}:${number}">
      <div class="word-arabic arabic-font" lang="ar" dir="rtl">${esc(word[0])}</div>
      <div class="word-roman" lang="ar-Latn">${esc(word[1])}</div>
      <div class="word-meaning" ${hideMeanings ? 'aria-hidden="true"' : ''}>${meaning(lang === 'urdu' ? urdu.words[number] : word[2])}</div>
      <div class="word-english" lang="en" ${hideMeanings ? 'aria-hidden="true"' : ''}>${esc(word[3])}</div>
      <div class="word-actions">
        <button class="word-reveal" type="button" data-reveal="${index}:${number}" aria-expanded="false" ${hideMeanings ? '' : 'hidden'}>${t('show')}</button>
        <button class="speaker-button" type="button" data-speak-word="${index}:${number}" aria-label="${esc(t('listenWord')(word[1]))}">${speakerIcon}</button>
      </div>
    </div>`).join('');
  return `<article class="dua-card ${done.has(index) ? 'is-complete' : ''}" tabindex="-1" data-dua="${index}">
    <div class="dua-header"><h3>${title}</h3><span class="reference">${t('source')}: ${esc(dua.ref)}</span></div>
    <div class="dua-actions">
      <button class="action-button" type="button" data-speak-dua="${index}">${speakerIcon} ${t('listenDua')}</button>
      <button class="action-button" type="button" data-copy="${index}">${t('copy')}</button>
      <button class="action-button" type="button" data-done="${index}" aria-pressed="${done.has(index)}">${done.has(index) ? t('marked') : t('mark')}</button>
    </div>
    <p class="dua-arabic arabic-font" lang="ar" dir="rtl">${esc(dua.arabic)}</p>
    <p class="transliteration" lang="ar-Latn">${esc(dua.translit)}</p>
    <p class="block-label">${t('wordLabel')}</p>
    <div class="dua-words">${words}</div>
    <div class="full-meaning">
      <button class="full-reveal" type="button" data-full-reveal aria-expanded="false" ${hideMeanings ? '' : 'hidden'}>${t('show')}</button>
      <div class="full-content" ${hideMeanings ? 'hidden' : ''}>
        <p><b>${t('fullLabel')}:</b> ${meaning(selectedFull)}</p>
        <p><b lang="en">Full translation:</b> <span lang="en">${esc(dua.fullE)}</span></p>
      </div>
    </div>
  </article>`;
}
function renderNamaz() {
  stopSpeech();
  if (stepMode) {
    stepIndex = Math.max(0, Math.min(NAMAZ.length - 1, stepIndex));
    $('#namazList').innerHTML = `<p class="step-status">${t('part')(stepIndex + 1, NAMAZ.length)}</p>${cardHTML(NAMAZ[stepIndex], stepIndex)}
      <div class="step-nav"><button class="button button-secondary" type="button" data-prev ${stepIndex === 0 ? 'disabled' : ''}>${t('prev')}</button>
      <button class="button button-secondary" type="button" data-next ${stepIndex === NAMAZ.length - 1 ? 'disabled' : ''}>${t('next')}</button></div>`;
  } else $('#namazList').innerHTML = NAMAZ.map(cardHTML).join('');
  updateProgress();
}
function applyLanguage() {
  document.documentElement.lang = lang === 'urdu' ? 'ur' : 'ur-Latn';
  for (const key of ['heroKicker','heroTitle','heroCopy','sectionKicker','sectionTitle','sectionIntro','speechHelp','sourceNote','reviewNote']) $('#' + key).innerHTML = meaning(t(key === 'speechHelp' ? 'help' : key));
  $('#startBtn').textContent = t('start');
  $('#langUrdu').setAttribute('aria-pressed', String(lang === 'urdu'));
  $('#langRoman').setAttribute('aria-pressed', String(lang === 'roman'));
  syncTheme(); syncToggle($('#stepBtn'), 'step', stepMode); syncToggle($('#hideBtn'), 'hide', hideMeanings); renderNamaz();
}
$('#namazList').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.speakDua !== undefined) { speakArabic(NAMAZ[Number(button.dataset.speakDua)].arabic, button); return; }
  if (button.dataset.speakWord) {
    const [i,j] = button.dataset.speakWord.split(':').map(Number);
    speakArabic(NAMAZ[i].words[j][0], button); return;
  }
  if (button.dataset.copy !== undefined) { copyDua(Number(button.dataset.copy)); return; }
  if (button.dataset.done !== undefined) {
    const index = Number(button.dataset.done);
    done.has(index) ? done.delete(index) : done.add(index);
    store.set('namazDone', [...done]); renderNamaz(); return;
  }
  if (button.dataset.reveal) {
    const card = button.closest('.dua-word'), expanded = button.getAttribute('aria-expanded') === 'true';
    card.classList.toggle('is-revealed', !expanded);
    card.querySelectorAll('.word-meaning,.word-english').forEach(node => node.setAttribute('aria-hidden', String(expanded)));
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? t('show') : t('conceal'); return;
  }
  if (button.dataset.fullReveal !== undefined) {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.nextElementSibling.hidden = expanded; button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? t('show') : t('conceal'); return;
  }
  if (button.hasAttribute('data-prev')) { stepIndex--; renderNamaz(); $('#namazList article')?.focus(); return; }
  if (button.hasAttribute('data-next')) { stepIndex++; renderNamaz(); $('#namazList article')?.focus(); }
});
$('#stepBtn').addEventListener('click', () => { stepMode = !stepMode; if (stepMode) stepIndex = Math.max(0, NAMAZ.findIndex((_,i) => !done.has(i))); syncToggle($('#stepBtn'), 'step', stepMode); renderNamaz(); });
$('#hideBtn').addEventListener('click', () => { hideMeanings = !hideMeanings; document.body.classList.toggle('meaning-hidden', hideMeanings); syncToggle($('#hideBtn'), 'hide', hideMeanings); renderNamaz(); });
$('#startBtn').addEventListener('click', () => { stepMode = true; stepIndex = Math.max(0, NAMAZ.findIndex((_,i) => !done.has(i))); syncToggle($('#stepBtn'), 'step', true); renderNamaz(); $('#namazList article')?.scrollIntoView({behavior:'smooth',block:'start'}); $('#namazList article')?.focus({preventScroll:true}); });
$('#langUrdu').addEventListener('click', () => { lang = 'urdu'; store.set('lang', lang); applyLanguage(); });
$('#langRoman').addEventListener('click', () => { lang = 'roman'; store.set('lang', lang); applyLanguage(); });
$('#themeBtn').addEventListener('click', () => { document.body.classList.toggle('dark'); store.set('dark', document.body.classList.contains('dark')); syncTheme(); });
$('#fontBtn').addEventListener('click', () => { fontScale = fontScale > 1 ? 1 : 1.25; store.set('fontScale', fontScale); document.documentElement.style.setProperty('--arabic-scale', fontScale); $('#fontBtn').textContent = fontScale > 1 ? 'A−' : 'A+'; $('#fontBtn').setAttribute('aria-label', fontScale > 1 ? 'Decrease Arabic text size' : 'Increase Arabic text size'); });
if (store.get('dark', false)) document.body.classList.add('dark');
document.documentElement.style.setProperty('--arabic-scale', fontScale);
$('#fontBtn').textContent = fontScale > 1 ? 'A−' : 'A+';
applyLanguage();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
