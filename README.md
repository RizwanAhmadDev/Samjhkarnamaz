# Samajh Kar Namaz

Namaz ki duaaon ka lafz-ba-lafz tarjama (Urdu + English) aur Quran ke 100 sab se zyada aane wale alfaz seekhne ki volunteer (sadaqah jariyah) website.

## Features
- **Namaz Lafz-ba-Lafz** — Takbeer se Salam tak 13 sections, har lafz ka maani, har dua ka source reference. Step-by-step mode aur "maani chhupayein" self-test mode.
- **Quran ke 100 Alfaz** — frequency ke hisaab se ranked (counts: Quranic Arabic Corpus). Search, flashcard mode, "seekh liya" progress tracking (localStorage).
- **Quiz** — 10 sawal MCQ, score ke saath.
- **Aaj ka Lafz** — roz badalne wala card (daily reel ka topic).
- Dark mode, mobile-first, koi build step nahi — seedha Vercel/GitHub Pages par deploy ho jata hai.

## Structure
```
index.html      — page structure
css/styles.css  — styling (light + dark)
js/data.js      — saara content (namaz duas + 100 alfaz)
js/app.js       — logic (tabs, quiz, progress, theme)
```

## Sources & accuracy
- Alfaz ki frequency: Quranic Arabic Corpus (corpus.quran.com). Top 100 alfaz = Quran ka 55.4%.
- Namaz ki duayein: har dua ke saath hadith/Quran reference diya gaya hai.
- Public launch se pehle kisi alim se ek nazar check karwana baaki hai.

## Deploy (Vercel)
1. Is folder ko GitHub repo mein push karein.
2. Vercel par "Add New Project" → repo import karein → Deploy (koi settings change nahi chahiye).
