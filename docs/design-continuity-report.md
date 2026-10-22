# Design continuity report: question screens

Date: 2026-10-20. Scope: the 11 question screens only (components `QuestionOverlay`, `QuestionScope`, `QuestionAudience`, `QuestionParty`, `QuestionFuture`, `QuestionNaming`, `QuestionCompetitor`, `QuestionCocktail`, `QuestionFeelings`, `QuestionSound`, `QuestionDomain`, with `QuestionFrame` and `QuestionCta`). Nothing was changed. No other pages were checked.

## How it was checked

- Read the code of all 11 screens and the two shared parts (`QuestionFrame`, `QuestionCta`).
- Measured the running screens on `/questions` at a 1440 x 900 window (distances in px, from the rendered boxes; the fonts of the boards that are drawn at 0.7x or 0.8x zoom are converted to the size you see).
- Colours, radii, borders and durations were counted from the source of the 11 files (every hex value and radius class) and checked against the rendered boxes. Not checked: Figma (the frames were not compared), the hover state of every card, narrow windows.
- Screen 2 is a chat on purpose (decisions.md), so it is listed but judged on its own terms.

## Summary

| Area | Verdict | Worst break |
|---|---|---|
| Heading (size, font, colour) | Consistent | Screen 2 (chat, on purpose) |
| Heading position on the screen | **Breaks** | Heading top moves 104px between screens |
| Subtitle | Consistent style, **inconsistent gap** | Gap to the content from 23px to 60px |
| Option title and description sizes | **Breaks** | 7 title sizes, 5 description sizes |
| Card shape (radius, size, gap) | **Breaks** | Radius 6 to 24, gaps 12 to 24 |
| Shadows | **Breaks** | 8 different resting and picked shadows |
| Picked state | **Breaks** | Check badge, pips, lift or only a tint |
| Continue button | **Breaks** | Two widths, two shapes, 5 different gaps above it |
| Text colours | Consistent | Two extra greys (#3F4430, #A4AB8A) |
| Option colour sets (tint, tone, strong, dark) | **Breaks** | Same hue, different hex on different screens |
| Idle card fill | Fixed in the walk-through | White at 80% on cards (was 60 to 100%) |
| Corner radius | **Breaks** | 6, 8, 12, 14, 18, 20, 22, 24 for the same kind of card |
| Borders, rings, dimmed state, motion | Partly | One dimmed state, five stroke widths |

## 1. What is consistent (keep)

- Heading: Baloo 2, 28px, weight 500, line height 120%, colour #1F2A12 on screens 1 and 3 to 11. Two lines when it has more than 8 words, split about 2:1 (the agreed rule).
- Subtitle: Inter 16px regular, colour #95987D, 12px under the heading, on every screen except 2.
- Text colours inside cards: names #4B5036 (picked #1F2A12), descriptions #6B6F55 (picked: the option's dark colour).
- The frame: the light layer (40%), the 14px blur and the 48px board padding trick are shared (`QuestionFrame`) or repeated the same way.
- Baloo 2 Bold only on the Continue button, Medium for names, Inter for descriptions (the typography rule).

## 2. Where continuity breaks

### 2.1 The heading jumps from screen to screen (high)

- Evidence: the heading top at 900px high was 231 (screen 1), 229 (3), 198 (4), 158 (5), 154 (6), 149 (7), 170 (8), 174 (9), 195 (10), 253 (11). That is 104px between the highest and the lowest. (Screen 2 starts at 266, in the chat.)
- Why: every screen centres its whole content in the window (`justify-center`), so a taller board pushes the heading up and a shorter one pulls it down. You asked earlier for the question to appear at the same height on every page; this was fixed in a small window, where everything starts at the top (32px), but it comes back in any window taller than the content.
- Fix: pin the heading to a fixed distance from the top (for example 15% of the window height or a fixed 120px) and let the content flow below it, or centre the content in a stage of a fixed minimum height that is the same on every screen.

### 2.2 The space between the subtitle and the content differs (high)

- Evidence (visible content, not the padding box): subtitle to content is 23px (4, 5), 26px (1), 37px (6), 42px (3), 50 to 52px (8, 9, 10, 11), 60px (7). The space from the content to the Continue button is 26px (1), 44px (3, 4, 5, 8 to 11), 52px (7) and 56px (6).
- Why: each screen draws its board inside a padding-48 wrapper to leave room for shadows, and then pulls it back with a different negative margin: top -8 (screens 8 to 11), 0 (3, 6, 7), -34 (4, 5) and none (1). The Continue button has `mt-8` (32px) on most screens, `mt-11` (44px) on 6 and 7 and nothing on 1.
- Fix: one shared layout part for the three blocks (heading and subtitle, board, button) with fixed gaps, for example heading to subtitle 12px, subtitle to board 40px, board to button 40px, and the shadow room added inside the board itself (not with per-screen margins).

### 2.3 Option titles and descriptions use too many sizes (high)

- Evidence, as seen on screen:
  - Option titles (Baloo 2, 500): 15px (screen 3), 16 to 18px (5), 18px (6, 10, 11), 20px (1, 4, 9), 22px (8). Seven sizes for one level of the hierarchy.
  - Descriptions (Inter): 8px and 10px in the newspaper text of screen 5 (decorative), 12px (3 ages, 6), 13px (4, 5, 9, 10, 11), 14px (8, 10 rules, 11 bars).
  - Section titles inside a screen: "Set your naming rules" is Baloo 2 regular 16px (screen 10), the knob end labels are Inter 14px (screen 7), "Older / Younger" are 12px (screen 3).
- Why: the screens were designed one at a time and each size was fitted to its board (some boards are drawn at 0.7x or 0.8x, which changes the real size).
- Fix: a small type scale used by every screen, for example option title 18px, description 13px, in-board label 12px, section title 16px. Where a board is zoomed, convert the sizes so the result is the scale value, not a multiple of it.

### 2.4 Card shape and spacing differ (medium)

- Evidence: corner radius 24px on screens 8 to 11, 22px (7), 20px (1, 3, 4), 18px (6), 6px (5, newspaper pages on purpose). Gaps between cards: 12px (8, 11), 16px (10), 24px across and 20px down (9). Card sizes 200 x 184, 212 x 140, 150 x 140, 232 x 176.
- Why: the sizes follow the content of each illustration; the radius follows the date the screen was built (the earlier screens use 20, the later ones 24).
- Fix: use 24px for every card (not the illustration pages of screen 5), a single card gap (12px or 16px) and treat the card widths as a short list (for example 150, 200, 232) instead of free values.

### 2.5 Shadows (high)

- Evidence (idle, then picked): screen 1 0 4 12 at 8% then 0 6 16 at 16%; screen 4 0 4 12 at 14%; screens 8 to 11 0 4 10 at 5%; picked 0 10 22 at 18% (8, with a 13px lift), 0 14 22 -10 at 35% (9, the name card shadow), 0 6 14 at 14% (10, 11); screen 3 0 6 14 at 12% and 0 12 26 at 26% when lifted; screen 5 0 12 26 at 20%; screen 6 0 8 20 at 16%; screen 7 0 8 20 at 14 to 16%.
- Why: the shadow was tuned by eye on each screen (you also asked for glows to become plain drop shadows on some, which left different values).
- Fix: three shared shadows: idle 0 4 10 at 5%, hover 0 6 14 at 14%, picked 0 6 14 at 14% (or with the name card shadow for notched cards). Keep a lift of 2px on hover for all cards and use a lift for the picked card only where the metaphor needs it (the speech bubbles, the newspaper).

### 2.6 How a picked card says it is picked (high)

- Evidence: screen 1 uses dots (pips) and a tint; 3 uses a check badge and a straightened polaroid; 5 lifts the page 18px; 6 fills the glass and tints the card; 7 moves a knob; 8, 10, 11 only change the tint and the shadow; 9 uses a tint and a check badge in a notch.
- Why: each metaphor has its own way, and the PRD asks for the state not to rely on colour alone (the name card has the check badge for that reason). Screens 8, 10 and 11 rely on tint and shadow alone.
- Fix: add the same small check badge (24px, in the option colour) to every picked card on screens 8, 10 and 11, as screen 9 has. Keep the metaphor-specific effects on top.

### 2.7 Tapping a picked card (medium)

- Evidence: screens 1, 3, 4, 5, 6 clear a pick when it is tapped again; screens 8, 10, 11 keep it (radio behaviour from the PRD); screen 9 clears it.
- Why: the PRD names radio buttons for 8, 10 and 11 (a radio cannot be cleared) and cards or chips for the rest.
- Fix: this is a choice, not a bug. Decide once: either keep "radio stays, multi-select clears" and say it in the subtitle on single-select screens ("Pick one."), or let every card clear. The subtitle already says "Pick one." on 8, 10 and 11.

### 2.8 The Continue button (high)

- Evidence: disabled button 260px wide (3 to 5, 8 to 11), 285px (screen 1, "Pick 2 more to continue") or 324px (screen 6, "Pick at least one to continue"); enabled More + Continue 282 x 52. Disabled is one pill, enabled is two joined parts. Gap above: 32px (`mt-8`), 44px (`mt-11`, screens 6 and 7) or the board padding (screen 1). Screen 7 starts enabled; the chat screen 2 uses its own spacing.
- Why: the disabled button is a separate hand-written element repeated in each screen; only the enabled state is shared (`QuestionCta`).
- Fix: move the disabled state into `QuestionCta` (same 282 x 52 box, same two-part shape with the Continue part greyed out) and give the label one rule (always "Continue", with the reason as a hint under the button, not in it). Use one gap above it.

### 2.9 Colours: one hue, several hex values (high)

- What the code has: the screens share four option colour sets (a tint, a tone, a strong colour and a dark colour each).
  - Blue #E6EAF9 / #A9B4E6 / #6F82DB / #34408A: screens 3 (B2B), 4 (the Rebel), 5, 6, 8, 9 (Speed), 10 (length), 11 (Dealbreaker).
  - Amber #FAEFDC / #EDC88E / #F2A93B / #8A5A1F: screens 3, 4, 6, 8, 9 (Community), 11 (Flexible).
  - Pink #FCE8EF / #EDAAC2 / #E8709E / #A8325C: screens 1, 3, 4, 6, 8, 9 (Magic).
  - Green #DDF0E6 / #9BD1B3 / #4FBF8B / #2F6B4A: screens 4, 5, 6, 8, 9 (Natural), 10 (rules), 11 (Alternative).
- Where the same hue exists twice with different numbers (the break):
  - Teal: screen 3 (Gen X) #DDF1EF / #8FD0CA / dark #1F6F6B; screen 9 (Trust) #DDF1F3 / #9AD0D8 / #3FA7B5 / #1F6670.
  - Lilac: screen 3 (Boomers) #EFE3F5 / #C9AEDD / dark #5B2A6E (also screen 6); screen 9 (Smart) #EBE4F7 / #C3B3E8 / #9A7FD6 / #52388A.
  - Peach: screens 1 and 5 #FCE5D3 / #F2B48A / dark #9A4A1A; screen 9 (Energy) #FBE6DD / #F0B49C / #E8794F / #8F3C1D.
  - Blue strong: #6F82DB (screens 8, 9, 10, 11) against #7F92E0 (screen 7).
  - Screen 6 draws its liquids from about 30 more colours (#F4A9C6, #A275D0, #57B97D, #3FA66B, #D9A27A and others) because each liquid has a gradient.
- Greys and olives: text and lines share #1F2A12, #4B5036, #6B6F55 and #95987D, but the code also has #3F4430 (screens 4, 5), #A4AB8A (screen 7), #B3B99C (screen 8 people), #D5DAC0 (screens 10, 11), #BBC190 (borders), #CDD3A0 (disabled button), #E4E7CA (pills), #F1F3E6 (hover) and #27300F (screen 6). About eleven neutral greens that are close to each other.
- Why: each screen took its colours from its own Figma frame and the hex values were typed again in every file; screens 3 and 9 were drawn at different times.
- Fix: one palette file (a colour set per hue with the same four values wherever it is used) and a short neutral scale (about six greys); a screen asks for "blue" or "text-soft", never for a hex. Merge the near-duplicates (teal, lilac, peach, the two blues) into one value each.
- Accent: olive #8F9A34 is a CSS variable (--namegame-accent) in the Continue button, the pins and the pips, but the disabled button #CDD3A0 and the hover #F1F3E6 are typed in. Make them variables too.

### 2.10 Tints and shades of the same card (medium)

- Idle card fill: solid white (screen 1 cards, screen 3 polaroids), white at 60% (screen 4 queue), 70% (screen 6), 80% (screens 8 to 11), 90% and 60% (screen 4 room). The same kind of card looks whiter on some screens than on others.
- Picked fill: always the option's tint (good), but the step from idle to picked is large on screens 8 to 11 and small on screen 1.
- Dimmed state: screens 6 and 9 both dim the cards that cannot be picked any more to 45% (consistent; an earlier version of this report wrongly said only screen 9 did). Screen 3 has no limit.
- Text on a picked card: the name goes to #1F2A12 and the hint to the option's dark colour on 8 to 11; on 3 to 6 the text keeps its idle colours.
- Why: same cause as above, values set per screen.
- Fix: one idle fill (white at 80%) and one picked rule (tint plus dark text). The dimmed rule (45%) is already shared.

### 2.11 Corner radius (high)

| Element | Radius found |
|---|---|
| Option cards and bubbles | 24 (screens 8 to 11), 22 (7), 20 (1, 4), 18 (6), 8 (screen 3 polaroid), 6 (screen 5 pages, on purpose) |
| Rows in screen 4 | 20, with a 44 room |
| Screen 2 | 14 (country box and list), 10 (list items), 20 and 24 (chat bubbles), 3 (flags) |
| Inputs | 12 (screen 6 name box), 14 (screen 2 country box) |
| Small shapes | 15 (lever slot, screen 10), 14 (switch); address bars and chips are pills (half their height, correct) |
| Continue button | 20 on every screen (consistent) |

- Why: the radius was taken from the Figma frame of each screen, and the later screens use 24.
- Fix: three radii only: 24 for cards, 14 for inputs and small cards, full (pill) for chips, switches, bars and badges. The Continue button stays 20, and the polaroid and newspaper keep their small radius as art.

### 2.12 Borders, rings, focus and motion (medium)

- Strokes: 1.5px #BBC190 on the country box, 1.5px inset in the option colour on the address bars (screen 11), 1px on the check badge (screen 9), 2px and 3px on the lever (screen 10), 1.467px #CDD3A0 on the VS badge (screen 1). Five widths for strokes.
- Focus ring: the olive 2px outline with a 4px offset on screens 8 to 11; the other screens use their own offsets and the Continue button has its own focus outline.
- Motion: most transitions are 300ms; screens 1 and 2 use 200ms and screen 4 uses 200, 300 and 500ms.
- Fix: strokes at 1.5px for lines (2px for focus), one focus ring (olive, 2px, 4px offset) and one duration (300ms) as shared values.

### 2.13 Screen 2 (chat) and screen 7 (knob) on their own terms (low)

- Screen 2 uses Inter 16px for the question, an 18px gap and its own bubble styles; this is by design (a chat), but its Continue and its spacing could still follow the shared gaps.
- Screen 7's knob and screen 5's newspaper are illustrations; their small texts (8 to 10px in the newspaper) are decoration and not a hierarchy level, but they are below the smallest readable size (12px) if a reader tries to read them.

## 3. Why it happens (root cause)

All 11 screens were built one at a time, each from its own Figma frames, with the shared parts limited to the frame and the enabled button. There is no shared layout, type scale, card or shadow definition, so each screen carries its own numbers (every hex value and every pixel value is typed again in each file). The differences are small inside a screen and visible only when moving between screens, which is exactly how this test was done.

## 4. Suggested fix order

1. Pin the heading position and unify the gaps (2.1, 2.2): one shared `QuestionLayout` with a fixed heading anchor. Biggest visible gain, no change to the boards themselves.
2. Move the disabled Continue into `QuestionCta` and fix its label and width (2.8).
3. Define the shadows and the card radius as shared tokens and apply them (2.4, 2.5).
4. Set the type scale for titles, descriptions and in-board labels (2.3).
5. Collect the colours into one palette and merge the near-duplicates (2.9, 2.10): the most work for the least change on screen.
6. Set the three corner radii and the stroke, focus and motion values (2.11, 2.12).
7. Add the check badge to screens 8, 10 and 11 (2.6).
8. Decide the clear-on-tap rule (2.7).

Each step is a code change plus a check of the 11 screens; none was done in this task.

## 5. Status after the walk-through (2026-10-20)

The breaks were taken one at a time with the product owner; each change was kept or undone after a look.

| Break | Decision | Result |
|---|---|---|
| 2.1 Heading position | Tried a pinned heading, then undone | Content stays vertically centred; the space above the heading varies between screens on purpose |
| 2.2 Gaps above and below the board | Changed, kept | 40px from the subtitle to the board and from the board to Continue on screens 1 and 3 to 11 |
| 2.3 Type sizes | Changed, kept (screen 9 titles still 20px, found later) | Option titles 18px, descriptions 13px as seen on screen on screens 1, 3 to 8, 10, 11 |
| 2.4 Corner radius and card gap | Changed, kept | 20px on all option cards; 16px between cards on screens 8 to 11 |
| 2.5 Shadows | Changed, kept | Idle 0 4 10 at 5%, picked 0 6 14 at 14%; screen 9 notch tile keeps the name card shadow on purpose |
| 2.6 Picked state | Kept as it is | No check badge added on screens 8, 10, 11 |
| 2.7 Tapping a picked card | Kept as it is | Radio screens keep the pick, the rest clear it |
| 2.8 Continue button | Kept as it is | Disabled pill keeps its own width |
| 2.9 Colours and greys | Changed, kept | Teal, lilac, peach and the screen 7 blue merged; extra greys folded into the shared ones |
| 2.10 Idle fill | Changed, kept | 80% white on screens 1 and 6 as on 8 to 11 (the dimmed state at 45% was already shared by 6 and 9) |
| 2.11 Corner radius (other shapes) | Not asked separately | Inputs (12, 14px), chat bubbles (screen 2) and small shapes are unchanged |
| 2.12 Focus, strokes, motion | Changed, kept | Focus ring offset 4px everywhere; thin outlines 1.5px; 0.3s hover and pick transitions |

Left open: a shared palette file and shared type, radius and shadow tokens (the values are still typed in each file, so a future change has to be made in 11 places), the accent-related typed colours (#CDD3A0 and #F1F3E6 as variables), the Figma frames (they still show the earlier values on screens 8 to 11) and the 8 to 10px newspaper text on screen 5.
