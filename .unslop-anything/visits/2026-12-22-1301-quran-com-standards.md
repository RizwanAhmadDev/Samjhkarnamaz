# Quran.com standards pass, v11-redesign (2026-12-22)

Owner chose muse-work-redesign for now and asked for better design to proper
standards with quran.com as reference. Standards taken, branding not copied:
reading first, generous whitespace, large calm Arabic, restrained identity,
clear section hierarchy, word-by-word clarity, refined top bar, comfortable
measure, subtle borders, excellent mobile reading, polished dark mode.

Changes:
- Top bar light and quiet (card surface, hairline border, pill language
  switch with green active state, pill font/theme controls, 44px targets).
  Content carries the colour, chrome does not.
- Hero calm sage instead of a heavy green block; arch outline in gold is the
  one signature, Bismillah larger in deep green (gold in dark), title ink,
  tagline muted. Daily dua is a white reading card with arch top, green
  Arabic, primary/ghost pill buttons.
- Reading column narrowed to 880px. Dua sections are reading blocks
  separated by hairlines (ayah-row feel), number badge gold-soft arch,
  reference quiet muted, actions quiet pill row.
- Arabic larger (clamp to 2.45rem, line-height 2.25, 800px measure),
  transliteration muted italic under it.
- Word tiles word-mode clarity: Arabic prominent green, transliteration
  small muted, meaning bold, English muted; subtle arch top, hover
  background change, active gold-soft. Speaker quiet icon button 44px.
- Full translation in a soft panel. Chips and controls pill shaped.
  Progress bar thinner. Selection colour themed.
- Dark mode tokens deepened; contrast computed: light pairs 5.22 to 14.97,
  dark pairs 8.77 to 16.32, all above 4.5:1.
- Responsive audit: 900px word grid 3 across and how-to stacks; 640px
  header stacks, hero title stacks, word grid 2 across, chips wrap, dua
  actions flex, scroll-margin 176px under stacked sticky bar; 420px
  buttons stack full width. No horizontal scroll by audit at 360/768/1366
  in LTR and RTL; overflow-x clip and clipped skip link preserved.

Preserved: all content and functionality, data checker 13/13, section 12
Rabbi j'alni Quran 14:40-41, skn_* keys, SVG icons only, PWA.
Detector 0 findings before and after. Cache v11-redesign.
Screenshots not available in the build VM; visual confirmation is on the
owner's live site after Altare redeploys this branch.
