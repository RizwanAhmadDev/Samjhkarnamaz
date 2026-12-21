// Namaz reading experience. Religious text comes only from data.js and urdu.js.
const $ = selector => document.querySelector(selector);
const store = {
  get(key, fallback) { try { const value = localStorage.getItem('skn_' + key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('skn_' + key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ } }
};
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let lang = store.get('lang', 'urdu') === 'roman' ? 'roman' : 'urdu';
const FONT_SCALES = [1, 1.15, 1.3, 1.45];
let fontStep = Math.max(0, FONT_SCALES.findIndex(scale => scale >= store.get('fontScale', 1)));
let done = new Set((Array.isArray(store.get('namazDone', [])) ? store.get('namazDone', []) : []).filter(i => Number.isInteger(i) && i >= 0 && i < NAMAZ.length));
let stepMode = false, stepIndex = 0, hideMeanings = false, speakingButton = null;
let openSections = new Set([0]);
let voiceState = 'checking', selectedVoice = null;
const urduDigits = value => String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]);
const T = {
  heroKicker:{urdu:'تکبیر سے سلام تک · ۱۳ حصے',roman:'Takbeer se Salam tak · 13 hisse'},
  heroTitle:{urdu:'نماز کو سمجھیں، لفظ بہ لفظ',roman:'Namaz ko samjhein, lafz-ba-lafz'},
  heroCopy:{urdu:'ہر حصے میں عربی، تلفظ، ہر لفظ کا معنی اور مکمل ترجمہ ساتھ پڑھیں۔ اپنی رفتار سے ایک ایک حصہ سیکھیں۔',roman:'Har hisse mein Arabic, talaffuz, har lafz ka maani aur poora tarjama saath parhein. Apni raftaar se aik aik hissa seekhein.'},
  start:{urdu:'اگلا حصہ شروع کریں',roman:'Agla hissa shuru karein'},
  sectionKicker:{urdu:'آپ کا نماز کا سفر',roman:'Aap ka Namaz ka safar'},
  sectionTitle:{urdu:'نماز کے ۱۳ حصے',roman:'Namaz ke 13 hisse'},
  sectionIntro:{urdu:'پہلے پوری دعا پڑھیں، پھر لفظ بہ لفظ معنی دیکھیں، آخر میں مکمل ترجمہ۔',roman:'Pehle poori dua parhein, phir lafz-ba-lafz maani dekhein, aakhir mein poora tarjama.'},
  progress:n=>lang==='urdu'?`${urduDigits(n)} / ۱۳ مکمل`:`${n} / 13 mukammal`,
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
  prev:{urdu:'پچھلا حصہ →',roman:'← Pichla hissa'},
  next:{urdu:'← اگلا حصہ',roman:'Agla hissa →'},
  part:(n,total)=>lang==='urdu'?`حصہ ${urduDigits(n)} / ${urduDigits(total)}`:`Hissa ${n} / ${total}`,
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
function syncFont() {
  document.documentElement.style.setProperty('--arabic-scale', FONT_SCALES[fontStep]);
  document.documentElement.style.setProperty('--meaning-scale', FONT_SCALES[fontStep]);
  const decrease = fontStep === FONT_SCALES.length - 1;
  $('#fontBtn').textContent = decrease ? 'A−' : 'A+';
  const label = lang === 'urdu' ? (decrease ? 'متن کا اصل سائز بحال کریں' : 'متن کا سائز بڑھائیں') : (decrease ? 'Reset text size' : 'Increase text size');
  $('#fontBtn').setAttribute('aria-label', label);
  $('#fontBtn').title = label;
}
function detectArabicVoice() {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    voiceState = 'unsupported'; selectedVoice = null;
  } else {
    const voices = speechSynthesis.getVoices();
    selectedVoice = voices.find(voice => /^ar[-_]SA$/i.test(voice.lang)) || voices.find(voice => /^ar([-_]|$)/i.test(voice.lang)) || null;
    voiceState = selectedVoice ? 'ready' : 'missing';
  }
  updateAudioControls();
}
function updateAudioControls() {
  const message = voiceState === 'unsupported' ? t('speechMissing') : voiceState === 'missing' ? t('voiceMissing') : t('help');
  $('#speechHelp').textContent = message;
  document.querySelectorAll('[data-speak-word],[data-speak-dua]').forEach(button => {
    button.disabled = voiceState !== 'ready';
    button.title = voiceState === 'ready' ? button.getAttribute('aria-label') || t('listenDua') : message;
  });
}
function stopSpeech() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  speakingButton?.classList.remove('is-speaking'); speakingButton = null;
}
function speakArabic(text, button) {
  if (voiceState !== 'ready' || !selectedVoice) { detectArabicVoice(); return; }
  stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ar-SA'; utterance.voice = selectedVoice; utterance.rate = .78;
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
  const text = [dua.title, dua.arabic, dua.translit, lang === 'urdu' ? urdu.full : dua.fullU, dua.fullE, t('source') + ': ' + dua.ref].join('\n');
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
  $('#completion').hidden = done.size !== NAMAZ.length;
  $('#completionMessage').textContent = done.size === NAMAZ.length ? (lang === 'urdu' ? 'مبارک ہو! آپ نے نماز کے تمام ۱۳ حصے مکمل کر لیے۔' : 'Mubarak ho! Aap ne Namaz ke tamam 13 hisse mukammal kar liye.') : '';
  $('#restartBtn').textContent = lang === 'urdu' ? 'دوبارہ شروع کریں' : 'Dobara shuru karein';
  $('#progressCount').textContent = t('progress')(done.size);
  $('#progressTrack').setAttribute('aria-valuenow', String(done.size));
  $('#progressBar').style.width = `${done.size / NAMAZ.length * 100}%`;
  $('#jumpList').innerHTML = NAMAZ.map((dua, index) => {
    const title = (lang === 'urdu' ? NAMAZ_URDU[index].title : dua.title).replace(/^[۰-۹٠-٩0-9]+[۔.]\s*/, '');
    return `<button class="jump-chip ${done.has(index) ? 'is-complete' : ''}" type="button" data-jump="${index}" title="${esc(title)}" aria-label="${esc(lang === 'urdu' ? NAMAZ_URDU[index].title : dua.title)}${done.has(index) ? (lang === 'urdu' ? '، ' + t('marked') : ', completed') : ''}" ${stepMode && stepIndex === index ? 'aria-current="step"' : ''}>${lang === 'urdu' ? urduDigits(index + 1) : index + 1}${lang === 'urdu' ? '۔' : '.'} <span class="jump-title">${esc(title)}</span>${done.has(index) ? ' <span aria-hidden="true">✓</span>' : ''}</button>`;
  }).join('');
}
function cardHTML(dua, index) {
  const urdu = NAMAZ_URDU[index];
  const title = lang === 'urdu' ? meaning(urdu.title) : esc(dua.title);
  const selectedFull = lang === 'urdu' ? urdu.full : dua.fullU;
  const expanded = stepMode || openSections.has(index);
  const arabicLines = (index === 4 || index === 10) ? dua.arabic.split('۝').map((line, number, lines) => `<span class="ayah-line">${esc(line.trim())}${number < lines.length - 1 ? ' ۝' : ''}</span>`).join('') : esc(dua.arabic);
  const words = dua.words.map((word, number) => `
    <div class="dua-word" data-word-card="${index}:${number}">
      <div class="word-arabic arabic-font" lang="ar" dir="rtl">${esc(word[0])}</div>
      <div class="word-roman" lang="ar-Latn">${esc(word[1])}</div>
      <div class="word-meaning" ${hideMeanings ? 'aria-hidden="true"' : ''}>${meaning(lang === 'urdu' ? urdu.words[number] : word[2])}</div>
      <div class="word-english" lang="en" ${hideMeanings ? 'aria-hidden="true"' : ''}>${esc(word[3])}</div>
      <div class="word-actions">
        <button class="word-reveal" type="button" data-reveal="${index}:${number}" aria-expanded="false" ${hideMeanings ? '' : 'hidden'}>${t('show')}</button>
        <button class="speaker-button" type="button" data-speak-word="${index}:${number}" aria-label="${esc(t('listenWord')(word[1]))}" aria-describedby="speechHelp">${speakerIcon}</button>
      </div>
    </div>`).join('');
  return `<article class="dua-card ${done.has(index) ? 'is-complete' : ''}" id="dua-${index}" tabindex="-1" data-dua="${index}">
    <div class="dua-header"><h3><button class="collapse-button" type="button" data-expand="${index}" aria-expanded="${expanded}" aria-controls="dua-body-${index}"><span class="collapse-mark" aria-hidden="true">${expanded ? '−' : '+'}</span>${title}</button></h3><span class="reference">${t('source')}: ${esc(dua.ref)}</span></div>
    <div class="dua-body" id="dua-body-${index}" ${expanded ? '' : 'hidden'}>
    <div class="dua-actions">
      <button class="action-button" type="button" data-speak-dua="${index}" aria-label="${esc(t('listenDua'))}" aria-describedby="speechHelp">${speakerIcon} ${t('listenDua')}</button>
      <button class="action-button" type="button" data-copy="${index}">${t('copy')}</button>
      <button class="action-button" type="button" data-done="${index}" aria-pressed="${done.has(index)}">${done.has(index) ? t('marked') : t('mark')}</button>
    </div>
    <p class="dua-arabic arabic-font ${index === 4 ? 'fatiha-lines' : ''}" lang="ar" dir="rtl">${arabicLines}</p>
    <p class="transliteration" lang="ar-Latn">${esc(dua.translit)}</p>
    <p class="block-label">${t('wordLabel')}</p>
    <div class="dua-words">${words}</div>
    <div class="full-meaning">
      <button class="full-reveal" type="button" data-full-reveal aria-expanded="false" ${hideMeanings ? '' : 'hidden'}>${t('show')}</button>
      <div class="full-content" ${hideMeanings ? 'hidden' : ''}>
        <p><b>${t('fullLabel')}:</b> ${meaning(selectedFull)}</p>
        <p><b lang="en">Full translation:</b> <span lang="en">${esc(dua.fullE)}</span></p>
      </div>
    </div></div>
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
  updateAudioControls();
}
function applyLanguage() {
  $('#heroArabic').textContent = NAMAZ[0].arabic;
  $('#heroTranslation').innerHTML = meaning(lang === 'urdu' ? NAMAZ_URDU[0].full : NAMAZ[0].fullU);
  syncFont();
  $('#jumpList').setAttribute('aria-label', lang === 'urdu' ? 'نماز کے حصے' : 'Namaz sections');
  $('#backToTop').setAttribute('aria-label', lang === 'urdu' ? 'صفحے کے شروع میں جائیں' : 'Back to top');
  $('#progressTrack').setAttribute('aria-label', lang === 'urdu' ? 'نماز کے مکمل حصے' : 'Namaz sections completed');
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
  if (button.dataset.expand !== undefined) {
    const index = Number(button.dataset.expand);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    if (expanded) openSections.delete(index); else openSections.add(index);
    button.setAttribute('aria-expanded', String(!expanded));
    button.querySelector('.collapse-mark').textContent = expanded ? '+' : '−';
    document.getElementById(`dua-body-${index}`).hidden = expanded;
    return;
  }
  if (button.dataset.speakDua !== undefined) { speakArabic(NAMAZ[Number(button.dataset.speakDua)].arabic, button); return; }
  if (button.dataset.speakWord) {
    const [i,j] = button.dataset.speakWord.split(':').map(Number);
    speakArabic(NAMAZ[i].words[j][0], button); return;
  }
  if (button.dataset.copy !== undefined) { copyDua(Number(button.dataset.copy)); return; }
  if (button.dataset.done !== undefined) {
    const index = Number(button.dataset.done);
    done.has(index) ? done.delete(index) : done.add(index);
    store.set('namazDone', [...done]); renderNamaz(); if (done.size === NAMAZ.length) $('#completion').scrollIntoView({block:'center'}); return;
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
$('#jumpList').addEventListener('click', event => {
  const button = event.target.closest('[data-jump]');
  if (!button) return;
  const index = Number(button.dataset.jump);
  if (stepMode) { stepIndex = index; renderNamaz(); }
  else {
    openSections.add(index);
    const card = document.getElementById(`dua-${index}`);
    card.querySelector('[data-expand]').setAttribute('aria-expanded', 'true');
    card.querySelector('.collapse-mark').textContent = '−';
    document.getElementById(`dua-body-${index}`).hidden = false;
  }
  const card = document.getElementById(`dua-${index}`);
  card.scrollIntoView({behavior:'smooth',block:'start'});
  card.focus({preventScroll:true});
});
const backToTop = $('#backToTop');
$('#restartBtn').addEventListener('click', () => {
  done.clear(); store.set('namazDone', []);
  stepIndex = 0; openSections = new Set([0]);
  renderNamaz(); $('#namazList article')?.focus();
});
const syncTopbarHeight = () => document.documentElement.style.setProperty('--topbar-height', `${$('.topbar').getBoundingClientRect().height}px`);
syncTopbarHeight();
if ('ResizeObserver' in window) new ResizeObserver(syncTopbarHeight).observe($('.topbar'));
else window.addEventListener('resize', syncTopbarHeight);
window.addEventListener('scroll', () => { backToTop.hidden = scrollY < 600; }, {passive:true});
backToTop.addEventListener('click', () => { window.scrollTo({top:0,behavior:'smooth'}); $('#top').focus({preventScroll:true}); });
$('#stepBtn').addEventListener('click', () => { stepMode = !stepMode; if (stepMode) stepIndex = Math.max(0, NAMAZ.findIndex((_,i) => !done.has(i))); syncToggle($('#stepBtn'), 'step', stepMode); renderNamaz(); });
$('#hideBtn').addEventListener('click', () => { hideMeanings = !hideMeanings; document.body.classList.toggle('meaning-hidden', hideMeanings); syncToggle($('#hideBtn'), 'hide', hideMeanings); renderNamaz(); });
$('#startBtn').addEventListener('click', () => { stepMode = true; stepIndex = Math.max(0, NAMAZ.findIndex((_,i) => !done.has(i))); syncToggle($('#stepBtn'), 'step', true); renderNamaz(); $('#namazList article')?.scrollIntoView({behavior:'smooth',block:'start'}); $('#namazList article')?.focus({preventScroll:true}); });
$('#langUrdu').addEventListener('click', () => { lang = 'urdu'; store.set('lang', lang); applyLanguage(); });
$('#langRoman').addEventListener('click', () => { lang = 'roman'; store.set('lang', lang); applyLanguage(); });
$('#themeBtn').addEventListener('click', () => { document.body.classList.toggle('dark'); store.set('dark', document.body.classList.contains('dark')); syncTheme(); });
$('#fontBtn').addEventListener('click', () => { fontStep = (fontStep + 1) % FONT_SCALES.length; store.set('fontScale', FONT_SCALES[fontStep]); syncFont(); });
if (store.get('dark', false)) document.body.classList.add('dark');
syncFont();
applyLanguage();
detectArabicVoice();
if ('speechSynthesis' in window) {
  speechSynthesis.addEventListener('voiceschanged', detectArabicVoice);
  setTimeout(detectArabicVoice, 1200);
}
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
