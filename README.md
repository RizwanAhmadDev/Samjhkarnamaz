# Samajh Kar Namaz

Namaz ke alfaaz samajhne aur Quran ke 100 aam alfaz seekhne ke liye ek volunteer learning website. Vanilla HTML, CSS aur JavaScript; koi build step ya framework nahi.

## Learning features

- **Do language modes:** English + اردو (Noto Nastaliq Urdu) aur English + Roman Urdu. Aapki choice browser mein yaad rehti hai.
- **Namaz, lafz ba lafz:** 13 sections, Arabic, transliteration, lafzi meanings, full translations aur har section ka source reference. Step mode, self-test aur section progress.
- **Saat din ka pehla learning path:** roz 3–4 target words. Missed lesson skip nahi hota; pehle 25 words complete karne ke baad normal ranked list jari rehti hai.
- **Dohraai schedule:** learned word pehle agle din, phir yaad rehne par barhte hue waqfon ke baad wapas aata hai. “Yaad tha” aur “Dobara seekhun” se schedule badalta hai.
- **100 Quran words:** rank, frequency, 4 levels, Arabic/Urdu/Roman Urdu/English search, flashcards, learned progress, due review list aur daily word sharing.
- **Quiz:** 10 MCQs; due review words ko pehle poochta hai aur ghalat jawab wale learned words ko dahrayi mein dikhata hai.
- **Comfort and access:** dark mode, Arabic font size, keyboard-operable tabs and controls, visible focus, live progress/status updates, reduced-motion support, responsive 360px layout.
- **Offline app shell:** manifest, installable icon and versioned same-origin service worker cache.

## Files

```
index.html       — semantic page structure, onboarding and tab panels
css/styles.css   — responsive layout, green/gold theme and dark mode
js/data.js       — original Arabic text, transliteration, meanings, references and word frequencies
js/urdu.js       — Urdu-script meanings paired by position with existing data
js/app.js        — language, tabs, learning path, revision, search, flashcards, quiz and storage
manifest.json    — installable web app metadata
sw.js            — offline app-shell caching
icon.svg         — app icon
```

## Run locally

From this folder run `npx serve .`, then open the localhost URL printed in the terminal. The service worker and install/offline behavior need localhost or HTTPS; opening `index.html` directly still runs the learning UI, but browser PWA features may not activate.

## Accuracy and sources

- Quran word frequencies are preserved from Quranic Arabic Corpus data in `js/data.js`.
- Existing duas, translations, transliterations and references in `js/data.js` are not edited by the learning UI.
- Urdu-script meanings in `js/urdu.js` are carried over verbatim from the v4 comparison branch and still need qualified scholar review before public religious use.
- Every prayer section retains its reference from the source data.
