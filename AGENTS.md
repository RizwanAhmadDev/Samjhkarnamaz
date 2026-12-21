# AGENTS.md — Samajh Kar Namaz (coding agent ke liye hidayat)

## Project kya hai
Ek volunteer (sadaqah jariyah) static website jo Urdu bolne walon ko:
1. Namaz ki duaaon ka lafz-ba-lafz tarjama sikhati hai (Takbeer se Salam tak, 13 sections).
2. Quran ke 100 sab se zyada aane wale alfaz sikhati hai (frequency ke hisaab se ranked).

Repo: https://github.com/RizwanAhmadDev/Samjhkarnamaz (branch: main)
Owner: Rizwan Ahmad. UI ki zuban Roman Urdu + English hai — hamesha yahi rakho.

## Local par chalana
Koi build step nahi hai. Do tareeqay:
- Seedha `index.html` browser mein khol lo, YA
- Behtar: project folder mein `npx serve .` ya VS Code Live Server chala kar localhost par kholo.
Vanilla HTML/CSS/JS hai — koi framework, bundler ya npm dependency add na karo jab tak owner na kahe.

## File structure
```
index.html      — page structure (3 tabs: Namaz / Alfaz / Quiz), daily word card
css/styles.css  — saari styling, light + dark mode (CSS variables)
js/data.js      — SAARA content: NAMAZ array + WORDS array
js/app.js       — logic: tabs, step mode, hide-meanings, search/filter,
                  flashcard, learned-progress (localStorage), quiz, theme
README.md       — project overview + deploy steps
AGENTS.md       — ye file
```

## Data ka format (js/data.js)
NAMAZ ka har item:
```js
{title, ref, arabic, translit,
 words: [[arabic, roman, urduMeaning, englishMeaning], ...],
 fullU, fullE}
```
WORDS ka har item:
```js
[rank, arabic, transliteration, urduMeaning, englishMeaning, frequency]
```
- Alfaz ki frequency Quranic Arabic Corpus (corpus.quran.com) se hai. Counts khud se na badlo.
- Naya content add karna ho to isi format mein `js/data.js` mein add karo, HTML mein hardcode na karo.

## Accuracy rule — sab se zaroori
Ye deeni content hai. Kabhi bhi:
- Tarjama, hadith ya dua khud se invent na karo.
- Bina source reference ke koi dua/hadith add na karo. Har dua ke saath `ref` lazmi hai (maslan "Sahih al-Bukhari 831").
- Maujooda tarjamon ko "behtar" banane ke liye khud se edit na karo. Agar koi ghalti lage to owner ko batao, khud change na karo.
Public launch se pehle scholar review baaki hai — is liye content changes mein khaas ehtiyaat rakho.

## Code conventions
- Vanilla JS, koi library nahi. `const $ = s => document.querySelector(s)` wala style rakho.
- localStorage keys `skn_` prefix se hain (`skn_learned`, `skn_dark`) — inhein rename na karo, warna users ka progress kho jayega.
- Rang CSS variables se lo (`--green`, `--bg`, `--card` waghera) taake dark mode na toote. Hardcoded white/black na lagao.
- Arabic text hamesha `direction: rtl` aur bare font mein rakho.
- Mobile-first: 360px width par sab theek dikhna chahiye.

## Kaam karne ka tareeqa
1. Kaam shuru karne se pehle `git pull origin main` karo.
2. Change chhota aur focused rakho. Ek waqt mein ek feature.
3. Change ke baad khud test karo: teeno tabs khulte hain? Quiz chalta hai? Search/flashcard/progress kaam kar raha hai? Dark mode theek hai? Mobile width par layout nahi tootta?
4. Commit message saaf likho (kya change kiya aur kyun). Phir `git push origin main`.
5. Agar change content (tarjama/alfaz) se mutalliq hai to commit message mein source bhi likho.

## Deploy
Vercel se repo connected hoga — `main` par push = website auto-update. Deploy settings change na karo (koi build command nahi chahiye).

## Aagay ke planned features (owner ki marzi se, ek ek karke)
- Roz ke lafz ki reel ke liye shareable image/card export
- Masnoon duaaon ka section (Hisnul Muslim, reference ke saath)
- Audio talaffuz har lafz ke saath
- PWA (offline + home screen install)


# Token Rules
- Never dump entire files; use targeted search (`rg`) and read only relevant line ranges.
- Cap terminal output: pipe noisy commands through `| tail -c 4000`.
- Keep replies concise; output code diffs without long explanations.