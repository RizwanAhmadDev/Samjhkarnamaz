# Second visit: frontend-design critique (v9)

Critique of v8 against the frontend-design skill. What read as the generic default:
warm cream ground (#f6f1e3, near the named #F4F1EA cluster) with serif Latin display
(Charter/Georgia), gold playing the terracotta accent role, identical rounded cards for
dua sections and word tiles (SaaS-card kit), a centered template hero with flanking
rule lines around a meta sentence, and the Urdu title accented gold as the single
highlighted phrase in the headline. Canvas gold stars were decoration competing with
the arch.

What was subject-grounded and kept: deep green and gold from the reels, the mihrab
arch, Amiri Arabic and Noto Nastaliq Urdu, section numbers 1 to 13 as real prayer
order, RTL-first layout, religious text set plainly.

Design plan (v9, mushaf leaf):
- Colours: mihrab green #0b3d24, leaf green #14532d, gilt #7d5f0e (text-safe),
  bright gilt #e6c65c (on green only), sage paper #e9ede0, ink #16241a.
  Ground moved from warm cream to cool sage, the colour of a mushaf cover cloth
  and mosque tile, so cream-plus-serif no longer carries the page.
- Type: Amiri for Arabic (the product), Noto Nastaliq Urdu for Urdu, tight bold
  system sans for Latin headings and UI. Latin serif display removed; the scripts
  themselves carry the personality.
- Layout: one bold element, the arch niche in the hero with the Bismillah set
  larger inside it. Everything else quiet. Dua sections are leaves, not cards:
  green rule with a gilt hairline, no box. Word tiles take an arch top, echoing
  the niche at learning-unit scale. Daily dua is an arch-topped panel.
- Principles: boldness spent on the arch only; structure encodes prayer order;
  no decoration on religious text; Chanel cut applied twice (hero meta lines
  and canvas stars removed, daily inner frame removed).

Changes: palette tokens, Latin heading face, headline accent removed, hero arch
enlarged, Bismillah larger, hero meta and canvas removed, dua card boxes removed,
word tiles arch-topped, chips squared, radii consolidated to one scale
(8px controls, arch tokens, circles), cache v9-redesign.

Verification: unslop detector 0 findings (one token-sprawl finding during the pass,
fixed by the radius scale), data checker 13/13 PASS, node --check clean, contrast
from tokens 5.79 to 16.46 for text pairs, overflow audit clean, v7.1 RTL fixes
preserved. Not verified: screenshots (headless browser unavailable in VM), 360px
and dark rendering visually, screen reader pass, Arabic TTS.
