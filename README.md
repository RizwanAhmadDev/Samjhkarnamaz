# Samajh Kar Namaz

Takbeer se Salam tak Namaz ke 13 hisson ka Arabic matn, talaffuz, lafz-ba-lafz maani, poora tarjama aur har dua ka reference. Ye volunteer static website vanilla HTML/CSS/JS par chalti hai; build step nahi.

## Features

- English + اردو aur English + Roman Urdu modes; zuban ki choice localStorage mein rehti hai.
- 13 saaf dua blocks: actions, poori Arabic, lafz-ba-lafz grid, phir poora tarjama.
- Har lafz aur poori dua ka speaker. Browser `speechSynthesis` ki Arabic voice (`ar-SA` preferred, slow rate) use hoti hai. Arabic voice na ho to message dikhta hai. Machine audio ko talaffuz ki sanad na samjhein.
- Dua copy, section progress, step mode, meaning self-test, Arabic font size aur dark mode.
- Keyboard buttons, visible focus, live messages, reduced motion aur 360px mobile layout.
- PWA app shell offline available hai.

## Structure

```
index.html      — Namaz reading page
css/styles.css  — responsive layout, green/gold palette, dark mode
js/data.js      — original Namaz aur Quran data, unchanged
js/urdu.js      — v4 se Urdu-script meanings, unchanged
js/app.js       — Namaz UI, language, speech, copy, progress, theme
manifest.json   — installable web app metadata
sw.js           — versioned offline app shell
```

Quran ke 100 alfaz, quiz, spaced revision aur seven-day plan `quran-preserve` branch ke commit `7a1f39a` par mehfooz hain. Is branch ki live UI sirf Namaz dikhati hai.

## Local run

`npx serve .` chala kar terminal ke localhost URL par kholein. Offline/PWA features ke liye localhost ya HTTPS zaroori hai.

## Deeni accuracy

`js/data.js` ke Arabic, Roman Urdu, English tarjame, frequencies aur references edit nahi kiye. `js/urdu.js` ke Urdu meanings v4 se verbatim hain. Public use se pehle qualified scholar review baqi hai.
