// Samajh Kar Namaz — plain JavaScript, no build step.
const $ = selector => document.querySelector(selector);
const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(`skn_${key}`);
      return value === null ? fallback : JSON.parse(value);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(`skn_${key}`, JSON.stringify(value)); } catch { /* Storage can be unavailable in private mode. */ }
  }
};

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const languageOptions = ['urdu', 'roman'];
let lang = languageOptions.includes(store.get('lang', 'urdu')) ? store.get('lang', 'urdu') : 'urdu';
let fontScale = store.get('fontScale', 1) === 1.25 ? 1.25 : 1;
const translate = {
  heroTitle: { urdu: 'نماز کو سمجھیں، لفظ بہ لفظ', roman: 'Namaz ko samjhein, lafz-ba-lafz' },
  tagline: { urdu: 'نماز کے معنی سمجھیں اور قرآن کے عام الفاظ آہستہ آہستہ سیکھیں۔ اپنی رفتار سے، روز تھوڑا سا۔', roman: 'Namaz ke maani samjhein aur Quran ke aam alfaz aahista aahista seekhein. Apni raftaar se, roz thora sa.' },
  startPath: { urdu: 'پہلا سبق شروع کریں', roman: 'Pehla sabaq shuru karein' },
  continueBtn: { urdu: 'سیکھنا جاری رکھیں', roman: 'Seekhna jaari rakhein' },
  heroNote: { urdu: 'پہلے چار الفاظ سے آغاز کریں؛ رفتار آپ خود طے کریں۔', roman: 'Pehle chaar alfaz se shuru karein; raftaar aap khud tay karein.' },
  tabNamaz: { urdu: 'نماز', roman: 'Namaz' }, tabAlfaz: { urdu: 'الفاظ', roman: 'Alfaz' }, tabQuiz: { urdu: 'کوئز', roman: 'Quiz' },
  dailyLabel: { urdu: 'آج کا لفظ', roman: 'Aaj ka lafz' }, studyWord: { urdu: 'اس لفظ کو سیکھیں', roman: 'Is lafz ko seekhein' }, shareBtn: { urdu: 'شیئر کریں', roman: 'Share karein' },
  planEyebrow: { urdu: 'آپ کا سیکھنے کا راستہ', roman: 'Aap ka learning plan' },
  planTitle: { urdu: 'سات دن میں پہلے 25 الفاظ', roman: 'Saat din mein pehle 25 alfaz' },
  planIntro: { urdu: 'روزانہ 3 یا 4 نئے الفاظ۔ مصروف دن ہو تو یہیں سے دوبارہ شروع کریں۔', roman: 'Rozana 3 ya 4 naye alfaz. Masroof din ho to yahin se dobara shuru karein.' },
  todayGoal: { urdu: 'آج کا ہدف', roman: 'Aaj ka hadaf' },
  openPlan: { urdu: 'آج کے الفاظ کھولیں', roman: 'Aaj ke alfaz kholein' },
  dayOf: (day, total) => lang === 'urdu' ? `دن ${day} / ${total}` : `Din ${day} / ${total}`,
  planRange: (start, end) => lang === 'urdu' ? `الفاظ ${start} تا ${end}` : `Alfaz ${start}–${end}`,
  planCount: (done, total) => lang === 'urdu' ? `${done} / ${total}` : `${done} / ${total}`,
  planCompleteToday: { urdu: 'آج کا ہدف پورا ہو گیا۔ کل اگلا سبق کھلے گا۔', roman: 'Aaj ka hadaf poora ho gaya. Kal agla sabaq khulega.' },
  planCompleteAll: { urdu: 'پہلے 25 الفاظ مکمل۔ باقی الفاظ اپنی رفتار سے جاری رکھیں۔', roman: 'Pehle 25 alfaz mukammal. Baqi alfaz apni raftaar se jaari rakhein.' },
  planProgress: (done, total) => lang === 'urdu' ? `آج کے ${total} میں سے ${done} الفاظ سیکھے` : `Aaj ke ${total} mein se ${done} alfaz seekhe`,
  how1T: { urdu: '۱۔ نماز سمجھیں', roman: '1. Namaz samjhein' }, how1: { urdu: 'ہر حصے کو مرحلہ وار پڑھیں۔', roman: 'Har hissa marhala-war parhein.' },
  how2T: { urdu: '۲۔ الفاظ سیکھیں', roman: '2. Alfaz seekhein' }, how2: { urdu: 'ایک مختصر روزانہ ہدف چنیں۔', roman: 'Roz ka chhota sa hadaf chunein.' },
  how3T: { urdu: '۳۔ یاد پختہ کریں', roman: '3. Yaad pakki karein' }, how3: { urdu: 'فلیش کارڈ، دہرائی اور کوئز آزمائیں۔', roman: 'Flashcard, dohraai aur quiz aazmayein.' },
  streakToday: { urdu: 'آج کی مشق مکمل', roman: 'Aaj ki practice mukammal' },
  streakDays: n => lang === 'urdu' ? `${n} دن مسلسل مشق` : `${n} din musalsal practice`,
  streakStart: { urdu: 'آج مشق شروع کریں', roman: 'Aaj practice shuru karein' },
  namazEyebrow: { urdu: 'مرحلہ وار سیکھیں', roman: 'Step-by-step learning' },
  namazH: { urdu: 'نماز کے الفاظ اور معنی', roman: 'Namaz ke alfaz aur maani' },
  namazSub: { urdu: 'عربی متن، تلفظ، لفظی معنی اور مکمل ترجمہ ساتھ دیکھیں۔ ہر دعا کا حوالہ دیا گیا ہے۔', roman: 'Arabic matn, talaffuz, lafzi maani aur poora tarjama saath dekhein. Har dua ka hawala diya gaya hai.' },
  namazGoal: { urdu: '۱۳ حصے', roman: '13 sections' },
  namazDone: n => lang === 'urdu' ? `${n} / 13 حصے مکمل` : `${n} / 13 hisse mukammal`,
  step: { urdu: 'مرحلہ وار موڈ', roman: 'Step-by-step mode' }, hide: { urdu: 'معنی چھپائیں', roman: 'Maani chhupayein' },
  modeOn: { urdu: 'چالو', roman: 'ON' }, modeOff: { urdu: 'بند', roman: 'OFF' },
  themeDark: { urdu: 'ڈارک موڈ', roman: 'Dark mode' }, themeLight: { urdu: 'لائٹ موڈ', roman: 'Light mode' },
  fullT: { urdu: 'مکمل ترجمہ', roman: 'Poora tarjama' }, source: { urdu: 'حوالہ', roman: 'Source' },
  prev: { urdu: '← پچھلا', roman: '← Pichla' }, next: { urdu: 'اگلا →', roman: 'Agla →' },
  stepOf: (a, b) => lang === 'urdu' ? `حصہ ${a} / ${b}` : `Hissa ${a} / ${b}`,
  markDone: { urdu: 'مکمل نشان لگائیں', roman: 'Mukammal mark karein' }, done: { urdu: '✓ مکمل', roman: '✓ Mukammal' },
  wordsEyebrow: { urdu: 'مرحلہ وار نصاب', roman: 'Aasaan learning path' },
  alfazH: { urdu: 'قرآن کے 100 عام الفاظ', roman: 'Quran ke 100 aam alfaz' },
  alfazSub: { urdu: 'الفاظ قرآن میں آنے کی ترتیب سے ہیں۔ تلاش، دہرائی یا سطح کے ذریعے اپنی مشق چنیں۔', roman: 'Alfaz Quran mein aane ki tartib se hain. Search, revision ya level ke zariye apni practice chunein.' },
  stat25: { urdu: 'ابتدائی سبق', roman: 'Pehla milestone' }, stat50: { urdu: 'درمیانی سبق', roman: 'Doosra milestone' }, stat100: { urdu: 'مکمل فہرست', roman: 'Poori list' },
  learnedOf: n => lang === 'urdu' ? `${n} / 100 سیکھے` : `${n} / 100 seekhe`,
  dueCount: n => lang === 'urdu' ? `${n} دہرائی کے لیے` : `${n} dohraai ke liye`,
  coverStart: { urdu: 'پہلے 25 الفاظ کا ہدف سات مختصر سبقوں میں مکمل کریں۔', roman: 'Pehle 25 alfaz ka hadaf saat chhote sabaqon mein poora karein.' },
  cover25: { urdu: 'پہلے 25 الفاظ مکمل۔ اب اگلی سطح کھولیں۔', roman: 'Pehle 25 alfaz mukammal. Ab agla level kholein.' },
  cover50: { urdu: '50 الفاظ مکمل۔ اپنی رفتار سے آگے بڑھیں۔', roman: '50 alfaz mukammal. Apni raftaar se aage barhein.' },
  cover100: { urdu: 'تمام 100 الفاظ مکمل۔ اب دہرائی جاری رکھیں۔', roman: 'Tamam 100 alfaz mukammal. Ab dohraai jaari rakhein.' },
  searchLabel: { urdu: 'عربی، اردو، رومن اردو یا انگریزی میں تلاش کریں', roman: 'Arabic, Urdu, Roman Urdu ya English mein dhoondein' },
  filterLabel: { urdu: 'الفاظ کی فہرست فلٹر کریں', roman: 'Alfaz ki list filter karein' }, levelLabel: { urdu: 'الفاظ کی سطح چنیں', roman: 'Alfaz ka level chunein' },
  filterAll: { urdu: 'تمام الفاظ', roman: 'Saare alfaz' }, filterToday: { urdu: 'آج کا سبق', roman: 'Aaj ka sabaq' },
  filterDue: { urdu: 'دہرائی باقی', roman: 'Dohraai baqi' }, filterRemaining: { urdu: 'ابھی نہیں سیکھے', roman: 'Abhi nahi seekhe' }, filterLearned: { urdu: 'سیکھے ہوئے', roman: 'Seekhe hue' },
  levelAll: { urdu: 'تمام سطحیں', roman: 'Saare levels' }, levelN: n => lang === 'urdu' ? `سطح ${n} · الفاظ ${(n - 1) * 25 + 1}–${n * 25}` : `Level ${n} · Alfaz ${(n - 1) * 25 + 1}–${n * 25}`,
  flip: { urdu: 'فلیش کارڈ موڈ', roman: 'Flashcard mode' }, flashHint: { urdu: 'پہلے معنی ذہن میں لائیں، پھر “معنی دیکھیں” دبائیں۔', roman: 'Pehle maani yaad karein, phir “Maani dekhein” dabayein.' },
  showMeaning: { urdu: 'معنی دیکھیں', roman: 'Maani dekhein' }, hideMeaning: { urdu: 'معنی چھپائیں', roman: 'Maani chhupayein' },
  markLearned: { urdu: 'سیکھ لیا', roman: 'Seekh liya' }, removeLearned: { urdu: 'سیکھنے سے ہٹائیں', roman: 'Seekha hua hataein' },
  rank: n => lang === 'urdu' ? `درجہ ${n}` : `Rank ${n}`, freq: n => lang === 'urdu' ? `قرآن میں ${n.toLocaleString('en-US')} مرتبہ` : `Quran mein ${n.toLocaleString('en-US')} martaba`,
  emptySearch: { urdu: 'اس تلاش سے کوئی لفظ نہیں ملا۔ دوسری املا یا زبان آزمائیں۔', roman: 'Is search se koi lafz nahi mila. Doosri spelling ya zuban azmayein.' },
  emptyToday: { urdu: 'آج کا ہدف مکمل ہے۔ اگلا سبق کل کھلے گا۔', roman: 'Aaj ka hadaf mukammal hai. Agla sabaq kal khulega.' },
  emptyDue: { urdu: 'ابھی دہرائی کے لیے کوئی لفظ نہیں۔ الفاظ سیکھیں تو دہرائی یہاں آئے گی۔', roman: 'Abhi dohraai ke liye koi lafz nahi. Alfaz seekhein to dohraai yahan aaye gi.' },
  emptyLearned: { urdu: 'ابھی کوئی لفظ سیکھا ہوا نشان زد نہیں۔', roman: 'Abhi koi lafz seekha hua mark nahi.' },
  emptyRemaining: { urdu: 'واہ، تمام الفاظ نشان زد ہیں۔ دہرائی کا فلٹر کھولیں۔', roman: 'Wah, saare alfaz mark hain. Dohraai filter kholein.' },
  results: (n, total) => lang === 'urdu' ? `${total} میں سے ${n} الفاظ دکھائے جا رہے ہیں` : `${n} of ${total} alfaz dikhaye ja rahe hain`,
  reviewRemember: { urdu: 'یاد تھا', roman: 'Yaad tha' }, reviewForgot: { urdu: 'دوبارہ سیکھوں', roman: 'Dobara seekhun' },
  reviewed: { urdu: 'اگلی دہرائی کے لیے محفوظ ہو گیا۔', roman: 'Agli dohraai ke liye save ho gaya.' }, retryTomorrow: { urdu: 'یہ لفظ کل پھر دہرائیں گے۔', roman: 'Ye lafz kal phir dohrayein ge.' },
  quizEyebrow: { urdu: 'یادداشت آزمائیں', roman: 'Recall practice' }, quizH: { urdu: 'الفاظ کا کوئز', roman: 'Alfaz ka quiz' },
  quizSub: { urdu: 'دس سوال۔ اگر کوئی لفظ مشکل لگے تو وہ دہرائی میں شامل ہو جائے گا۔', roman: 'Das sawal. Mushkil lafz dohraai mein shamil ho jaye ga.' },
  quizReady: { urdu: 'تیار ہیں؟', roman: 'Tayyar hain?' }, quizStart: { urdu: 'کوئز شروع کریں', roman: 'Quiz shuru karein' },
  question: (a, b, s) => lang === 'urdu' ? `سوال ${a} / ${b} · اسکور ${s}` : `Sawal ${a} / ${b} · Score ${s}`,
  meaningOf: { urdu: 'اس کا معنی چنیں', roman: 'Is ka maani chunein' }, correct: { urdu: 'درست جواب', roman: 'Sahi jawab' }, incorrect: { urdu: 'یہ جواب درست نہیں۔ صحیح جواب نمایاں ہے۔', roman: 'Ye jawab sahi nahi. Sahi jawab highlight hai.' },
  nextQ: { urdu: 'اگلا سوال', roman: 'Agla sawal' }, seeResult: { urdu: 'نتیجہ دیکھیں', roman: 'Natija dekhein' }, quizDone: { urdu: 'کوئز مکمل', roman: 'Quiz mukammal' },
  quizAgain: { urdu: 'دوبارہ کوئز دیں', roman: 'Dobara quiz dein' }, quizEncourage: score => lang === 'urdu' ? (score >= 8 ? 'بہت خوب۔ دہرائی جاری رکھیں۔' : score >= 5 ? 'اچھی مشق۔ مشکل الفاظ کی دہرائی دیکھیں۔' : 'کوئی بات نہیں۔ الفاظ کے حصے میں دوبارہ مشق کریں۔') : (score >= 8 ? 'Bohat khoob. Dohraai jaari rakhein.' : score >= 5 ? 'Achhi practice. Mushkil alfaz ki dohraai dekhein.' : 'Koi baat nahi. Alfaz mein dobara practice karein.'),
  shareCopied: { urdu: 'آج کے لفظ کی عبارت کاپی ہو گئی۔', roman: 'Aaj ke lafz ka text copy ho gaya.' }, shareFailed: { urdu: 'شیئر کرنے میں مسئلہ ہوا۔ دوبارہ کوشش کریں۔', roman: 'Share nahi ho saka. Dobara koshish karein.' },
  sourceNote: { urdu: 'الفاظ کی تعداد Quranic Arabic Corpus سے ہے۔ دعاؤں کے حوالہ جات ہر حصے کے ساتھ درج ہیں۔', roman: 'Alfaz ki tadaad Quranic Arabic Corpus se hai. Duaon ke hawalay har section ke saath diye gaye hain.' },
  volunteerNote: { urdu: 'یہ ایک رضاکارانہ تعلیمی منصوبہ ہے۔ دینی متن کی نظرثانی اہلِ علم سے ہونی چاہیے۔', roman: 'Ye aik volunteer taleemi project hai. Deeni matn ki review ahl-e-ilm se honi chahiye.' }
};
const t = key => typeof translate[key] === 'function' ? translate[key] : translate[key][lang];
const meaningHTML = value => lang === 'urdu'
  ? `<span class="urdu" lang="ur" dir="rtl">${esc(value)}</span>`
  : `<span lang="ur-Latn">${esc(value)}</span>`;
const englishHTML = value => `<span lang="en">${esc(value)}</span>`;
const todayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const addDays = (key, days) => { const d = new Date(`${key}T12:00:00`); d.setDate(d.getDate() + days); return todayKey(d); };

let learned = new Set((Array.isArray(store.get('learned', [])) ? store.get('learned', []) : []).filter(rank => Number.isInteger(rank) && rank >= 1 && rank <= 100));
let namazDone = new Set((Array.isArray(store.get('namazDone', [])) ? store.get('namazDone', []) : []).filter(i => Number.isInteger(i) && i >= 0 && i < NAMAZ.length));
let reviews = store.get('reviews', {});
if (!reviews || typeof reviews !== 'object' || Array.isArray(reviews)) reviews = {};
let planDay = Math.max(1, Math.min(7, Number(store.get('planDay', 1)) || 1));
let stepMode = false;
let stepIndex = 0;
let flashcardMode = false;
let currentTab = 'namaz';
let quiz = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let quizSelectedRank = null;

function arabicSearchKey(value) {
  return String(value).normalize('NFD').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').normalize('NFC').toLocaleLowerCase();
}
function allWordValues(word) { return [word[1], word[2], word[3], word[4], WORDS_URDU[word[0] - 1]].filter(Boolean).map(arabicSearchKey); }
function wordMeaning(word) { return lang === 'urdu' ? WORDS_URDU[word[0] - 1] : word[3]; }
function syncTheme() {
  const dark = document.body.classList.contains('dark');
  $('#themeBtn').textContent = dark ? t('themeLight') : t('themeDark');
  $('#themeBtn').setAttribute('aria-pressed', String(dark));
  $('#themeBtn').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
function applyFont() {
  document.documentElement.style.setProperty('--arabic-scale', String(fontScale));
  $('#fontBtn').textContent = fontScale > 1 ? 'A−' : 'A+';
  $('#fontBtn').setAttribute('aria-label', fontScale > 1 ? 'Decrease Arabic text size' : 'Increase Arabic text size');
}
if (store.get('dark', false)) document.body.classList.add('dark');
$('#themeBtn').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  store.set('dark', document.body.classList.contains('dark'));
  syncTheme();
});
$('#fontBtn').addEventListener('click', () => { fontScale = fontScale > 1 ? 1 : 1.25; store.set('fontScale', fontScale); applyFont(); });

function setTab(name, focusPanel = false) {
  currentTab = name;
  document.querySelectorAll('[data-tab]').forEach(button => {
    const active = button.dataset.tab === name;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  document.querySelectorAll('.tab-page').forEach(panel => {
    const active = panel.id === `tab-${name}`;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });
  if (focusPanel) $(`#tab-${name}`).focus({ preventScroll: true });
}
document.querySelectorAll('[data-tab]').forEach(button => {
  button.addEventListener('click', () => setTab(button.dataset.tab));
  button.addEventListener('keydown', event => {
    const tabs = [...document.querySelectorAll('[data-tab]')];
    let index = tabs.indexOf(button);
    if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') index = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = tabs.length - 1;
    else return;
    event.preventDefault(); tabs[index].focus(); setTab(tabs[index].dataset.tab);
  });
});

const DAILY_RANGES = [[1, 4], [5, 8], [9, 12], [13, 16], [17, 19], [20, 22], [23, 25]];
function planRange() { return DAILY_RANGES[planDay - 1] || null; }
function dueRanks() {
  const today = todayKey();
  return new Set([...learned].filter(rank => reviews[rank]?.due && reviews[rank].due <= today));
}
function planRanks() {
  const range = planRange();
  return range ? WORDS.filter(word => word[0] >= range[0] && word[0] <= range[1]).map(word => word[0]) : [];
}
function planDoneCount() { return planRanks().filter(rank => learned.has(rank)).length; }
function updatePlanDay() {
  const range = planRange();
  let lastComplete = store.get('planCompletedOn', null);
  if (range && planDoneCount() === range[1] - range[0] + 1 && !lastComplete) {
    lastComplete = todayKey(); store.set('planCompletedOn', lastComplete);
  }
  if (range && planDoneCount() === range[1] - range[0] + 1 && lastComplete < todayKey() && planDay < DAILY_RANGES.length) {
    planDay += 1; store.set('planDay', planDay);
  }
}
function markStudyActivity() {
  const today = todayKey();
  const last = store.get('studyLastDate', null);
  let streak = Number(store.get('streak', 0)) || 0;
  if (last !== today) {
    streak = last === addDays(today, -1) ? streak + 1 : 1;
    store.set('studyLastDate', today); store.set('streak', streak);
  }
  updateStreak();
}
function updateStreak() {
  const last = store.get('studyLastDate', null);
  const count = Number(store.get('streak', 0)) || 0;
  $('#streakChip').textContent = last === todayKey() ? t('streakToday') : last === addDays(todayKey(), -1) && count ? t('streakDays')(count) : t('streakStart');
}
function updatePath() {
  const range = planRange();
  const completedAll = !range;
  const count = planDoneCount();
  const total = range ? range[1] - range[0] + 1 : 0;
  $('#planDay').textContent = completedAll ? (lang === 'urdu' ? 'مکمل' : 'Mukammal') : translate.dayOf(planDay, DAILY_RANGES.length);
  $('#planRange').textContent = range ? translate.planRange(...range) : t('planCompleteAll');
  $('#planCount').textContent = completedAll ? '25 / 25' : translate.planCount(count, total);
  $('#planProgress').setAttribute('aria-valuemax', String(total || 25));
  $('#planProgress').setAttribute('aria-valuenow', String(completedAll ? 25 : count));
  $('#planBar').style.width = `${(completedAll ? 100 : total ? count / total * 100 : 100)}%`;
  $('#planMessage').textContent = completedAll ? t('planCompleteAll') : count === total ? t('planCompleteToday') : t('planProgress')(count, total);
  $('#planButton').disabled = completedAll || count === total;
  $('#planButton').setAttribute('aria-label', t('openPlan'));
  updateStreak();
}

function dailyWord() {
  const now = new Date(); const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now - start) / 86400000);
  return WORDS[day % WORDS.length];
}
function renderDaily() {
  const word = dailyWord();
  $('#dailyArabic').textContent = word[1];
  $('#dailyMeaning').innerHTML = `${meaningHTML(wordMeaning(word))} <span aria-hidden="true"> · </span>${englishHTML(word[4])}`;
  $('#dailyFreq').textContent = `${t('freq')(word[5])} · ${t('rank')(word[0])}`;
}
function toast(message) {
  const element = $('#toast'); element.innerHTML = meaningHTML(message); element.classList.add('is-visible');
  clearTimeout(element._timer); element._timer = setTimeout(() => element.classList.remove('is-visible'), 2400);
}
function openWordStudy(ranks = planRanks(), focusRank, filter = 'today') {
  $('#search').value = ''; $('#level').value = 'all'; $('#filter').value = filter;
  if (!ranks.length) { $('#filter').value = focusRank ? filter === 'today' ? 'all' : filter : 'remaining'; }
  renderWords(); setTab('alfaz');
  const rank = focusRank || ranks.find(item => !learned.has(item));
  if (rank) requestAnimationFrame(() => {
    const card = document.querySelector(`.word-card[data-rank="${rank}"]`);
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card?.querySelector('[data-reveal]')?.focus({ preventScroll: true });
  });
}
$('#startPathBtn').addEventListener('click', () => openWordStudy());
$('#continueBtn').addEventListener('click', () => {
  const today = planRanks().find(rank => !learned.has(rank));
  const next = today || WORDS.find(word => !learned.has(word[0]))?.[0];
  if (next) openWordStudy(today ? planRanks() : [], next); else openWordStudy([...dueRanks()], [...dueRanks()][0], 'due');
});
$('#planButton').addEventListener('click', () => openWordStudy());
$('#dailyStudyBtn').addEventListener('click', () => openWordStudy([], dailyWord()[0]));
async function shareDailyWord() {
  const word = dailyWord();
  const message = `Samajh Kar Namaz — Aaj ka lafz: ${word[1]} | ${word[2]} | ${WORDS_URDU[word[0] - 1]} | ${word[4]} | Quran mein ${word[5].toLocaleString('en-US')} martaba.`;
  try {
    if (navigator.share) await navigator.share({ title: 'Samajh Kar Namaz — Aaj ka lafz', text: message });
    else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(message); toast(t('shareCopied')); }
    else {
      const field = document.createElement('textarea'); field.value = message; field.setAttribute('readonly', '');
      field.style.position = 'fixed'; field.style.opacity = '0'; document.body.append(field); field.select();
      const copied = document.execCommand('copy'); field.remove(); toast(copied ? t('shareCopied') : t('shareFailed'));
    }
  } catch (error) { if (error?.name !== 'AbortError') toast(t('shareFailed')); }
}
$('#shareBtn').addEventListener('click', shareDailyWord);

function renderNamaz() {
  const show = item => {
    const index = NAMAZ.indexOf(item); const urdu = NAMAZ_URDU[index];
    const title = lang === 'urdu' ? meaningHTML(urdu.title) : `<span lang="ur-Latn">${esc(item.title)}</span>`;
    const fullUrdu = lang === 'urdu' ? meaningHTML(urdu.full) : `<span lang="ur-Latn">${esc(item.fullU)}</span>`;
    return `<article class="dua-card ${namazDone.has(index) ? 'is-complete' : ''}">
      <div class="dua-heading"><h3>${title}</h3><button class="done-button" type="button" data-done="${index}" aria-pressed="${namazDone.has(index)}">${namazDone.has(index) ? t('done') : t('markDone')}</button></div>
      <p class="reference">${t('source')}: ${esc(item.ref)}</p>
      <p class="dua-arabic arabic-font" lang="ar" dir="rtl">${esc(item.arabic)}</p>
      <p class="transliteration" lang="ar-Latn">${esc(item.translit)}</p>
      <div class="dua-words">${item.words.map((word, wordIndex) => {
        const label = `${word[0]} · ${word[1]}`;
        const hide = document.body.classList.contains('meaning-hidden');
        return `<button class="dua-word" type="button" data-dua-word aria-pressed="false" ${hide ? 'aria-expanded="false"' : ''} aria-label="${esc(label)}">
          <span class="word-arabic arabic-font" lang="ar" dir="rtl">${esc(word[0])}</span><span class="word-roman" lang="ar-Latn">${esc(word[1])}</span>
          <span class="word-meaning" ${document.body.classList.contains('meaning-hidden') ? 'aria-hidden="true"' : ''}>${lang === 'urdu' ? meaningHTML(urdu.words[wordIndex] ?? word[2]) : `<span lang="ur-Latn">${esc(word[2])}</span>`}<span class="word-english" lang="en">${esc(word[3])}</span></span>
        </button>`;
      }).join('')}</div>
      <div class="full-meaning"><button class="full-reveal" type="button" data-full-reveal aria-expanded="${!document.body.classList.contains('meaning-hidden')}">${document.body.classList.contains('meaning-hidden') ? t('showMeaning') : t('hideMeaning')}</button><div class="full-content" ${document.body.classList.contains('meaning-hidden') ? 'hidden' : ''}><p><b>${t('fullT')}:</b> ${fullUrdu}</p><p><b lang="en">Full translation:</b> ${englishHTML(item.fullE)}</p></div></div>
    </article>`;
  };
  if (stepMode) {
    stepIndex = Math.max(0, Math.min(NAMAZ.length - 1, stepIndex));
    $('#namazList').innerHTML = `<div class="step-progress"><div class="progress-track" role="progressbar" aria-valuemin="1" aria-valuemax="${NAMAZ.length}" aria-valuenow="${stepIndex + 1}" aria-label="Prayer lesson progress"><span style="width:${(stepIndex + 1) / NAMAZ.length * 100}%"></span></div><p>${translate.stepOf(stepIndex + 1, NAMAZ.length)}</p></div>${show(NAMAZ[stepIndex])}<div class="step-nav"><button class="button button-secondary" id="prevStep" type="button" ${stepIndex === 0 ? 'disabled' : ''}>${t('prev')}</button><button class="button button-secondary" id="nextStep" type="button" ${stepIndex === NAMAZ.length - 1 ? 'disabled' : ''}>${t('next')}</button></div>`;
    $('#prevStep').addEventListener('click', () => { stepIndex -= 1; renderNamaz(); });
    $('#nextStep').addEventListener('click', () => { stepIndex += 1; renderNamaz(); });
  } else $('#namazList').innerHTML = NAMAZ.map(show).join('');
  $('#namazProgress').textContent = t('namazDone')(namazDone.size);
  $('#namazProgressBar').setAttribute('aria-valuenow', String(namazDone.size));
  $('#namazBar').style.width = `${namazDone.size / NAMAZ.length * 100}%`;
  document.querySelectorAll('[data-done]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.done);
    if (namazDone.has(index)) namazDone.delete(index); else { namazDone.add(index); markStudyActivity(); }
    store.set('namazDone', [...namazDone]); renderNamaz(); updatePath();
  }));
  document.querySelectorAll('[data-dua-word]').forEach(button => button.addEventListener('click', () => {
    const active = button.classList.toggle('is-active');
    button.setAttribute('aria-pressed', String(active));
    if (document.body.classList.contains('meaning-hidden')) {
      button.classList.toggle('is-revealed', active); button.setAttribute('aria-expanded', String(active));
      button.querySelector('.word-meaning').setAttribute('aria-hidden', String(!active));
    }
  }));
  document.querySelectorAll('[data-full-reveal]').forEach(button => button.addEventListener('click', () => {
    const content = button.nextElementSibling; const expanded = button.getAttribute('aria-expanded') === 'true';
    content.hidden = expanded; button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? t('showMeaning') : t('hideMeaning');
  }));
}
function syncToggle(button, key, active) {
  button.innerHTML = `${t(key)}: <span>${active ? t('modeOn') : t('modeOff')}</span>`;
  button.setAttribute('aria-pressed', String(active)); button.classList.toggle('is-on', active);
}
$('#stepBtn').addEventListener('click', () => { stepMode = !stepMode; stepIndex = 0; syncToggle($('#stepBtn'), 'step', stepMode); renderNamaz(); });
$('#hideBtn').addEventListener('click', () => {
  document.body.classList.toggle('meaning-hidden');
  syncToggle($('#hideBtn'), 'hide', document.body.classList.contains('meaning-hidden')); renderNamaz();
});

function reviewFor(rank) { return reviews[rank] && typeof reviews[rank] === 'object' ? reviews[rank] : null; }
function seedExistingReviews() {
  let changed = false;
  for (const rank of learned) {
    if (!reviewFor(rank)) { reviews[rank] = { stage: 0, due: addDays(todayKey(), 1) }; changed = true; }
  }
  if (changed) store.set('reviews', reviews);
}
function scheduleReview(rank, stage = 0, due = addDays(todayKey(), 1)) {
  reviews[rank] = { stage, due }; store.set('reviews', reviews);
}
function markLearned(rank) {
  if (learned.has(rank)) {
    learned.delete(rank); delete reviews[rank];
  } else {
    learned.add(rank); scheduleReview(rank, 0); markStudyActivity();
  }
  store.set('learned', [...learned]); store.set('reviews', reviews);
  const range = planRange();
  if (range && planDoneCount() === range[1] - range[0] + 1) store.set('planCompletedOn', todayKey());
  updateProgress(); updatePath(); renderWords();
}
function reviewWord(rank, remembered) {
  const current = reviewFor(rank) || { stage: 0 };
  if (remembered) {
    const intervals = [1, 3, 7, 30]; const stage = Math.min((current.stage || 0) + 1, intervals.length - 1);
    scheduleReview(rank, stage, addDays(todayKey(), intervals[stage])); toast(t('reviewed'));
  } else { scheduleReview(rank, 0, addDays(todayKey(), 1)); toast(t('retryTomorrow')); }
  markStudyActivity(); updateProgress(); updatePath(); renderWords();
}
function selectedWords() {
  const query = arabicSearchKey($('#search').value.trim());
  const filter = $('#filter').value; const level = $('#level').value; const due = dueRanks(); const today = new Set(planRanks());
  return WORDS.filter(word => {
    if (level !== 'all' && Math.ceil(word[0] / 25) !== Number(level)) return false;
    if (filter === 'learned' && !learned.has(word[0])) return false;
    if (filter === 'remaining' && learned.has(word[0])) return false;
    if (filter === 'today' && (!today.has(word[0]) || learned.has(word[0]))) return false;
    if (filter === 'due' && !due.has(word[0])) return false;
    return !query || allWordValues(word).some(value => value.includes(query));
  });
}
function emptyMessage() {
  const filter = $('#filter').value;
  if (filter === 'today') return t('emptyToday');
  if (filter === 'due') return t('emptyDue');
  if (filter === 'learned') return t('emptyLearned');
  if (filter === 'remaining') return t('emptyRemaining');
  return t('emptySearch');
}
function renderWordCard(word) {
  const rank = word[0]; const isLearned = learned.has(rank); const review = reviewFor(rank); const due = dueRanks().has(rank);
  const meaningHidden = flashcardMode;
  let actions = `<button type="button" data-reveal="${rank}" aria-expanded="${!meaningHidden}" aria-controls="meaning-${rank}">${meaningHidden ? t('showMeaning') : t('hideMeaning')}</button>`;
  actions += `<button type="button" data-learn="${rank}" aria-pressed="${isLearned}">${isLearned ? t('removeLearned') : t('markLearned')}</button>`;
  if (due) actions += `<button type="button" data-review="remember" data-rank="${rank}">${t('reviewRemember')}</button><button type="button" data-review="forgot" data-rank="${rank}">${t('reviewForgot')}</button>`;
  return `<article class="word-card ${isLearned ? 'is-learned' : ''}" data-rank="${rank}">
    <div class="word-card-top"><span class="word-rank">${t('rank')(rank)}</span><span class="word-level">${t('levelN')(Math.ceil(rank / 25))}</span></div>
    <p class="word-arabic arabic-font" lang="ar" dir="rtl">${esc(word[1])}</p><p class="word-translit" lang="ar-Latn">${esc(word[2])}</p>
    <div class="word-meaning" id="meaning-${rank}" ${meaningHidden ? 'hidden' : ''}>${meaningHTML(wordMeaning(word))}<span class="word-english" lang="en">${esc(word[4])}</span></div>
    <p class="word-frequency">${t('freq')(word[5])}</p><div class="card-actions">${actions}</div>
  </article>`;
}
function renderWords() {
  const words = selectedWords(); const grid = $('#wordGrid');
  grid.innerHTML = words.length ? words.map(renderWordCard).join('') : `<p class="empty-state">${t('emptySearch')}</p>`;
  if (!words.length) grid.innerHTML = `<p class="empty-state">${emptyMessage()}</p>`;
  $('#resultsSummary').textContent = translate.results(words.length, WORDS.length);
  grid.querySelectorAll('[data-reveal]').forEach(button => button.addEventListener('click', () => {
    const meaning = $(`#meaning-${button.dataset.reveal}`); const expanded = button.getAttribute('aria-expanded') === 'true';
    meaning.hidden = expanded; button.setAttribute('aria-expanded', String(!expanded)); button.textContent = expanded ? t('showMeaning') : t('hideMeaning');
    if (!expanded) markStudyActivity();
  }));
  grid.querySelectorAll('[data-learn]').forEach(button => button.addEventListener('click', () => markLearned(Number(button.dataset.learn))));
  grid.querySelectorAll('[data-review]').forEach(button => button.addEventListener('click', () => reviewWord(Number(button.dataset.rank), button.dataset.review === 'remember')));
}
function updateProgress() {
  const count = learned.size; const dueCount = dueRanks().size;
  $('#learnedCount').textContent = t('learnedOf')(count); $('#reviewCount').textContent = t('dueCount')(dueCount);
  $('#learnedWrap').setAttribute('aria-valuenow', String(count)); $('#learnedBar').style.width = `${count}%`;
  $('#coverText').textContent = count >= 100 ? t('cover100') : count >= 50 ? t('cover50') : count >= 25 ? t('cover25') : t('coverStart');
  $('#continueBtn').hidden = !((count > 0 && count < WORDS.length) || dueCount > 0);
  $('#startPathBtn').hidden = count > 0 || dueCount > 0;
}
$('#search').addEventListener('input', renderWords);
$('#filter').addEventListener('change', renderWords);
$('#level').addEventListener('change', renderWords);
$('#flipBtn').addEventListener('click', () => {
  flashcardMode = !flashcardMode; syncToggle($('#flipBtn'), 'flip', flashcardMode);
  $('#flipHint').hidden = !flashcardMode; renderWords();
});

function renderQuizHome() {
  $('#quizBox').innerHTML = `<div class="quiz-card"><p class="quiz-ready">${meaningHTML(t('quizReady'))}</p><button class="button button-secondary" id="startQuizBtn" type="button">${t('quizStart')}</button></div>`;
  $('#startQuizBtn').addEventListener('click', startQuiz);
}
function shuffle(values) { return values.map(item => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]); }
function startQuiz() {
  const due = [...dueRanks()].map(rank => WORDS[rank - 1]);
  quiz = shuffle(due).concat(shuffle(WORDS.filter(word => !dueRanks().has(word[0])))).slice(0, 10);
  quizIndex = 0; quizScore = 0; quizSelectedRank = null; showQuestion();
}
function renderQuizResult() {
  $('#quizBox').innerHTML = `<div class="quiz-card"><h3>${meaningHTML(t('quizDone'))}</h3><p class="quiz-score">${quizScore} / ${quiz.length}</p><p>${meaningHTML(translate.quizEncourage(quizScore))}</p><button class="button button-secondary" id="againBtn" type="button">${t('quizAgain')}</button></div>`;
  $('#againBtn').addEventListener('click', startQuiz);
}
function showQuestion(preserveAnswer = false) {
  const restoreAnswer = preserveAnswer && quizAnswered;
  const selectedRank = quizSelectedRank;
  quizAnswered = false;
  if (quizIndex >= quiz.length) {
    renderQuizResult(); return;
  }
  const word = quiz[quizIndex]; const options = shuffle([word, ...shuffle(WORDS.filter(item => item[0] !== word[0])).slice(0, 3)]);
  $('#quizBox').innerHTML = `<div class="quiz-card">
    <p class="quiz-status" aria-live="polite">${translate.question(quizIndex + 1, quiz.length, quizScore)}</p>
    <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${quiz.length}" aria-valuenow="${quizIndex}" aria-label="Quiz progress"><span style="width:${quizIndex / quiz.length * 100}%"></span></div>
    <p class="quiz-word arabic-font" lang="ar" dir="rtl">${esc(word[1])}</p>
    <p class="quiz-question">${esc(word[2])} · ${meaningHTML(t('meaningOf'))}</p>
    <div class="quiz-options">${options.map(option => `<button type="button" data-rank="${option[0]}">${meaningHTML(wordMeaning(option))}<small lang="en">${esc(option[4])}</small></button>`).join('')}</div>
    <p id="quizFeedback" class="quiz-feedback" aria-live="polite"></p><div id="quizNext"></div>
  </div>`;
  $('#quizBox').querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    answerQuestion(button, word, false);
  }));
  if (restoreAnswer) {
    const selected = $('#quizBox').querySelector(`[data-rank="${selectedRank}"]`);
    if (selected) answerQuestion(selected, word, true);
  }
}
function answerQuestion(button, word, restoring) {
  if (quizAnswered) return;
  quizAnswered = true; quizSelectedRank = Number(button.dataset.rank);
  if (!restoring) markStudyActivity();
  const correct = quizSelectedRank === word[0];
  if (correct && !restoring) quizScore += 1;
  if (!correct && learned.has(word[0]) && !restoring) scheduleReview(word[0], 0, todayKey());
  $('#quizFeedback').textContent = correct ? t('correct') : t('incorrect');
  $('#quizBox').querySelectorAll('.quiz-options button').forEach(option => {
    option.disabled = true; option.setAttribute('aria-pressed', String(Number(option.dataset.rank) === quizSelectedRank));
    if (Number(option.dataset.rank) === word[0]) option.classList.add('is-correct');
    if (Number(option.dataset.rank) === quizSelectedRank && !correct) option.classList.add('is-wrong');
  });
  updateProgress();
  const nextLabel = quizIndex === quiz.length - 1 ? t('seeResult') : t('nextQ');
  $('#quizNext').innerHTML = `<button class="button button-secondary" id="nextQuestion" type="button">${nextLabel}</button>`;
  $('#nextQuestion').addEventListener('click', () => { quizIndex += 1; quizSelectedRank = null; showQuestion(); });
  $('#nextQuestion').focus();
}

function applyLanguage() {
  document.documentElement.lang = lang === 'urdu' ? 'ur' : 'ur-Latn';
  $('#langUrdu').setAttribute('aria-pressed', String(lang === 'urdu'));
  $('#langRoman').setAttribute('aria-pressed', String(lang === 'roman'));
  syncTheme();
  document.querySelectorAll('[data-i18n]').forEach(element => { element.innerHTML = meaningHTML(t(element.dataset.i18n)); });
  syncToggle($('#stepBtn'), 'step', stepMode);
  syncToggle($('#hideBtn'), 'hide', document.body.classList.contains('meaning-hidden'));
  syncToggle($('#flipBtn'), 'flip', flashcardMode);
  $('#flipHint').innerHTML = meaningHTML(t('flashHint'));
  $('#search').placeholder = lang === 'urdu' ? 'رب · رحمت · Lord' : 'rabb · rehmat · Lord';
  $('#search').setAttribute('aria-label', t('searchLabel'));
  $('#filter').setAttribute('aria-label', t('filterLabel'));
  $('#level').setAttribute('aria-label', t('levelLabel'));
  $('#filter').querySelector('[value="all"]').textContent = t('filterAll');
  $('#filter').querySelector('[value="today"]').textContent = t('filterToday');
  $('#filter').querySelector('[value="due"]').textContent = t('filterDue');
  $('#filter').querySelector('[value="remaining"]').textContent = t('filterRemaining');
  $('#filter').querySelector('[value="learned"]').textContent = t('filterLearned');
  $('#level').querySelector('[value="all"]').textContent = t('levelAll');
  [...$('#level').options].filter(option => option.value !== 'all').forEach(option => { option.textContent = t('levelN')(Number(option.value)); });
  renderDaily(); renderNamaz(); renderWords(); updateProgress(); updatePath();
  if ($('#quizBox').querySelector('#startQuizBtn') || $('#quizBox').querySelector('#againBtn')) renderQuizHome();
  else if (quiz.length && quizIndex >= quiz.length) renderQuizResult();
  else if (quiz.length && quizIndex < quiz.length) showQuestion(true);
}
$('#langUrdu').addEventListener('click', () => { lang = 'urdu'; store.set('lang', lang); applyLanguage(); });
$('#langRoman').addEventListener('click', () => { lang = 'roman'; store.set('lang', lang); applyLanguage(); });

function init() {
  syncTheme(); applyFont();
  seedExistingReviews();
  updatePlanDay();
  $('#continueBtn').hidden = learned.size === 0 && dueRanks().size === 0;
  renderQuizHome(); applyLanguage();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
init();
