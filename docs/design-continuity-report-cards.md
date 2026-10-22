# Design continuity report: elements inside the cards

Date: 2026-10-20. Scope: what is inside the option cards of the question screens: text (size, weight, colour, alignment), icons and pictures, spacing between the elements, inner padding and margins, and how the inside changes when a card is picked. This is the second report; the first one ([design-continuity-report.md](design-continuity-report.md)) covered the screens around the cards (headings, gaps, card shape, shadows, colours). Nothing was changed for this report, and only the question screens were looked at.

## How it was checked

- Read the code of the card parts of screens 1 and 3 to 11 and measured them in the running preview at 1440 x 900 (positions and sizes of every text and icon inside a card, idle and picked). Sizes are what you see on screen (the zoom of the boards that are drawn at 0.7x or 0.85x is included).
- Cards looked at: screen 1 match-up rows; screen 2 reply chips; screen 3 polaroids; screen 4 guest rows; screen 5 newspaper pages and their labels; screen 6 style cards; screen 7 end blocks (not cards, listed for the text only); screen 8 bubbles; screen 9 tiles; screen 10 length cards and rule switches; screen 11 cards.
- Not checked: Figma frames, hover states, narrow windows.

## Summary

| Area | Verdict | Worst break |
|---|---|---|
| Fonts (family, weight) | Consistent | none: Baloo 2 Medium titles, Inter Regular descriptions |
| Title size | **Breaks on one screen** | Screen 9 titles are still 20px (18px everywhere else) |
| Title and description colours (idle) | **Breaks** | Three different idle title colours, two idle description colours |
| Picked-state text colours | Mostly consistent | Screens 1 and 4 do not change their text |
| Text alignment | **Breaks** | Centred on 3, 5, 8, 9, 10 (cards), 11; left on 1, 4, 6, 10 (rules) |
| Line height of titles | **Breaks** | 26px, 28px, 29px, 32px and 35px for the same 18px text |
| Line height of descriptions | **Breaks** | 16px, 17px and 22px for the same 13px text |
| Space from icon to title, title to description | **Breaks** | 0 to 8px between title and description, 6 to 28px from icon to title |
| Inner padding (top, bottom, sides) | **Breaks** | Top 12 to 40px, bottom 14 to 28px, side insets 0 to 24px |
| Icons inside cards | Partly | Sizes 18 to 124px; idle colour is the soft tone on 8 to 11 but the dark colour at 75% on 3 |
| Small marks (check badge, pips, dots) | **Breaks** | Check badge 24px on screen 9 and 22px on screen 3, dots 10px but different roles |

## 1. What is consistent (keep)

- Fonts: every card title is Baloo 2 Medium (500) and every description is Inter Regular (400). The Continue button is the only place with Baloo 2 Bold.
- The idle description colour is #6B6F55 on screens 4, 5, 6, 8, 9, 10 and 11.
- When a card is picked on screens 3, 5, 6, 8, 9, 10 and 11 the title goes to #1F2A12 and the description to the option's dark colour. The idle title is #4B5036 on 6, 8, 9, 10, 11.
- Option colours inside the cards (tint, soft tone, strong colour) come from the same palette on screens 3, 4, 5, 6, 8, 9, 10, 11 after the first walk-through.
- Icons are now in one style (a line with a faint 20% fill) on screens 1, 3, 4, 8 and 9.

## 2. Where continuity breaks

### 2.1 Title size on screen 9 (high)

- Evidence: titles are 18px on screens 1, 3, 4, 5, 6, 7, 8, 10 and 11 and **20px on screen 9** (Speed, Trust, Magic ...).
- Why: the type scale change of the first walk-through was applied to the screens listed, and screen 9 was missed (I reported all screens as done; the measurement for this report shows screen 9 still at 20px).
- Fix: set the screen 9 tile titles to 18px (the tile keeps its 140px height; the title line height 32px should become 29px at the same time, see 2.4).

### 2.2 Idle text colours (medium)

| Screen | Idle title | Idle description | Picked title | Picked description |
|---|---|---|---|---|
| 1 rows | #1F2A12 | none | #1F2A12 (unchanged) | none |
| 3 polaroids | #6B6F55 | #95987D | #1F2A12 | option dark |
| 4 guest rows | #1F2A12 | #6B6F55 | (the guest moves to the room) | (n/a) |
| 5 pages (label under) | #6B6F55 | #6B6F55 | #1F2A12 | option dark |
| 6 style cards | #4B5036 | #6B6F55 | #1F2A12 | option dark |
| 8 to 11 cards | #4B5036 | #6B6F55 | #1F2A12 | option dark |

- Why: the earlier screens were drawn before the idle and picked text colours were settled; screen 3 and 5 use the description grey for the title, screen 1 and 4 keep a fixed dark.
- Fix: one rule for every card: idle title #4B5036, idle description #6B6F55, picked title #1F2A12, picked description the option's dark colour. On screens 1 and 4 (where the card has no description or does not stay in place) apply the title rule only.

### 2.3 Text alignment (medium)

- Centred: screens 3, 5 (label under the page), 8, 9, 10 length cards and 11. Left: screens 1, 4, 6 and the 10 rule switches.
- Why: this follows the shape of the card (a tall card with a picture on top is centred; a wide row with the icon on the left is left aligned), so it is mostly intended.
- Fix: keep, but state the rule in the design guide: stacked cards (picture above text) are centred, row cards (picture beside text) are left aligned. No code change needed.

### 2.4 Line heights (medium)

- Titles at 18px: line height 26px (screen 3), 28px (screen 4, 6), 28.8px (screen 1), 29px (screens 10, 11), 32px (screen 9, at 20px), 35px (screen 8).
- Descriptions at 13px: line height 16px (screens 4, 9, 10, 11), 17px (screen 8) and 22px (screen 3 ages).
- Why: each card positions its text with fixed top values and its own line height, so the text block is the same size only by luck.
- Fix: one rule for the card text: title line height 28px, description line height 17px (or 16px), then the gap between them is the same everywhere (see 2.5).

### 2.5 Spacing between the elements (high)

| Screen | Icon bottom to title | Title to description |
|---|---|---|
| 3 polaroid | 28px (picture then label) | 0 (age sits at the title's baseline area) |
| 4 guest row | n/a (icon left) | 3px |
| 6 style card | n/a (dot left) | 8px |
| 8 bubble | 8 to 24px (depends on the picture: cup 12, ring 10, sunglasses 24, sunrise 8) | 3px |
| 9 tile | 6px | 0px (title box 32px high) |
| 10 length card | 8px | 1px |
| 11 card | 14 to 36px (the bars are 1, 2 or 3 high) | 3px |

- Why: positions are typed per card (top: 91, 62, 68, 100 ...) and the pictures have different heights.
- Fix: a vertical rhythm for stacked cards: picture area of a fixed height (for example 64px) with the picture centred in it, 12px to the title, 2px between title and description. Row cards: 12px between the icon and the text.

### 2.6 Inner padding (high)

| Screen | Card size | Top (to the first element) | Bottom (after the last) | Side inset of the title | Side inset of the description |
|---|---|---|---|---|---|
| 1 row | 290 x 54 | 8 | 8 | 22 (icon) / 49 (text) | none |
| 3 polaroid | 176 x 232 | 40 (picture) | 7 | 6 | 7 |
| 4 row | 380 x 72 | 3 | 6 | 92 (after the circle) | 92 |
| 6 card | 328 x 74 | 14 | 14 | 43 | 43 |
| 8 bubble | 200 x 184 | 13 | 21 | 4 | 24 |
| 9 tile | 150 x 140 | 16 | 14 (2-line descriptions) | 4 | 12 |
| 10 length card | 212 x 140 | 16 | 26 | 11 | 0 |
| 11 card | 232 x 176 | 12 to 28 | 28 | 0 | 16 |

- Why: each card was laid out from its own picture; the bottom space follows the number of lines of the description (one line gives 26 to 28px, two lines 14 to 21px).
- Fix: use a common inner padding (for example 16px top and bottom, 16px at the sides) and let the cards grow to fit the text instead of fixing the height; where the card height must stay fixed (to keep the row aligned), centre the text block vertically in the space under the picture.

### 2.7 Icons and pictures inside the cards (medium)

- Sizes: 18px (screen 1, inside a 26px box), 36px (screen 4), 40px (screen 9), 52 to 84px wide marks (screen 8), 68px (screen 3, inside a 76px circle), 124 x 44px beads (screen 10), address bars 160 to 192px wide (screen 11).
- Idle colour: the soft tone on screens 8 to 11; the option's dark colour at 75% opacity on screen 3; a fixed colour per icon on screen 1; the dark colour on screen 4.
- Picked colour: the strong colour on screens 8 to 11, the dark colour at 100% on screen 3, unchanged on screens 1 and 4.
- Why: different pictures at different times (the line-and-fill icons were harmonised in the last session, but their size and idle colour were not).
- Fix: three icon sizes (24, 40, 64px), idle colour the soft tone, picked colour the strong colour, for every card that has an icon.

### 2.8 Small marks inside or on cards (medium)

- Check badge: 24px circle on screen 9 (top-right, in a notch), 22px (32px at 0.7 zoom) on screen 3 pins; screens 8, 10, 11 have none (kept on purpose in the walk-through).
- Dots: the 10px dot on screen 6 cards (a colour key), the two 10px pips on screen 1 (strength), the 10px dots of screen 11 address bars (a lock symbol): same size, three different meanings.
- Counters and badges (the VS circles, "not an age" pill) each have their own size and style.
- Fix: describe the three marks once (check badge, strength pips, colour dot) with their own size and use; the same shape should not carry two meanings.

### 2.9 Chat reply chips (screen 2) (low)

- The chips are pills 44px high with 15px Inter Medium text in olive #7F892E, a 14px icon and no description. Every other card has a 18px Baloo title in dark text.
- Why: screen 2 is a chat, and the chips are the visitor's replies (decision: chat style).
- Fix: none needed unless the chat is to look like the other screens; if so, use the card title style (Baloo 2, 18px) for the chip text.

## 3. Why it happens (root cause)

The inside of each card was drawn in Figma for that card and copied into code with fixed top and side values (position: absolute with typed numbers). There is no shared card part with an inner layout (padding, title, description, icon slot), so every card repeats its own numbers; a change to one card does not reach the others, and a miss like the screen 9 title size goes unnoticed.

## 4. Suggested fix order

1. Set the screen 9 title to 18px (2.1): one line, no risk.
2. Unify the idle and picked text colours (2.2): a few colour values per screen.
3. Set one title and one description line height and one rhythm for stacked cards (2.4, 2.5).
4. Set common inner padding and centre the text block vertically (2.6).
5. Set the icon sizes and the idle and picked icon colours (2.7).
6. Write down the rules for alignment and for the small marks (2.3, 2.8).
7. In the long run: one `OptionCard` part with a picture slot, a title and a description, used by screens 3 to 11, so these values live in one file.

Each step is a code change plus a check of the screens; none was done in this task.

## 5. Status after the walk-through (2026-10-20)

Taken one at a time with the product owner; each change was kept or undone after a look.

| Break | Decision | Result |
|---|---|---|
| 2.1 Screen 9 title size | Changed, kept | 18px like every other card |
| 2.2 Idle text colours | Changed (screens 3 and 5 only), kept | Idle title #4B5036 and idle age/description #6B6F55 on 3 and 5; screens 1 and 4 keep a fixed dark title |
| 2.3 Text alignment | Kept as it is | Stacked cards centred, row cards left aligned |
| 2.4 Line heights | Changed, kept | Titles 28px, descriptions 17px on screens 8 to 11 |
| 2.5 Title to description gap | Changed (1px, the product owner's value), kept | 1px on screens 8 to 11; picture-to-title space not changed |
| 2.6 Side inset | Changed, kept | 16px on both sides of title and description on screens 8 to 11 |
| 2.6 Bottom space | Kept as it is | Titles stay aligned across a row; one-line descriptions leave more space below |
| 2.7 Icon colour | Changed (screen 3), kept | Soft tone idle, dark when picked |
| 2.7 Icon sizes | Kept as it is | Sizes follow the card shape |
| 2.8 Check badge | Changed (screen 3), kept | 24px like screen 9 |
| 2.5 Picture to title space | Kept as it is | Pictures centred in their areas on screens 8 and 11 |
| 2.9 Chat chips (screen 2) | Kept as it is | Chat chips stay in their own style |

Left open: the top padding of the cards (first element) was not changed, the vertical rhythm differs on screens 1, 3, 4, 6 (rows and polaroids), and the card values still live in each file (one shared card part would keep them in one place).
