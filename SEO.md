# SEO + domain checklist — samajhkarnamaaz.com

Site pehle se set hai: canonical, Open Graph, Twitter card, JSON-LD,
robots.txt, sitemap.xml, favicon set, manifest, noscript content.
Sab URLs https://samajhkarnamaaz.com/ par set hain.

## Rizwan ko karna hai
1. Domain buy karein: samajhkarnamaaz.com (spelling check: namaaz, double a).
2. Altare console mein app samajhkarnamaz kholein, custom domain
   samajhkarnamaaz.com add karein. Altare jo DNS record de (A ya CNAME),
   woh domain registrar ke DNS mein lagayein. www ko bhi main domain par
   redirect karein. HTTPS certificate auto lag jayega, thora waqt dein.
3. Google Search Console (search.google.com/search-console):
   - Domain property add karein: samajhkarnamaaz.com
   - DNS TXT record se verify karein (registrar DNS mein lagana hoga)
   - Sitemaps mein submit karein: https://samajhkarnamaaz.com/sitemap.xml
   - URL Inspection mein homepage ka "Request indexing" karein
4. Google Analytics: analytics.google.com par GA4 property banayein,
   Measurement ID (G-...) Jarvis ko dein. index.html mein SKN_GA_ID
   placeholder ki jagah asal ID lag jayegi, tab hi analytics chalega.
5. Optional: Bing Webmaster Tools mein bhi site + sitemap submit karein
   (Search Console se import ho jata hai).

## Notes
- Google par aane mein kuch din se kuch haftay lag sakte hain. Search
  Console mein indexing status check hota rahega.
- Instagram bio mein website link samajhkarnamaaz.com lagayein, aur
  reels ke caption mein bhi kabhi kabhi zikr karein, is se crawl tez hota hai.
- Binary icon/og PNG files scripts/generate-icons.py se banti hain.
