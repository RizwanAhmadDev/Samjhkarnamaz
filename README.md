# Samajh Kar Namaz

Namaz ki duaaon ka lafz-ba-lafz tarjama (Urdu + English) aur Quran ke 100 sab se zyada aane wale alfaz seekhne ki volunteer (sadaqah jariyah) website.

## Features
- **Do zuban options** — upar se chunein: **English + اردو** (Urdu script, Nastaliq font) ya **English + Roman Urdu**. Choice yaad rehti hai (localStorage).
- **Namaz Lafz-ba-Lafz** — Takbeer se Salam tak 13 sections, har lafz ka maani, har dua ka source reference. Step-by-step mode, "maani chhupayein" self-test (lafz par tap = maani zahir), lafz par tap = numayan.
- **Quran ke 100 Alfaz** — frequency ke hisaab se ranked (counts: Quranic Arabic Corpus). Search (Roman/Urdu/English teeno mein), flashcard mode, "seekh liya" progress tracking, "seekhna jaari rakhein" button agle lafz tak le jata hai.
- **Quiz** — 10 sawal MCQ, progress bar aur score ke saath, maani chuni hui zuban mein.
- **Aaj ka Lafz** — roz badalne wala card (daily reel ka topic).
- Dark mode, Arabic font size A+/A−, Amiri + Noto Nastaliq Urdu fonts, accessibility (ARIA tabs, focus states, reduced-motion), mobile-first, koi build step nahi — seedha Vercel/GitHub Pages par deploy ho jata hai.

## Structure
```
index.html      — page structure
css/styles.css  — styling (light + dark)
js/data.js      — content: namaz duas + 100 alfaz (Roman Urdu + English maani)
js/urdu.js      — wohi maani Urdu script mein (WORDS_URDU + NAMAZ_URDU)
js/app.js       — logic (zuban switch, tabs, quiz, progress, theme)
```

## Sources & accuracy
- Alfaz ki frequency: Quranic Arabic Corpus (corpus.quran.com). Top 100 alfaz = Quran ka 55.4%.
- Namaz ki duayein: har dua ke saath hadith/Quran reference diya gaya hai.
- Public launch se pehle kisi alim se ek nazar check karwana baaki hai.

## Deploy (Vercel)
1. Is folder ko GitHub repo mein push karein.
2. Vercel par "Add New Project" → repo import karein → Deploy (koi settings change nahi chahiye).
