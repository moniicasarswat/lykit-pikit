# Design continuity report: entry, suggestions and compare

Date: 2026-10-27. Scope: the three main screens, `/` (entry), `/suggestions` and `/compare`, with the shortlist drawer where it touches them. The question screens have their own report (`docs/design-continuity-report.md`) and are left out on purpose: question screens and main screens never share design values (decisions.md).

## How it was checked

- Ran the app in live mode at a 1440 x 900 window and measured the rendered page, not only the source: for every visible element, the computed font, size, weight, colour, radius, shadow, border and opacity were counted, and every button was measured (size, padding, radius, fill, border, font). Positions come from the rendered boxes.
- Test state: entry with a typed description; suggestions on batch 4 with 3 names picked; compare with those 3 names. Source files were read where a value needed its origin (components named in each finding).
- Not checked: hover, pressed and focus states of every control, narrow windows, the question screens, Figma frames (not compared), loading and failure states beyond what was seen.
- Contrast numbers are my own estimates from the hex values (WCAG relative luminance), not from a tool.

## Summary

| Area | Verdict | Worst break |
|---|---|---|
| Page background | Consistent | `#EEF1F4` on all three |
| Wordmark | Same style, **moves** | x = 48 (entry), 56 (suggestions), 92 (compare) |
| Page frame (padding, width, top) | **Breaks** | Three different frames |
| Primary button | Two sizes, **two voices** | 55px Baloo Bold 20 vs 36px Inter Medium 14 |
| Secondary button | **Breaks** | Different text colour, size and edge width |
| Chips | **Breaks** | Two shapes (10px radius and full pill) in one row |
| Domain available / taken | **Breaks** | Two greens, two greys, two shapes |
| Card corners | **Breaks** | 16px on suggestions, 22px on compare |
| Shadows | **Breaks** | 8 different shadow recipes |
| Text colours | Mostly consistent | Four near-identical darks |
| Fonts | Consistent roles, **uneven sizes** | Names 28px vs 20px; 5 Inter sizes |
| Opacity and disabled | **Breaks** | 0.3 and 0.5 for "off" |
| Circle controls | **Breaks** | 36, 44, 48px with three shadows |
| Loading | **Breaks** | Pulse, wavy bar and pop-in with no shared rule |
| Tag colours (Generated / Yours) | Withdrawn | The drawer with the other tag colours is not on screen (see 2.15) |

## 1. What is consistent (keep)

- Background `#EEF1F4` and the font roles: Baloo 2 for the wordmark, headings, names and the big CTA; Inter for everything else.
- Accent olive `#8F9A34` (dark `#7F892E`) for every primary action, the wordmark and the pick / shortlist controls.
- Name colour sets: the Bloom, Amber and Yield fills and text colours are identical on suggestions and compare (header fills `#FCE8EF`, `#E6EAF9`, `#EFE3F5`).
- The small primary CTA is the same on suggestions (Load more) and compare (Generate names): 36px high, 12px radius, `#8F9A34`, Inter Medium 14, shadow `0 14px 22px -10px rgba(20,26,10,.35)`.
- Filter controls: Filters and Extension are the same chip on suggestions and compare (28px high, 10px radius, 0.8px border `#BBC190`, Inter 12px).
- Secondary text grey `#95987D` is used for labels and hints on all three screens.
- Name block width: about 300px on suggestions (300 x 86) and 302px on compare (header).

## 2. Where continuity breaks

### 2.1 The page frame changes on every screen (high)

| | Entry | Suggestions | Compare |
|---|---|---|---|
| Side padding (window 1440) | 48px (`sm:px-12`) | 56px (`sm:px-14`) | 56px plus a centred 1256px column |
| Top padding | 32px (`py-8`) | 40px (`pt-10`) | 40px (`pt-10`) |
| Wordmark position | x 48, y 32 | x 56, y 40 | x 92, y 40 |
| Bottom | 32px, privacy footer | 0 (box floats 44px above the edge) | 64px |

- The wordmark is the one element that should never move, and it moves 8px, 8px, then 36px. Going from entry to suggestions shifts it right and down; from suggestions to compare it jumps right by 36px.
- Why: `EntryScreen.tsx` line 167, `SuggestionsScreen.tsx` root, `CompareScreen.tsx` line 116 and 117 each set their own padding; only compare adds a `max-w-[1256px]` column that centres.
- Fix: one shared page frame (side 56px, top 40px, the same max width and centring for all three) used by every screen, with the wordmark inside it.

### 2.2 Header layout is different (high)

- Suggestions: the wordmark and the filter bar sit in one row (a three column grid, filters centred, Filters at x 408, Extension at x 873).
- Compare: the wordmark is alone in its row; the filter row sits 24px below it (Extension at x 92, left aligned) with the standout chips pushed to the right (x 827 to 1348).
- So the same Extension control is at x 873 on one screen and x 92 on the next, and the filter row changes from centred to left aligned.
- Fix: choose one header pattern (wordmark row, then one filter row) and keep Extension and the filter chips in the same place; put standouts on their own row or the same side on both screens.

### 2.3 Primary button has two voices (high)

- Entry "Generate names": 303 x 55, radius 16px, Baloo 2 Bold 20px, padding 14px 28px, fill `#8F9A34`.
- Suggestions "Load more" and Compare "Generate names": 140 x 36 and 150 x 36, radius 12px, Inter Medium 14px, padding 8px 20px.
- The same label ("Generate names") looks like two different components when the user moves from entry to compare. The typography rule (Baloo 2 Bold only on CTAs) is followed on entry and not on the small CTAs.
- Fix: decide whether the small CTA keeps Inter (then document it as the small variant) or also uses Baloo; keep the radius ratio the same (16 to 12 is consistent, so keep it).

### 2.4 Secondary button is not the same component (medium)

- Entry "Analyze names I already have in mind": Inter Medium 16px, text `#8F9A34`, edge drawn as a 1.75px inset ring, 101 x 55, white fill.
- Suggestions "Tell us": Inter Medium 14px, text `#7F892E` (the darker olive), edge a 1.5px inset ring, 36px high.
- Differences: text colour (light vs dark olive), ring width (1.75 vs 1.5px), size. `#8F9A34` text on white is about 3:1, below the 4.5:1 that 14 to 16px text needs; `#7F892E` is about 3.8:1, also under.
- Fix: one secondary text colour (the dark olive), one ring width, and darken it a step if contrast is to meet AA.

### 2.5 Chips come in two shapes (high)

- Filter, Extension and applied chips: radius 10px, 28px high, Inter 12px, 0.8px border `#BBC190`.
- Compare standout chips (Most endings free, Easiest to say, ...): full pill (9999px), 30px high, Inter Medium 13px, text `#4B5036`, the same border.
- They sit in the same row on compare (Extension at the left, the standouts at the right), so two chip shapes and two heights (28 vs 30) appear side by side.
- Fix: one chip radius and height for every chip; the standouts should be the same chip with a different state, not a new shape.

### 2.6 "Domain available" and "taken" are drawn twice (high)

| | Suggestions (`DomainStrip`, `NameCard`) | Compare (`CompareParts`) |
|---|---|---|
| Available shape | 6px radius, shows only the ending (".in") | 8px radius, reads "Free" |
| Available fill / border / text | `#ECFDF5` / `#6EE7B7` / `#047857` (Tailwind emerald) | `#E3F4EA` / `#9BD1B3` / `#1B7A4B` |
| Available text size | Inter Medium 14px | Inter Medium 11px |
| Taken fill / text | `#F3F4F6` border `#D1D5DB` text `#A9B1BC` (Tailwind greys) | `#F0F1F3` text `#9AA0A6` |
| Pick badge | 24px circle, `#ECFDF5` ring `#6EE7B7`, check `#047857` | none |

- Two greens that are close but not the same, two greys, three different radii (6, 8, and 9999 for the badge) for the same fact.
- Fix: one status chip (colours, radius, text size) used by both screens, with the green and grey defined once. The wording also differs (ending vs "Free"), which is a copy decision for the product owner.

### 2.7 Card corners (high)

- Suggestions: name box 16px, reasons panel 16px, note box 16px, filter chips 10px.
- Compare: card 22px, add card 22px, add field 14px, status pill 8px.
- Entry: description box 16px, CTA 16px.
- The same "name card" family uses 16px on suggestions and 22px on compare. Radii in use across the three screens: 4, 6, 8, 10, 12, 14, 16, 22, 9999.
- Fix: a scale of four (for example 8 chips and pills, 12 small controls, 16 cards and boxes, full for circles) and move compare cards to 16px (or move all cards to 22px). Remove 4, 6, 14.

### 2.8 Shadows (high)

| Where | Shadow |
|---|---|
| Primary CTAs (entry, Load more, Generate names), name box, arrow buttons | `0 14px 22px -10px rgba(20,26,10,.35)` |
| Reasons panel (suggestions) | `0 14px 22px -10px rgba(20,26,10,.18)` |
| Compare card | `0 10px 22px -8px rgba(20,26,10,.10)` |
| Compare card, lifted (highlighted) | `0 22px 32px -12px rgba(20,26,10,.22)` |
| Entry mic | 1px inset ring `#BBC190` plus `.18` shadow |
| Suggestions mic | same ring plus `.035` shadow |
| Suggestion box | none on the box, a `drop-shadow(0 1px 4px .035)` filter on its wrapper |
| Shortlist drawer | `-8px 0 24px rgba(20,26,10,.08)` |
| Entry description box, compare add field | none |

- The most noticeable: the same mic button has a `.18` shadow on entry and `.035` on suggestions, and the entry description box has no shadow while compare cards do.
- Fix: three levels (resting card, raised, floating) used everywhere, and one mic shadow.

### 2.9 Opacity and the "off" look (medium)

- Disabled CTAs: opacity 0.5. Disabled "Next names" arrow: 0.3. Dimmed compare card: 0.5. Hidden Add suggestion button: 0 (and a 4px translate).
- Fix: one disabled opacity (0.5) for controls, and say whether the arrow is "disabled" or "absent" (at the last batch it could simply hide).

### 2.10 Text colours (medium)

- Dark text appears as `#141A0A` (entry heading), `#3F4636` (filter controls, note text), `#4B5036` (standout chips, compare values) and `#5C6620` (length pill). Close shades with no stated purpose.
- Greys: `#95987D` (labels, hints, chip text, entry subtitle), `#B3B6A3` (placeholders), `#9AA0A6` and `#A9B1BC` (taken pills). The two taken greys are cool, the rest are warm.
- Contrast (estimated): `#95987D` on `#EEF1F4` is about 2.6:1, `#B3B6A3` on white about 2:1. Used for body labels (compare fact labels 12px, entry subtitle 16px) it is below AA.
- Fix: a named set (ink, body, muted, placeholder) and darken muted until labels reach 4.5:1.

### 2.11 Typography sizes (medium)

- Name: Baloo Bold 28px on suggestions, 20px on compare (the name is the hero on one and a label on the other).
- Inter sizes in use: 11 (Free pill), 12 (labels, chips, reasons), 13 (standouts, "or"), 14 (domain, buttons), 16 (entry body, secondary button). Five sizes at a 1px step.
- Weights: 300 italic ("domain:"), 400, 500, 700 (Baloo). The "domain:" prefix is 12px light italic on the suggestion card; the matching label on compare is a 12px medium upright style tag. Similar information, two treatments.
- Entry heading is Baloo 500 28px `#141A0A`; compare has the same heading only as hidden text (`sr-only`), suggestions none.
- The word "perfect" on entry is in a handwriting font (Nanum Pen Script 40px); it appears nowhere else (intentional accent, noted only).
- Fix: one type scale for the main screens (for example 12, 14, 16 for Inter; 20, 28 for Baloo) and drop 11 and 13.

### 2.12 Circle controls (medium)

- Mic: 48px (entry and suggestions). Arrows: 44px white circle with the big shadow. Shortlist float: 36px olive circle. Pick badge: 24px circle.
- Three sizes in the same screen (48, 44, 36) for round icon buttons.
- Fix: two sizes (for example 48 for the mic, 40 for navigation and the float) and the same shadow.

### 2.13 Spacing between blocks (medium)

- Entry: content centred vertically in the window, 40px between blocks (`gap-10`), box 600 x 176.
- Suggestions: filter row at y 40, cards start at y 179 and 265 (staggered), a pill at y 728, the note box 702px wide at the bottom.
- Compare: wordmark y 40, filter row y 94, cards y 148; grid gap 16px; page gap 24px.
- The gap from the wordmark to the first piece of content is 24px (compare), 0 (suggestions, same row) and a centred stage (entry). Card to card gap is 16px on both suggestions and compare (consistent).
- Box widths: entry box 600px, suggestion box 702px, compare content up to 1256px. Not wrong, but there is no shared column.
- Fix: one vertical rhythm (24px between header blocks) and a shared content width.

### 2.14 Loading states do not share a rule (medium)

- CTAs: faded fill and a wavy travelling bar (the same on entry, suggestions and compare: consistent).
- Compare card while scoring or checking: small pulsing placeholders and a pulsing "Checking" pill (the whole card was tried fading and undone).
- Suggestions card: pop-in animation for a new batch, a "Checking" chip state for domains.
- So the waiting look is shared for buttons only. Pulse timing (Tailwind `animate-pulse`, 2s) is not the same as the bar speed or the pop-in.

### 2.15 Tag colours for Generated and Yours (withdrawn)

- Correction, 2026-10-27: this finding was wrong. `components/ShortlistDrawer.tsx` (the pill tags `#E6E9D2` / `#DCE6F2`) is not rendered anywhere in the app; only its `ShortlistEntry` type is used. The shortlist on screen is the floating list (`components/ShortlistFloat.tsx`), which shows the tag as text in each name's own colour, and Compare also uses the name colour family. The drawer file is dead code and could be removed or revived separately.

## 3. Suggested order of work

1. One page frame and one wordmark position (2.1) and one header pattern (2.2). Cheapest, most visible.
2. One status chip for domains (2.6) and one chip shape (2.5).
3. A radius scale and a shadow scale (2.7, 2.8), applied to cards first.
4. Button rules: Baloo or Inter on the small CTA, one secondary style, contrast (2.3, 2.4, 2.10).
5. A type scale and the colour names (2.10, 2.11).
6. Opacity, circle controls, tag colours (2.9, 2.12, 2.15).

Items 2.3, 2.6 (the wording), 2.7 (which radius wins) and 2.11 are design decisions for the product owner, not obvious corrections.

## 4. Where each value lives

- Frame: `components/EntryScreen.tsx` (167, 174), `components/SuggestionsScreen.tsx` (page root), `components/CompareScreen.tsx` (116, 117, 158).
- Buttons: `components/CtaButton.tsx` (small and large sizes), `components/SplitCtaButton.tsx` (entry), `components/LoadMoreCta.tsx` (suggestions).
- Chips and status: `components/FiltersBar.tsx`, `components/DomainStrip.tsx`, `components/NameCard.tsx` (lines 90, 283), `components/CompareParts.tsx` (lines 75, 106).
- Cards: `components/NameCard.tsx`, `components/CompareCard.tsx`, `components/CompareAddCard.tsx`.
- Shortlist: `components/ShortlistFloat.tsx` is the one on screen; `components/ShortlistDrawer.tsx` is not rendered.
- Tokens: `app/globals.css`, `tailwind.config.ts`.
