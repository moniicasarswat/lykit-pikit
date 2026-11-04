# Heuristic evaluation: Lyk it? Pik it!

Date: 2026-10-28. Evaluator: Claude, acting as a visual and UX designer. Build: the working prototype on `main` plus the uncommitted work of that day, running in live mode (Gemini names, real domain lookups). Scope: the whole app: entry, suggestions (with the Filters dialog, note box, shortlist and the question overlay), compare, the privacy page and the 404 page. The question screens are judged here only as a flow, not screen by screen (see `docs/design-continuity-report.md`). Consistency between entry, suggestions and compare is covered in `docs/design-continuity-report-main-screens.md`; this report refers to it instead of repeating it.

## 1. How the evaluation was done

- **Frame:** Nielsen's 10 usability heuristics, plus a visual design review, a quick accessibility check against WCAG 2.1 AA, and a responsive check. The product's own rules were the yardstick where they exist (`docs/03-PRD-humanized.md`, `docs/01-user-flow.md`).
- **What I did in the running app:** typed too little and enough on entry; generated names (twice); opened the Filters dialog, the "Tell us" question, the shortlist and Compare; added a name of my own and watched its scores arrive; opened `/privacy` and a missing page; read the accessibility tree of every main screen; measured elements and positions in the rendered page; resized to 1440 x 900, 1366 x 650, 1024 x 768 and 375 x 812; computed the contrast of every colour pair in use.
- **Evidence labels:** **Observed** = seen or measured in the running app. **Code** = read in the source, not triggered on screen. **Inferred** = my judgement from what was seen.
- **Severity (Nielsen):** 4 catastrophic (fix before launch), 3 major (important to fix), 2 minor (low priority), 1 cosmetic, 0 not a problem.
- **Not covered:** a real microphone (this machine has none, and the browser pane blocks it), a real screen reader, slow or offline networks, the failure and daily-limit states, hover and pressed states of every control, the 11 question screens one by one, and anyone but me using it. Findings about user behaviour are expert judgement, not test results.

## 2. Summary

**Overall:** a distinctive, friendly product with one clear main path (describe, get three names, shortlist, compare) and good feedback while it works. The visual identity is strong. The main risks are not cosmetic: a **privacy page that no longer matches what the app does**, **layouts that break below about 1280px wide**, **text that is too faint to read for many users**, and a few places where the app **goes quiet** (the hidden Generate button, the 15-batch limit, saved suggestions and answers that you can neither see nor remove).

Scores per heuristic (1 = poor, 5 = excellent):

| # | Heuristic | Score | One line |
|---|---|---|---|
| H1 | Visibility of system status | 4 | Strong loading and live announcements; gaps at the minimum length, the batch limit and the long waits |
| H2 | Match with the real world | 3 | Friendly voice, but slang and the word "Extension" get in the way |
| H3 | User control and freedom | 3 | Escape, remove and a close cross exist; no review of answers or suggestions, forced questions |
| H4 | Consistency and standards | 3 | One family, but many small breaks (see the continuity reports) |
| H5 | Error prevention | 3 | Good limits and an off-topic check; the hidden button is silent about why |
| H6 | Recognition rather than recall | 3 | Filters are visible; saved suggestions and answers are not |
| H7 | Flexibility and efficiency | 4 | Enter and Shift+Enter, Escape, voice, "Load more" and "Tell us" |
| H8 | Aesthetic and minimalist design | 4 | Calm and distinctive; the staggered cards cost some scanning |
| H9 | Recover from errors | 3 | Plain, kind messages; one generic line for most failures |
| H10 | Help and documentation | 2 | No help, a placeholder privacy page, an unstyled 404 |

**Findings count:** 27 numbered findings: 1 at severity 4, 10 at severity 3, 13 at severity 2 and 3 at severity 1.

### The ten that matter most

| # | Finding | Sev | Evidence |
|---|---|---|---|
| 1 | The privacy promises are no longer true (F-24) | 4 | Observed + Code |
| 2 | Suggestions page breaks below about 1280px and on a phone (F-14) | 3 | Observed |
| 3 | Small grey text is far below readable contrast (F-18) | 3 | Observed |
| 4 | Generate and Analyze are invisible until 20 characters, with no hint (F-01) | 3 | Observed |
| 5 | At 15 batches "Load more" and "Add suggestion" silently do nothing (F-04) | 3 | Code |
| 6 | Saved suggestions and answers cannot be seen or removed (F-09) | 3 | Observed + Code |
| 7 | Domain free or taken is shown by colour alone on suggestion cards (F-19) | 3 | Observed |
| 8 | Focus is not moved into the question overlay and not given back (F-12) | 3 | Observed |
| 9 | "Your browser processes voice input" is not true in Chrome (F-25) | 3 | Inferred + Code |
| 10 | Waiting 10 to 15 seconds with only a bar and no sense of progress (F-02) | 3 | Observed |

## 3. What works well (keep)

- **One clear path.** The entry screen asks one thing; the suggestions page gives three names at a time; picking, shortlisting and comparing follow in order. Nothing else competes on the first screen.
- **A recognisable look.** Olive accent, soft pastel name colours (one per name, the same on suggestions and compare), a handwritten "perfect" in the heading, rounded Baloo 2 for names. It reads as friendly and not like a form.
- **Feedback while working.** Every main button turns into the same wavy loading bar and cannot be pressed twice; a status line appears after a short delay; domain rows say "Checking" then flip to Free or Taken. Added shortlist names are announced to screen readers ("Sourly added to the shortlist").
- **Accessible structure where it was built.** Compare uses real articles, headings, labelled meters ("Easy to say: 3 of 3") and a labelled form; the Filters dialog has labelled checkboxes; Escape closes the Filters dialog and the Tell us question; the skip of motion for people who ask for reduced motion is handled in about 65 places.
- **Efficient input.** Enter adds a suggestion, Shift+Enter starts a new line; the mic is always there; "Tell us" and "Load more" are one control.
- **Gentle rejection.** Random or off-topic text gets one friendly line and no names (fixed on 2026-10-27, so this is new); the AI's verdict and the local check both work.
- **Honest data.** Domain results come from real registries and are labelled Free or Taken; a domain that cannot be checked says so instead of guessing.
- **Sensible limits.** 10 names on the shortlist with a clear message, duplicates are caught when adding a name, "Pick at least one to continue" on questions.

## 4. Findings by heuristic

Each finding: where it is, what I saw, why it matters, and what I would do. IDs are stable so they can be tracked.

### H1. Visibility of system status

**F-01. The main buttons are invisible until 20 characters, and nothing says so. Severity 3. Observed.**
- Entry: with an empty box, or "bakery" (6 characters), "Generate names" and "Analyze names I already have in mind" are hidden (`visibility: hidden`), not disabled. Nothing says that 20 characters are needed. At 29 characters they appear. Keyboard and screen-reader users never meet them either until then.
- Why it matters: a first-time visitor who types a short but real idea ("sourdough bakery") sees no way forward and no reason. This is the most important screen.
- Do: show both buttons from the start in a disabled state, with a quiet line under the box that changes from "A few more words please" to ready (or a small counter at 15 characters). Keep the hide-and-reveal only if it is a deliberate effect.

**F-02. Long waits have a bar but no sense of progress. Severity 3. Observed.**
- Generating the first names took about 10 to 15 seconds in my runs; scoring a typed-in name on Compare about 12 seconds; a new batch after a filter, suggestion or question about the same. During that time the button shows a bar, a status line may appear, and the cards on screen stay.
- On Compare, a new name's meters and pills are blank grey placeholders for those 12 seconds, and a screen reader hears the labels with no values ("Easy to say, Fit to business, Memorable, Length").
- Why it matters: 10+ seconds is where people think it broke. The bar says "working", not "how long" or "what".
- Do: after about 3 seconds change the line to something that says what is happening ("Reading your description", "Checking domains"), and after 8 seconds add reassurance ("Still working, good names take a moment"). Give the placeholders an accessible "Rating this name" text.

**F-03. A stale message stays on screen while generating. Severity 1. Observed.**
- On entry, "Start a new search to continue" (shown when you arrive without a session) stays above the heading while the first names are being made.
- Do: clear it as soon as the person types or presses a button.

**F-04. At the 15-batch limit the app goes quiet. Severity 3. Code.**
- `loadMore`, the filter trigger and the suggestion trigger return early at 15 batches. "Load more" stays enabled and does nothing; "Add suggestion" saves the note and makes no batch; a filter change changes the filter but no names. No message, no disabled state.
- Why it matters: the person cannot tell the session has ended or what to do next.
- Do: at the limit, disable "Load more" and replace it with a message ("That's all 15 rounds. Shortlist your favourites or start a new search") with a clear "Start over" and "Compare" choice (FR-SESS-1 in `docs/03-PRD-humanized.md` describes the cap).

**F-05. Applying a filter or a suggestion starts a long wait without saying so. Severity 2. Observed.**
- Applying a filter now makes a new batch (decided 2026-10-22). The person who toggles a chip in the Extension menu sees the floating button turn into a loading bar, but nothing says "your filter is making new names".
- Do: a short line under the pill ("New names for your filter") during that wait.

### H2. Match between the system and the real world

**F-06. Slang and jargon in the copy. Severity 2. Observed.**
- "Spill what you're looking for so the names are actually fire", "we understood the assignment", "No side quests", "Drop the vibe of your brand, we'll cook the name". The audience is entrepreneurs, India-first, many with English as a second language. Idioms like these are hard for non-native readers, for translation and for a screen reader to make sense of, and they age quickly.
- The same product says "Something went wrong, try again" for most failures: the voice swings between playful and generic.
- Do: keep one playful line per screen at most, and keep instructions and errors in plain words. This is a brand decision for the product owner; test it with 5 target users.

**F-07. "Extension" is the wrong word. Severity 2. Observed.**
- The visible chip says "Extension"; its screen-reader name is "Domain ending: .in". People say "domain" or "web address ending". The filter row also mixes "Business region", "Business type", "Naming style" with "Extension".
- Do: call it "Domain ending" on screen as well.

**F-08. Length reads as "12 · Long", "6 · Short" without explanation. Severity 1. Observed.**
- On Compare, the Length pill shows the letter count and a word. What "Long" means (compared to what?) is not explained, and the green tint suggests "good" for a value that is neutral.
- Do: show the count ("12 letters") and drop the colour judgement, or add a hint on hover.

### H3. User control and freedom

**F-09. Suggestions and answers you gave cannot be seen or removed. Severity 3. Observed + Code.**
- Typed suggestions are saved but never shown (the note chips are not rendered); answers to questions are stored but there is no "Your answers" chip row. The only way to undo is to find the matching filter. The PRD's own principle says every steering input is visible and removable (`docs/03-PRD-humanized.md`, section on principles, item 3, and FR-NOTE-6).
- Why it matters: the batches get shaped by things the person can no longer see; wrong input cannot be taken back.
- Do: show suggestions and answers as removable chips in the filter row or a small "What I told you" popover; removing one changes the next batch.

**F-10. Questions interrupt and cannot be skipped. Severity 2. Code + Inferred.**
- After three batches a question appears over the page, and "Continue" stays disabled until one answer is given ("Pick at least one to continue"). Only the "Tell us" version has a cross and Escape (added 2026-10-27). This is the decided design (the gate is unskippable), but it is also the biggest break in the person's own pace.
- Do: test it. If people drop here, offer "Not now" on the gate too, or ask once and then only through "Tell us".

**F-11. No explicit way back from Compare to the names. Severity 2. Observed.**
- Compare offers only the logo (goes to the entry screen) and "Generate names" on the add card (goes to a new batch). There is no "Back to names". The browser Back button works, but nothing in the page says so.
- Do: a text link "Back to names" next to the logo row.

### H4. Consistency and standards

**F-12. The question overlay does not manage keyboard focus. Severity 3. Observed.**
- Opening "Tell us" leaves keyboard focus on the page body; focus is not moved into the dialog, and after Escape it is on the body again, not on the "Tell us" button that opened it. The dialog does mark itself modal and the page behind is inert, so this is half done.
- Do: focus the question heading or its first control on open, return focus to the opener on close (the same for the Filters dialog, which also leaves focus on its trigger and has no `aria-modal`).

**F-13. The three main screens drift apart visually. Severity 2 to 3. Observed.**
- See `docs/design-continuity-report-main-screens.md` (15 findings; four fixes were applied on 2026-10-27, the rest skipped or undone by the product owner). Still open there: two chip shapes in one row, two sets of domain colours, eight shadow recipes, round buttons in three sizes, the contrast of grey text.

### H5. Error prevention

**F-14. The suggestions page collides with its own floating controls below about 1280px. Severity 3. Observed.**
- 1440 x 900 and 1366 x 650: fine, nothing overlaps.
- **1024 x 768:** the third card wraps to a second row (y 500 to 838) behind the fixed note box (656 to 724) and the "Tell us / Load more" pill (596 to 632); the third name is hidden behind controls until you scroll, and the note box keeps covering part of it as you scroll.
- **375 x 812 (phone):** the name cards stay 410px wide at x = -17, so they are cut off on both sides; the reasons panels are cut; the note box sits on top of the second card; the shortlist button sits on the note box. The entry screen is fine at this width.
- Why it matters: the PRD asks for usable flows at 360px (`docs/progress.md`, open issue 6), and 1024 to 1280 is a common laptop split-screen width.
- Do: below 1280px stack the three cards in one column with the reasons under each card, make the note box and pill part of the page flow (sticky, not fixed) once the screen is shorter than the content, and check 360px.

**F-15. The 20-character minimum is only enforced by hiding the button. Severity 2. Observed.**
- See F-01; the same cause. There is no message, so an input like 19 characters feels like a bug.

**F-16. Saving a suggestion silently triggers a batch. Severity 2. Observed.**
- Pressing "Add suggestion" or Enter saves the text and starts a new batch in one move. People may expect to add several suggestions first. It is the decided behaviour; it needs a hint ("Adding makes new names") on the button or the first time.

### H6. Recognition rather than recall

**F-17. What shaped the names is not on screen. Severity 3.** Same cause as F-09. Also: the filter chips show the region, business type, endings, styles and length, but not the answers or suggestions; a person returning to the page cannot recall what they told it.

### H7. Flexibility and efficiency of use

Positive (no numbered finding): Enter / Shift+Enter, Escape, the always-on mic, session kept in the tab so a refresh does not lose work. Missing: no keyboard shortcut to pick the highlighted name or to move between batches (the arrows are mouse targets), and no "copy my shortlist" or export. Severity 1.

### H8. Aesthetic and minimalist design

**F-18. Small grey text is far below readable contrast. Severity 3. Observed (measured).**

| Where | Pair | Ratio | Needs |
|---|---|---|---|
| Labels, hints, entry subtitle, reasons text, chip text | `#95987D` on the page `#EEF1F4` | 2.6:1 | 4.5:1 |
| The same on white (reasons, labels in cards) | `#95987D` on `#FFFFFF` | 3.0:1 | 4.5:1 |
| Placeholders (entry, note box) | `#B3B6A3` on white | 2.1:1 | 4.5:1 (guide, not strict for placeholders) |
| Light olive text (entry "Analyze", "Tell us" at rest) | `#8F9A34` on white | 3.1:1 | 4.5:1 |
| Dark olive text (hover, value text) | `#7F892E` on white | 3.8:1 | 4.5:1 |
| White text on the small olive buttons (14px) | `#FFFFFF` on `#8F9A34` | 3.1:1 | 4.5:1 (the 20px bold entry button passes the 3:1 for large text) |
| Taken chip text, suggestions | `#A9B1BC` on `#F3F4F6` | 2.0:1 | 4.5:1 |
| Taken pill text, compare | `#9AA0A6` on `#F0F1F3` | 2.3:1 | 4.5:1 |
| Orange warning ("Spill on your biz...") | `#E8870E` on `#EEF1F4` | 2.3:1 | 4.5:1 |

Passing: dark text (`#3F4636`, `#4B5036` 8.4:1), the name colours on their fills (5.5 to 8.5:1), the Remove link (6.4:1), the error red (4.9:1), the emerald Free chip (5.2:1) and the Compare Free pill (4.7:1).

- Why it matters: the information people most need to compare (why a name was chosen, what is taken) sits in the faintest colours. The product owner decided on 2026-10-05 to keep `#95987D` and not reopen it unless raised; this report raises it.
- Do: one muted grey around `#6B6F55` (about 4.5:1) for all small text; the taken pills around `#6B7280`; darken the olive for small text (`#6B7326` is 5.6:1). Keep the lighter colours for decoration only.

**F-19. Free and taken are told apart by colour alone on suggestion cards. Severity 3. Observed.**
- The suggestion cards show only ".in", ".com", ".shop" in a green or grey chip; the words "Available" and "Taken" are hidden from sighted users. This is open issue 3 in `docs/progress.md` and FR-DOM-4 (text and an icon). About 1 in 12 men cannot tell green from grey reliably, and the taken grey is 2:1.
- Do: add a tick on available chips and a strike or a small "taken" mark on taken ones.

**F-20. The staggered card layout costs scanning time. Severity 2. Inferred + Observed.**
- The three cards sit at different heights (179, 265, 179 at 1440 wide), with reasons panels and chip rows floating at different corners. It is charming and memorable, but a person comparing three names reads in a zig-zag, and the reasons of card 2 sit above its name while the others sit below.
- Do: keep the style and fix the reading order (name, chips, reasons always in the same order and place), or test a straight row against the staggered one.

### H9. Help users recognise, diagnose and recover from errors

**F-21. Most failures say the same thing. Severity 2. Code.**
- "Something went wrong, try again" for a failed batch, a failed score and a failed domain check; only the daily limit gets its own line. It is kind but gives no cause or next step (retry, wait, change the text).
- Do: two or three causes worth naming: no connection, the service is busy, the name could not be rated; keep the retry button.

**F-22. The 404 page is the framework default. Severity 2. Observed.**
- "404 This page could not be found." in black on white: no wordmark, no link home, no styling; the tab title is the app title. A pasted `/compare` or `/suggestions` link without a session is handled well (it goes home with a note), so only a mistyped address reaches this.
- Do: a styled 404 with the logo and a "Start a new search" button.

**F-23. The page titles never change. Severity 2. Observed.**
- Every page, including privacy and 404, has the tab title "Lyk it? Pik it!". People with several tabs, and screen-reader users who hear the title first, cannot tell where they are.
- Do: "Names for your business · Lyk it? Pik it!", "Compare your shortlist · ...", "Privacy · ...".

### H10. Help and documentation

**F-24. The privacy page no longer matches what the app does. Severity 4. Observed + Code.**
- The page and the entry footer say: "We don't train on your data", "What you type stays in this browser tab ... and nothing is stored on a server", "no cookies" and "privacy-friendly analytics". The live build sends the description, suggestions, answers and names to Google's Gemini service, and the server keeps a counter file and a reply cache on disk (`.gemini-usage.json`, `.gemini-cache/`). The earlier decision to move from Anthropic to Gemini recorded this risk (`docs/decisions.md`).
- Whether "we don't train on your data" is true depends on Google's terms for the key in use; as I understand it, free-tier inputs may be used to improve Google's products. **This needs to be checked against the current terms before anyone relies on the sentence.**
- Why it matters: a wrong privacy promise on the very first screen is a trust and a legal risk, and the people using it are describing a business idea they may not have shared.
- Do: write the real policy before launch: name the processor, say what is sent and what is kept and for how long, and match the footer text. Until then, remove the claims that are not true. The page itself says it is a placeholder.

**F-25. "Your browser processes voice input" is not accurate for most browsers. Severity 3. Inferred + Code.**
- The app uses the browser's speech recognition. In Chrome the audio is sent to Google's servers for recognition; "your browser processes" suggests it stays on the device. The note sits under the box on entry. (I could not test the mic itself.)
- Do: "Voice input is handled by your browser's speech service" plus a link to the privacy text, or the plain truth per browser.

**F-26. There is no help at all. Severity 2. Observed.**
- No explanation of what the filters do, what a gate question is for, what "standouts" on Compare mean (the four chips have no visible label), or why names are three at a time. The privacy link is only on the entry screen.
- Do: one-line hints on first use (a small "i" beside Filters, a label "Highlight the best:" before the standout chips) and the privacy link in a footer on every screen.

**F-27. Document structure and landmarks are slightly off. Severity 1. Observed.**
- Compare cards have a header element inside each article that is announced as a "banner" landmark (three extra banners on one page); the question overlay has its own `h1` while the page behind has one too (hidden by inert, fine).
- Do: use a plain div or `role="group"` for the card header.

## 5. Visual design review

**Hierarchy.** On entry the order is clear: wordmark (small, olive), heading (28px), subtitle, box, buttons. On suggestions the name is the hero (Baloo 28px bold on a pastel fill), the three domain chips are second, the reasons third; the controls (filters, pill, note box) are all small and quiet, which is right. On Compare the name drops to 20px and the facts become a grid; the eye goes to the domain rows first because they carry green. **Verdict:** good. The only weak point is that the primary action on suggestions ("Load more") and the thing people actually want to do (pick a name) are two different places, far apart; picking is a small round control on the card edge.

**Layout and spacing.** 48px side and 40px top margins now match across screens (applied 2026-10-27). Vertical rhythm differs: entry is centred; suggestions starts content at 100 to 180px; compare at 148px. Card gaps are 16px on both card screens, which is a good anchor. Breaks below 1280px are covered by F-14.

**Typography.** Two families with clear roles (Baloo 2 for names, headings and the big button; Inter for everything else). Sizes in use: Baloo 20, 22, 28; Inter 12, 13, 14, 16, so five small steps. The 12px reasons text in italic, light grey, is the least readable text in the product (F-18) and it carries the "why". Weight and style signals are mostly sensible; the light italic "domain:" prefix is a nice detail.

**Colour.** The olive plus seven pastel name colours is the strongest part of the identity and is used consistently. Semantic colours (green for free, grey for taken, orange for warning, red for errors) are present but two greens and two greys exist for the same meaning, and the warning orange fails contrast (2.3:1). The olive itself is too light for small text (3.1:1).

**Shape and elevation.** Corners are mostly 16px with 10px chips and 12px small buttons: a clear family. Shadows are heavy under the primary buttons and soft elsewhere; eight recipes in use (see the continuity report). The name cards' shadow is deliberately dramatic and matches the Figma design.

**Imagery and iconography.** Few icons, all simple line icons in the same stroke (mic, arrow, chevron, tick). The wordmark and the logo directions exist as files in `public/logos/` but the screens use plain text. The question screens use a different, more illustrative style by design.

**Motion.** Pop-in of new cards, the travelling bar and the heading's handwriting word give life without blocking; reduced motion is respected. The 300ms hover-open of the "Tell us" pill and the box that grows on hover are delightful but depend on hover, so they do nothing on touch (the box also opens on tap).

**Voice and tone.** Playful and young. It sets the product apart; it also risks excluding or confusing part of the audience (F-06). The error and status copy is plain and kind.

## 6. Accessibility check (quick, WCAG 2.1 AA)

| Area | Result |
|---|---|
| Language and titles | `lang="en"` set; page titles identical on every page (F-23) |
| Headings | One `h1` per screen; compare cards use `h3` under the `h1` with no `h2` (a skipped level); the Tell us overlay adds its own `h1` |
| Landmarks | banner, main, complementary (shortlist), contentinfo present; extra banners inside compare cards (F-27) |
| Names for controls | Buttons and icon buttons have names; the Filters dialog uses real labels; a name card's "Pick X" button names the name |
| Colour contrast | Fails in many places (F-18, F-19 and the table above) |
| Colour as the only signal | Free or taken on suggestion cards (F-19) |
| Keyboard | Most button files define a `focus-visible` ring (read in the source; the Retry button in `CompareScreen.tsx` has none); the text areas show focus through the box growing, not a ring; focus is not moved or returned for the two dialogs (F-12) |
| Live regions | Shortlist additions, loading and domain results are announced (good) |
| Target size | The Naming question's buttons all measured at least 44px; chips and the Remove link are 16 to 30px high (small, a risk on touch) |
| Motion | `prefers-reduced-motion` handled |
| Zoom and reflow | Fails below about 1280px on suggestions (F-14) |
| Not tested | A real screen reader, voice control, high-contrast mode |

## 7. Recommendations in order

**Before any real user sees it (launch risks):**
1. Write the real privacy text and fix the footer and mic note (F-24, F-25).
2. Make suggestions usable below 1280px and at 360px (F-14).
3. Raise the contrast of small text and taken chips; add a non-colour cue for free and taken (F-18, F-19).
4. Show the Generate buttons from the start, with a gentle "a few more words" line (F-01).

**Next:**
5. A clear end state at 15 batches (F-04) and a message for filter-made waits (F-05).
6. Show suggestions and answers as removable chips (F-09, F-17).
7. Focus management for the Filters dialog and the question overlay (F-12).
8. Progress wording after 3 and 8 seconds, and a labelled placeholder on Compare (F-02).
9. A "Back to names" link on Compare, a styled 404, page titles, and a hint for the standout chips (F-11, F-22, F-23, F-26).

**Later / needs a decision:**
10. The playful voice (F-06) and the forced question gate (F-10): test with 5 real users first.
11. The staggered card layout against a straight row (F-20): test.
12. The remaining continuity items (F-13): chips, shadows, round buttons.

## 8. Suggested checks with real users

- Five first-time visitors on entry: do they find the way forward at 8 characters? What do they type?
- Five visitors through to Compare with a think-aloud: do they understand "Extension", the pill, the gate question, the standout chips?
- Two people using only the keyboard and one with a screen reader on the same flow.
- One session on a 1024 to 1280px laptop and one on a phone to confirm F-14.
- Ask what they believe happens to the text they typed (to compare with F-24).

## 9. Where the evidence is

- Entry: `components/EntryScreen.tsx`, `components/SplitCtaButton.tsx`, `components/useVoiceInput.ts`, `lib/descriptionCheck.ts`.
- Suggestions: `components/SuggestionsScreen.tsx`, `components/NameCard.tsx`, `components/FiltersBar.tsx`, `components/SuggestionBox.tsx`, `components/LoadMoreCta.tsx`, `components/ShortlistFloat.tsx`, `components/QuestionFrame.tsx`.
- Compare: `components/CompareScreen.tsx`, `components/CompareCard.tsx`, `components/CompareParts.tsx`, `components/CompareAddCard.tsx`.
- Pages: `app/privacy/page.tsx`, `app/layout.tsx`.
- Earlier reports: `docs/design-continuity-report.md` (question screens), `docs/design-continuity-report-main-screens.md` (main screens).
- Product rules: `docs/03-PRD-humanized.md`, `docs/01-user-flow.md`.
