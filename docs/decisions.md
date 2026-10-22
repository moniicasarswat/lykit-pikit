# Lyk it? Pik it!: Decisions

Last updated: 2026-10-06

This records what was decided and why. The full requirement text is in `docs/03-PRD-humanized.md` and `docs/01-user-flow.md`; IDs in brackets point there. Anything marked "unconfirmed" was not explicitly agreed.

## 0. Name

| Decision | Why |
|---|---|
| The product is called Lyk it? Pik it! (2026-10-17), replacing NameGame | Product owner's choice. Where special symbols cannot be used, write "lykit pikit". For the npm package name, which cannot contain spaces, Claude used `lykit-pikit`. Folder, file and identifier names that carry the old name were left alone (see `docs/progress.md`) |

## 1. Product scope

| Decision | Why |
|---|---|
| Lyk it? Pik it! helps entrepreneurs choose a business name, with domain availability shown alongside | A good name is useless if the domain is gone; founders find that out late |
| Web app, desktop-first, usable on phones | Web app was Claude's recommendation (easiest to ship and iterate), accepted. Desktop-first was the product owner's choice; no reason given |
| India first, global reach, English interface | Product owner's choice |
| MVP checks names and domains only | Product owner's choice; no reason given. The first plan was wider: domains, trademark by region (India, US and EU were picked) and name uniqueness. Trademark was then set aside and uniqueness narrowed to names plus domains |
| Free, anonymous, no accounts, no save or share | Nothing in the MVP needs an account. Freemium was wanted but cannot work without accounts, so it is deferred |
| One limit only: 15 batches per session | Bounds AI cost per session and matches the question slots. A per-device daily cap was offered and declined |

### Ruled out for MVP

- Trademark checks. A single "trademark risk %" was discussed and rejected: there is no ground truth to calibrate it, and a number reads like legal advice. A qualitative band (Low/Medium/High with reasons) was explained as the alternative, then trademark was set aside altogether.
- Any trademark notice in the product (product owner's decision; recorded as a risk in the PRD).
- Social handle checks, business registry checks, web collision checks.
- "Seen in N businesses" word counts. Replaced by general word frequency, labelled "word commonality".
- "Get this domain" button, price comparison, registrar links.
- Domain variant suggestions when a name is taken.
- Terms of Use page and contact address (P6, accepted risk).
- Consent banner. A small "privacy-friendly analytics, no cookies" notice is shown instead (R3). Legal confirmation is not a launch blocker.
- Pre-generating the next batch, because the user may add a note first.
- Guessing the user's country silently from location (D1).
- Acronym and mythological naming styles. (Founder and origin names are supported only as names the user types on question screen 6, not as a style tag. Changed 2026-10-18.)
- A second AI provider as failover (P7).
- A separate information architecture document (skipped on request).

## 2. Screen flow

Source: `docs/01-user-flow.md`.

- Landing offers two choices: "Already have name in mind" and "Generate a name for your business".
- Generate: one description box (text; voice is a "Should", English only, en-IN for Indian visitors and en-US otherwise, O12), then names 3 cards at a time. Reason: asking a lot upfront makes people leave, so ask for one sentence and learn the rest later.
- The describe screen shows three fixed example prompts (O14) and an optional, multi-select "Preferred website ending" picker with an "Other" field (D2, D16). The picker was added because the website-ending question is ranked 7th and would rarely be reached.
- "Business" is read broadly: products, apps, non-profits and projects count. Only clearly unrelated requests are turned away (D18).
- A question appears after batches 3, 6 and 9, and a free-text question after batch 12: "Anything we're missing? Tell us what else matters." (O1). Unskippable, single tap, each with "Not sure".
- Users pick up to 10 names. The 11th is blocked with a "replace a card" option. Compare opens from 2 names.
- Adding several names past the limit adds as many as fit and rejects the rest (D6). Arriving at the workspace with a full shortlist shows a "shortlist is full" prompt (D11). If names are removed on Compare until fewer than 2 remain, Compare stays open (D20).
- Already have a name: enter 1 to 10 names. One name shows domain availability; two or more go to Compare. A short brief adds fit and word commonality.
- Users can move between the two flows in both directions; one shared shortlist and one Compare screen (A7).
- One business description per session (D13).
- One URL per screen, session kept in the browser tab, redirect to landing if there is no session (P5).
- From batch 12 a note shows how many batches remain. After batch 15: "Start a fresh session", which keeps the shortlist and the history of names already shown (A8, P9).

## 3. Name generation

- Seven styles: Descriptive, Compound, Blend, Evocative, Coined, Twisted, Regional. Chosen so batches vary and picks reveal taste.
- Style filter chips are multi-select and stay on until turned off. With several selected, batches mix only those styles (O13).
- Batch 1 shows three different styles. Ignoring cards is a soft signal, never a full rejection.
- Regional names: about 30% for local or national businesses with a known country; none for global. Region means country. India is always Hindi. Only India is enabled at launch; other languages follow native-speaker review (R2). A note asking for regional names overrides the global rule (D17).
- Names are filtered for offensive meanings (including other languages), duplicates and well-known brands. Brand check is an AI check plus a list of about 1,000 brands (R5). A user's own problematic name is flagged, never blocked.
- Notes persist as removable "Your notes" (D7). "Add note" saves without generating; "Add and show more names" does both (P4).
- Notes are capped at 5 of 200 characters each. The product owner gave no preference, so this is Claude's default (D19), not a confirmed choice.
- A style chip that a description edit makes unavailable is deselected automatically (D21).

## 4. Questions

- 11 ranked question screens (11 questions; screen 10, sound and naming rules, was one question with two controls from 2026-10-22), replaced wholesale on 2026-10-18 by the product owner: personality sliders, where the business plays (with the country), audience, the party test, 5-year growth, naming styles (with founder and origin names typed in), competitor contrast, the cocktail party test, emotional icons, sound and naming rules (together), exact-match domain. Each screen has its own control; there is no "Not sure".
- Only 3 ranked slots fit in a session, so the app asks the highest-ranked question the description has not already answered.
- After "Across my country", a one-tap country confirm follows, with the visitor's country pre-selected (D9). It counts as local (D10). "My city or region" was removed on 2026-10-18.
- Answers show as editable chips (D12).
- The pending question is stored in the tab so refresh cannot skip it. Client-side only is accepted (D8).

## 5. Domains

- Real registry lookups (RDAP), no mock data. DNS is a fallback only where testing shows it is reliable; otherwise the suffix is dropped (R6, P1).
- Always check .com, .org, .app, .ai, .shop, plus regional and industry suffixes. Second-level endings such as .co.in count as regional options (O15, R1).
- Chips have two states, available and taken, and are display only.
- Which chips show follows cases A to E in the PRD's Appendix C.
- The AI's ranking decides which names are shown; domain availability never filters or reorders them.
- Risk to test early: registries throttle by IP and Vercel shares IPs. Load test in the domains phase, with a lookup proxy as the fallback plan (P2).

## 6. Compare and scoring

- Rows: domain availability by suffix, length, pronounceability, memorability, fit to business, word commonality. The PRD (FR-CMP-1) also lists a "style" row; Claude added that and it was never confirmed.
- Scores are bands, never percentages, to avoid implying precision.
- Length, pronounceability and memorability are rule-based; fit is scored by AI; word commonality uses an open-licensed English word list (O6).
- Thresholds get tuned from ratings by three people on about 100 names (P10).
- "Check another ending" adds a suffix column for every name (D16).

## 7. Success metrics

- Generate: a session had at least 3 Generated picks at some point, then opened Compare. Names the user typed never count. Counted once per browser tab (D5, D14).
- Already have a name: at least 1 name entered and availability results shown (D15, O8).

## 8. Privacy and abuse

- "We don't train on your data" is stated on the landing page and must be true for every provider.
- Descriptions, notes, answers and names are not stored server-side or logged. Cache keys and IPs are hashed.
- Analytics: Plausible, cookieless, events only, no text (O9).
- Invisible bot check plus a soft per-IP limit: 60 batch requests and 600 domain lookups an hour (D4, O10).
- The cost-per-session cap is set after an internal pilot of about 30 sessions, with a wide safety margin because the sample is small (O11, R4).

## 9. Technical

| Decision | Why |
|---|---|
| Next.js, TypeScript, Tailwind CSS, deployed on Vercel | One codebase for UI and API; typed contracts for several third-party APIs |
| Next 16.3.8 and PostCSS 8.5.28 | The first versions installed (Next 14.2.x) were flagged by `npm audit` |
| PostgreSQL with Prisma deferred; a key-value cache instead | The MVP stores no user data server-side (O5) |
| AI provider: Anthropic Claude, behind a provider interface | Product owner's choice (O2). Exact models unconfirmed |
| Description analysis merged into the first generation call; safety and brand checks merged into one | To reduce the wait for the first names (P3). The 10-second target itself is Claude's proposal, not confirmed |
| AI failure: retry once, then a friendly message | P7 |
| Fonts via `next/font/google`: Baloo 2 for the card name, Inter for chips and reasons | Claude picked Baloo 2 to resemble the lettering in the first reference image, and Inter when building the card in Figma. The product owner's later Figma frames kept both |

The next three are written into the PRD by Claude and were accepted with the PRD as a whole. They were never discussed one by one, so treat them as unconfirmed:

| Item | Reasoning given in the PRD |
|---|---|
| Stateless API; session lives in the browser tab | Follows from "no server-side storage" |
| Style plan, question selection and chip selection as pure functions | So the rules can be unit tested without UI or AI |
| Question set in a config file | Wording and order can change without a release |

The PRD also marks some values "Proposed" (1,000-character description limit, the 10-second and 97% targets). Those are Claude's defaults.

## 10. Name card design

These came from visual iteration on one component between 2026-09-30 and 2026-10-05. Several of them depart from the PRD; `docs/progress.md` lists those as open issues.

| Decision | Note |
|---|---|
| Three-piece card: a header pill with the name, a chips area, a reasons panel | Based on reference images supplied by the product owner |
| Accent colour `#8F9A34` | Sampled from the first reference image |
| Name in Baloo 2 Bold, 24px | 20px and 32px were tried first |
| Style tag removed from the card | Departs from the PRD |
| Select control: moved into the header, resized twice, then removed | Departs from the PRD. Where selection happens now is unconfirmed |
| Reasons: checkmarks instead of bullets, italic, weight 400, colour `#95987D`, tight line height, short one-line phrases | Fails AA contrast |
| Chips: suffix only, no icon, no "Available"/"Taken" text, 6px radius | Departs from the PRD |
| Chips sit on the page with no white box; a dashed line with a small dip joins them to the header | Replaced an earlier white box with a solid pointer |
| Reasons panel has a solid pointer with no shadow of its own | Asked for so the pointer reads as part of the box. Reversed on 2026-10-06: the code now copies the pointer's Figma shadow (0 2 4, black 12%), after the product owner asked for the code to follow the new Figma file. Revert by removing the shadow class on the pointer in `NameCard.tsx` |
| Taken-chip text `#A9B1BC` (2026-10-06) | Copied from the Figma file at the product owner's request to match it. Lighter than the earlier grey-500; about 2:1 on the chip fill |
| Dashed connector drawn as three pieces (2026-10-06) | Figma builds it as line, dip, line, each starting its dash pattern at its right end. The code does the same so the dashes line up |
| Three arrangements: chips above-left, below-right, above-right, with the reasons panel on the opposite corner | Exposed as the `arrangement` prop |
| Chips and connector are one block flush against the header | Follows the Figma component set as edited by the product owner |
| Chips areas and reasons panels realigned horizontally (2026-10-06) | Product owner's edit in the Figma component set, copied into code. The chips area now overhangs the header by 50px in all three arrangements. Vertical positions and everything inside each piece are unchanged |
| Larger text and wider pieces (2026-10-06) | Product owner's second edit in the Figma component set, copied into code: name 24 to 28px, chips 12 to 14px (chip height 27px), reasons 14 to 16px with 16px check icons, chips area 206 to 212px, reasons panel 262 to 276px, chip row centred, connector dip centred in the above-left arrangement and 59px from the left in the other two. This supersedes the sizes listed under "The card is the design language" below and the "Name in Baloo 2 Bold, 24px" row above |
| Card geometry is taken from the Figma component set `NameCard (arrangements)` | How we have worked so far; not stated as a formal rule (unconfirmed) |
| Chips fully opaque | 70% opacity was requested earlier, then dropped to match a later reference (unconfirmed which is wanted) |
| A 0.5x scale of the card | Tried in code and undone. Figma was later rebuilt at full size |
| Cards scaled down so three fit on one row from 1200px wide (2026-10-06) | Product owner's request. First built at 0.8, then changed to 0.86 the same day for the 12px minimum below. The 128px gap is Claude's choice. Applied on the demo page only; the Figma component set stays at full size. A Figma frame, `Name cards (0.86 scale, 1200px)`, mirrors the scaled row using instances |
| No text renders smaller than 12px (2026-10-06) | Product owner's rule. How it is met is Claude's choice: 0.86 is the smallest scale that keeps the 14px reasons at 12px, and the chip text, which is already 12px at full size, is set to 14px in the scaled row so it also renders at 12px. Chip side padding drops from 10px to 8px there so three chips still fit on one line. The name renders at about 20.6px |

### The card is the design language (2026-10-05)

Product owner's instruction: before anything new is designed, the name card is the design language for the rest of Lyk it? Pik it!. New screens use the same type and weights, the same spacing rhythm and the same palette.

No formal system of named tokens is to be extracted from it. One designed element is not enough to systemise, so that would be premature. The two accent variables already in `app/globals.css` stay; no more are added for this.

`components/NameCard.tsx` is the reference, so read values from it rather than from this list. As it stands on 2026-10-05 the card uses:

- Type (sizes updated 2026-10-06): Baloo 2 Bold 28px in white for the name; Inter for everything else, 16px italic weight 400 for reasons and 14px weight 500 for chips.
- Palette: accent `#8F9A34`, page background `#EEF1F4`, white panels, muted olive `#95987D` for reason text, emerald for available and grey for taken.
- Shape and spacing: 16px corners on the header and panel, 6px on chips; 24px panel padding, 12px and 6px gaps; a soft shadow dropped below the header and panel; the dashed accent connector.

The text colour `#95987D` is not to be changed, on the card or on new screens (product owner, 2026-10-05). Claude raised that it is about 2.97:1 on white, below WCAG AA, and suggested a darker olive for text elsewhere; that was declined.

The card has no example of a page heading, plain body text, a text input, a primary button, a link or an error colour. Those are not covered by this decision and get asked about when a screen first needs one.

### Entry screen directions (2026-10-06)

Product owner's request: research Mobbin for the screen that opens the "Generate names" and "I have names" flows (an input field, a mic button, a Generate names button and an "I have my own name" button), and return three structurally different directions in Figma.

| Decision | Note |
|---|---|
| Three directions: A prompt-first, B two doors, C mode tabs | Chosen by Claude from the Mobbin results, each differing in how the two paths relate: one dominant path with a quiet second button (A), two equal paths (B), one box switched by a tab (C). Not yet picked between |
| Mobbin is searched through its connector, not the website | The website returns 403 and needs a sign-in; the connector's `search_screens` worked |
| The 2-in-1 button waits for 20 characters (2026-10-17) | Product owner: it should not appear until the description reaches a minimum of letters, first set at 30 and then reduced to 20 the same day. Claude counted characters of the trimmed text, spaces included. This departs from FR-DESC-1, which says there is no minimum length and that Submit is enabled for any non-empty text. Also means the button never appears for short but valid descriptions, and the screen gives no hint why |
| Smaller input box (2026-10-17) | Product owner: reduce the height and width of the box. Claude chose 600 x 176, from 720 x 208 as drawn in Figma (node 77:591 and the v3 frames), keeping the notch and mic as they were. The Figma frames still show the larger box |
| The mic ring keeps pulsing on hover (2026-10-17) | Product owner: keep the beat animation while hovering. This reverses the earlier request that the ring should not show on the Hovered mic; the ring now shows in Default, Hovered and the pinned Hovered preview, and stops only while listening |
| Voice meter is a trail moving left to right (2026-10-17) | Product owner: instead of bars beating in place, show the voice frequency coming in from the left and travelling right like a train, with made-up levels for now and real-time levels later. Claude chose the speed (first a new level every 80ms, then slowed to every 130ms, 12px apart, after the owner said it was a little fast), the fade at both ends and the "words with pauses" fake signal, and made the levels come from one `getLevel` function so the real microphone can replace it. Revised the same day: it now starts as a blank field, with the first marks entering at the left, because the starting point could not be seen when a trail was already in place |
| No focus outline on the text box (2026-10-17) | Product owner: do not show the green outline box while typing. Removed from the textarea; the caret remains. This weakens the visible keyboard-focus cue for the box (WCAG 2.4.7), against the PRD's AA target; a quieter cue, such as a slightly stronger shadow, could replace it if wanted |
| Domain strip removed from the entry screen (2026-10-17) | Product owner: "remove this", pointing at the "Domains we'll check" row of endings. This also removed the made-up availability results from the screen. Only experiment E1 (the voice meter) is left, plus the hidden 2-in-1 button. The component file is kept, unused |
| Progress path removed from the entry screen (2026-10-17) | Product owner: "remove this", pointing at the Describe, Review names, Compare path above the heading. Experiments E1 (voice meter) and E2 (domain strip) stay. The component file is kept, unused |
| Entry screen v3 built in code, all three experiments together (2026-10-17) | Product owner: "we can go ahead with these designs". Claude read that as all three experiments (the voice meter, the domain strip and the progress path), since they stack, and combined them on one screen rather than asking. The domain results are made up until the Phase 1 lookup exists, the mic note uses the Figma wording instead of FR-DESC-6, and the mic was restyled to the notch design. Unconfirmed that combining all three was meant |
| Entry screen v3: liked layout kept, names removed, new input and mic (2026-10-17) | Product owner liked the centred layout (v2 frame A2, CTA hidden) but not the name chips around it, and asked for the notch-docked input and mic from node 77:591 plus more interactive experiments. Claude chose three experiments (voice meter, domain strip, progress path), kept the hidden button, and kept the note wording from the owner's frame. Nothing chosen yet |
| Entry screen restarted; three new directions in Figma (2026-10-16) | Product owner did not like the coded entry screen (direction A of the first round) and asked to scrap it and research again. Claude kept the code and old frames, and built three new directions (A stage with drifting names, B split with a live preview, C docked composer) on a new Figma page. Both ways of showing the 2-in-1 button are in every direction: faded until the input is valid, or hidden until it is. Claude chose the neutral mic and the interactions. Whether to delete the old screen's code is not decided |
| Direction A (prompt-first) chosen and coded (2026-10-14) | Product owner: "I liked the first screen so lets start creating that". This also settles the earlier open point that the input and mic sit on the entry screen, which departs from FR-LAND-1 (exactly two choices) and FR-DESC-1 (separate describe screen); the PRD has not been edited. The old card demo page moved from `/` to `/cards` so the entry screen could be the home page (Claude's choice); the route was renamed `/demo` on 2026-10-15 at the product owner's request, since it also shows the mic button |
| Designed on desktop at 1280 x 720 only | The PRD is desktop-first, and FR-LAND-1 sets 1280 x 720 as the no-scroll size. No mobile frames |
| Input and mic placed on the entry screen | Departs from FR-LAND-1 and FR-DESC-1; unconfirmed |
| Example prompts live in the input placeholder, cycling every 7 seconds (2026-10-14) | Product owner's review of the Figma screens, replacing the "Not sure where to start? Try one of these" chips. Departs from FR-DESC-2 (tappable chips that fill the box and disappear once there is text); the three sentences are unchanged. The 0.5s dissolve between them is Claude's choice. The "Tell us about your business" prompt text (FR-DESC-1) no longer appears on the screens; the headline now carries that job. Unconfirmed |
| Interactive motion built as prototype states, not keyframe animation (2026-10-14) | Product owner asked for interactive motion that matches the UI. Claude chose hover and press states on the two buttons (the card's dark olive `#6C7527` on hover, a deeper shadow on hover and a shallower one on press), a mic that pulses while listening, and the 7-second placeholder. Choices of effect are Claude's |
| Hovered mic button back to the darker olive (2026-10-15) | The product owner asked for the Figma-style white hover (node 39:232 in `PA-pro-Project-1`: white circle, 1.75px `#B8BE81` edge, olive icon) and then asked to undo it. Hovered is again the darker olive `#6C7527` with a white icon and no ring |
| 2-in-1 button built from Figma nodes 42:260 and 42:261 (2026-10-15) | Claude first guessed the third state (hovering Generate names) as the primary hover with a deeper shadow; the product owner then sent the real frame: darker olive, same shadow. The olive button sits above the pill edge, not under it. Slide timing 0.3s is Claude's choice. Not yet placed on any screen |
| 2-in-1 button text and width: tried and undone (2026-10-16) | Product owner asked for the open label "Analyze names I thought of" with a narrower pill (327px), then asked to undo it. The button is back to "Analyze names I already have in mind" at 404px, as in the Figma frames |
| CTA button component (2026-10-15) | Product owner asked for a CTA button component. Claude read that as the primary and secondary buttons already on the entry screen, in one component with four states (default, hovered, pressed, disabled). No loading state, no sizes. Unconfirmed that this is the intended scope |
| Mic icon morphs into the listening bars on tap (2026-10-15) | Product owner: the joined strokes of the mic icon turn into the three vertical bars of Listening. Claude's choices, made without asking: capsule becomes the centre bar, arc ends become the side bars, stem fades; 0.5s ease in and out; reverses when listening stops. Revised the same day after the product owner said it felt linear: now 0.65s, arcs unbend along curves and the parts are staggered |
| Mic button restyled (2026-10-15); the third state is named "Listening", not "While recording" (product owner) | Product owner: the filled olive "while recording" button becomes the Default, and while recording the mic icon is replaced by three vertical bars with randomly changing heights, to mimic voice frequency. The pulsing ring was then moved from recording to Default (same day, product owner), so recording has bars only and The ring's line now thickens as it moves out and each cycle has a 2 second pause (product owner, 2026-10-15; Claude chose 4px as the final weight). Only Default pulses (the ring was removed from Hovered the same day, and its line weight was set to the mic icon's 1.75px). Claude's choices: made Hovered the darker olive, and drove the bars with random numbers instead of the real audio level |
| Voice stays on the browser's built-in speech recognition (2026-10-14) | Product owner's choice after Claude laid out the alternatives (own paid speech service, on-device model). Keeps FR-DESC-3 to FR-DESC-6 as written, including the note "Voice input is processed by your browser's speech service." Voice remains a Should (P8). Own speech service and on-device recognition are not planned |

## 11. How we work

- Order of documents: user flow, then PRD. The humanized PRD (`03`) replaced `02` as the main one.
- Build phases: the product owner asked Claude to decide the split. Claude proposed seven phases ordered by risk, domains first and then generation (`docs/04-build-phases.md`). The plan was not explicitly approved; work moved straight to the name card. Unconfirmed.
- The product owner prefers decisions asked one at a time, and wanted to be asked before the PRD was written.
- "Teaching approach" was listed in the request for this file. Nothing of that kind was discussed in this project.

| Handwritten word in the heading (2026-10-16) | Nanum Pen Script is a third font, used only for the word "perfect" in the entry heading, at the product owner's request. It is an exception to the Baloo 2 / Inter typography rule. |

| Darker olive shade changed (2026-10-16) | Product owner asked for the pressed Primary button to use `#7F892E` (was `#6C7527`). `--namegame-accent-dark` is one shared value, so hovered and pressed buttons, the 2-in-1 button's Generate and edge, and the secondary button text all follow. Earlier notes above that mention `#6C7527` describe the old value. |

| Footer privacy line reworded (2026-10-16) | Product owner changed the entry footer to "When it comes to your data, we understood the assignment. No training, no cookies, just pure privacy." The Privacy link stays. This departs from the wording in FR-LAND-2 and FR-LAND-3 in `03-PRD-humanized.md`; the PRD was not edited. It no longer says analytics are used. |

| Name suggestions screen drawn at 1728px (2026-10-16) | Three cards at the 0.86 scale (minimum 12px text) need about 1270px, so layouts with a side panel or rail need a wider frame than 1440px. Claude's choice. |
| Picked state drawn outside the card component (2026-10-16) | The product owner asked for the existing name card component only. It has no select control, so the directions mark picked cards with an olive ring and check badge placed over the instance. FR-CARD-1 and FR-CARD-2 still need a real select button and a style tag in the card itself. |
| Filter chips show a category label and value (2026-10-16) | Chips read "Business type · Bakery", "Naming style · Evocative", "Domain ending · .in" and so on, with a remove icon, plus a dashed "Add filter" chip. Categories are Claude's choice; the PRD defines style chips (FR-STY-2) and the ending selector. |

| Name card follows the edited Figma component (2026-10-16) | The product owner edited the card in Figma; `components/NameCard.tsx` was updated to match its sizes and offsets. The domain chip and check styles were unchanged. The demo page still scales cards to 0.86 above 1200px; the smaller card may no longer need it. |

| Suggestions page built from the Figma stage frame (2026-10-16) | The product owner asked for the page and drawer from Figma nodes `87:884` and `118:1845`. Claude's choices: the note buttons from FR-NOTE-1 appear only after typing; notes show as chips in the filter row; a count and chevron on the closed drawer's edge tab; sample names and domain results until generation and lookups exist; "Generate names" on the entry screen now navigates to `/suggestions`. |

| Mic always visible (2026-10-16) | FR-DESC-3 says the mic only appears where the browser has speech recognition. The product owner asked for the mic to show in every browser; in a browser without speech recognition, tapping it says voice input is not available. PRD not edited. |
| "Add and show more names" removed (2026-10-17) | FR-NOTE-1 and decision P4 give the note box two buttons: "Add note" and "Add and show more names". The product owner asked to remove the second one from the suggestions page note box, so only "Add note" (and "Add suggestion") remain. PRD not edited. |
| "Add note" removed (2026-10-17) | FR-NOTE-1 and P4 give the note box an "Add note" button. The product owner asked to remove it too, so the box has only "Add suggestion". Notes can no longer be created from the page, so FR-NOTE-2 to FR-NOTE-5 (note chips, limit of 5) have no way in for now. PRD not edited. |
| Card looks added to the PRD (2026-10-17) | The product owner asked for the rule that picks a card's colour and font from the business and the name to go into the PRD. Added to 03-PRD-humanized.md: FR-GEN-15 (the AI returns a look id), FR-CARD-5 to FR-CARD-8 (domain name label, the look, one name one look, readability), a prompt rule in 8.2, a data note in 10.5, decision P11 and Appendix F (a closed list of seven looks with fills, text colours and faces, the rule for choosing, the worked examples and the fallback). This goes beyond the earlier PRD, which had no card styling. The looks and the fallback match the built code (components/nameLooks.ts). 02-PRD.md was not edited. |
| Two ranked questions removed (2026-10-18) | Product owner: "remove first and third questions from list". "Who's your crowd?" and "Pick a name length" are gone, leaving 11 questions. Audience is still inferred (FR-ANA-2 no longer lists it as closing a question) and length stays a filter. Recorded as P12 in the PRD. 02-PRD.md and the PDFs were left as they are |
| Question set replaced (2026-10-18) | Product owner supplied a new list in priority order and said to remove all previous questions. This supersedes the earlier removal of two questions. Side effects, all recorded in PRD P12 and Appendix A.2: the country question and its country confirm are gone (O-Q1), "Not sure" is replaced by a neutral pass (O-Q4), "Founder or origin" clashes with founder names being out of MVP (O-Q2), and the logo text style needs a rule (O-Q3). The old audience, length and website-ending questions no longer exist as questions; screen 11 takes over the preferred suffix |
| Question set follow-ups (2026-10-18) | Product owner answers: (1) Founder or origin comes back, with a text box to type founder and origin names; (2) the country question returns as screen 4 in the same design as the others, with a country selector for local and national answers; (3) no "Not sure" anywhere, so every screen must be answered and Continue stays disabled until it is. Open: with only three ranked slots, screen 4 is reached only after batch 9 (PRD O-Q1); logo text style screen needs a rule (O-Q3) |
| Logo text style question removed; country moved to screen 2 (2026-10-18) | Product owner: "remove that Logo text style question", and "will not keep country question 4th, but instead of 1st will ask at 2nd screen". Screen 2 is the country question, so a typical session (screens 1 to 3) now hears about the country after batch 6 and Regional names start from batch 7. Closes PRD O-Q1 and O-Q3 |
| Inferred questions move to the end instead of closing (2026-10-18) | Product owner: "instead of closing the question move them to last in priority list". A screen the description already answers (scope and country, audience, preferred ending) is asked last with the inferred answer pre-selected, instead of being dropped. Replaces the closing rule in FR-ANA-2 and FR-Q-2 |
| Notes also move questions to the end (2026-10-18) | Product owner: "similarly if we get answer for any question from suggestion note will move it to last priority". A note that clearly answers any question screen moves it to the end with the answer pre-selected, same as the description (new FR-NOTE-6). Unlike the description, notes can move any screen. The "clear match" test and the screens notes can answer are Claude's reading, to confirm |
| Changed filters also move questions to the end (2026-10-18) | Product owner: "if user edits default set filters will treat them as answer and again move that question to last priority". New FR-STY-5. Pairs (Claude's reading, to confirm): style chips to screen 6, region filter to screen 2, name length filter to screen 10A, extension filter to screen 11; the business type filter answers nothing. The region, business type, name length and extension filters are in the built Filters bar but not in the PRD yet (see earlier departures) |
| Answers stay live (2026-10-18) | Product owner: "keep on updating answer if user changes filter or changes suggestions". New FR-NOTE-7: every filter, note or description change updates the stored answer and chip; the latest user input wins; removing the source clears the answer unless the user answered in the gate. The conflict rule (latest input wins, derived text never overwrites a later manual answer) is Claude's reading, to confirm |
| Question 1 is direction F, versus cards (2026-10-18) | Product owner linked the F frame (165:2950, edited with line icons and a VS chip in the hint) and asked for it to be coded as an overlay. Departures from the old PRD text: five bipolar sliders became five tap match-ups with no default answer (PRD Appendix A, FR-Q-3 updated). Claude's calls: a third tap on a side clears it; tapping VS (a bit of both) is its own answer; the frame's wordmark is left out of the overlay because the blurred page behind already has one; the enabled button uses the Figma sizes (Baloo 2 Bold 18, radius 20) rather than CtaButton; the /questions review page starts from the three-picked sample in the Figma frame while the product starts with nothing picked |
| Question screens end in a "More" + "Continue" button (2026-10-18) | Product owner: once every answer is made, the button becomes a two-in-one with "Continue" as the primary and "more" as the secondary, which opens to "More questions please!". Claude's calls: the secondary sits on the left, as in the entry and suggestions two-in-one buttons; the label is "More" with a capital; what "More questions please!" does is not decided (it may open the next unanswered screen straight away, which would go against the gate slots in FR-Q-1), so it is not wired yet |
| "My city or region" removed from screen 2 (2026-10-18) | The product owner asked why picking "My city or region" showed no state picker. The PRD only has a country selector (FR-Q-6), so Claude asked whether to add a state dropdown. Answer: "remove option to select my region". Screen 2 now has two answers, "Across my country" and "Worldwide" (read as removing the "My city or region" answer; to confirm). No state, region or city picker. A business that names a city is still local through its country. Figma question2 section rebuilt with 3 states per direction. PRD (FR-Q-6, FR-Q-7, Appendix A), user flow (QG2, D9, D10), the skill and build phases updated |
| Question 2 is direction F, chat quick replies (2026-10-18) | Product owner picked frame 177:292 ("lets go with this design" with that frame selected in Figma). Claude's calls in code: tapping your own bubble clears the answer so it can be changed; the country list is a short placeholder (8 countries) with the visitor's country (India for now) first and tagged "Suggested for you"; India's flag is drawn and other countries show a code badge because Windows has no flag emoji; the /questions review page opens on question 2 and has a switch to question 1 |
| Question 6 is direction N, the mocktail glass (2026-10-19) | Product owner picked frame 268:140 after proposing the idea themselves: an empty glass in the centre that fills with the picked styles colours, and one topping per style. PRD Appendix A row 6 calls the control "cards": the five style cards stay (up to 2, Founder or origin opens the names box), and the glass is added as feedback. Product owner decisions: two picks blend smoothly (no white line); blue style = blueberries on a pick, purple style = purple straw (their own blueberry drawing and bigger citrus slice). Claude calls: toppings Evocative mint sprig, Invented paper umbrella, Lexical citrus slice; first pick is the bottom layer and the left topping, second pick the top layer and right topping; brighter "juice" colours for the liquid; a mix label ("Evocative + Founder or origin") and "n of 2 picked" under the glass; the typed founder and origin names are passed on as free text and never logged. Not wired to the real flow. |
| Question 7 is direction V8, knob with two frequency lines (2026-10-20) | Product owner picked the knob, then asked for a 360 x 120px box with two lines on one baseline and one scale (competitors and your business): at 1 nearly the same rhythm, at 5 a different wavelength and swing, not a distorted look. They edited the frame (box on top, small knob below, end texts either side) and shortened the left description to "We want to look like part of this industry" (the PRD, Appendix A row 7, says "we want to look like we belong in this industry"; the PRD is not changed). Claude calls: the slider starts at 3 and Continue is always on; a 3 is sent as no lean by the caller; values 2 and 4 are interpolated between the drawn 1, 3 and 5; the knob also works by drag, number press and arrow keys; copy added: the subtitle "Pick a point on the scale." and the legend "Competitors" and "Your business". Not wired to the real flow. |
| Question 8 is direction D, bubble cards (2026-10-20) | Product owner mixed their favourites from the three directions (A speech bubbles over a crowd and B spotlight cards): four speech bubbles that are the cards, each with one abstract mark, a tail pointing at a person in a faint crowd, the two people close together and centred under the bubble; marks scaled to half and the bubbles shortened to fit; they shortened the Vibe text to "Don’t know what it is, but it sounds cool and exclusive" (the PRD, Appendix A row 8, says "they do not know what it is, but it sounds cool and exclusive"; the PRD is not changed). Claude calls: the control stays a radio group (one answer, no clearing by tapping again, arrow keys) although the PRD wording is radio buttons and the look is bubbles; the subtitle "Pick one."; Continue is off until one is picked. Not wired to the real flow. |
| Question 8 follows the edited Figma frame G (2026-10-20) | Product owner edited the single-icon version (frame 324:89): icons only, bubbles 200px wide, Vibe text now "Don’t know what it is, but it sounds cool" (PRD Appendix A row 8 says "...and exclusive"; PRD not changed). Picked state is Claude's reading of D (no picked frame for G). |
| Question 9 is direction A, icon tiles (2026-10-20) | Product owner picked A from three directions (tiles, numbered circles, a tray) and set the tile size (150 x 140) and the check (a filled badge in the feeling's colour with a white check, in a corner notch as on the name cards). Departures from the PRD (Appendix A row 9), for confirmation: the icons are drawn flat vector icons, not emoji (a light bulb stands for the brain); each feeling is named with its first PRD word with the rest as keywords; seven feeling colours were added; the subtitle "Pick up to 3." / "Picked 2 of 3." is Claude's wording; the control is a group of toggle buttons (aria-pressed) with a limit of 3 and at least 1. Not wired to the real flow. |
| Question 10 is B with lever switches (2026-10-20) | Product owner combined B (bead cards for the length) with the lever switches of G for the rules and set the sizes in Figma (336:455). Departures from the PRD (Appendix A rows 10A, 10B), for confirmation: 10A is a radio group of cards, not a segmented control; 10B switches are lever switches (role switch), which is still two toggle switches; the subtitle "Pick one." and the hints ("1 to 2 syllables", "3+ syllables", "Any length") are Claude's wording; Continue is off until 10A is picked, and the switches start off. Not wired to the real flow. |
| Question 11 is direction A, address bars (2026-10-20) | Product owner picked A (address bars) of three directions (address bars, padlocks, rows) and wanted a colour for each option, as on the earlier questions. Departures and calls, for confirmation: "yourname" is a stand-in in the bars (a real-looking sample name was tried and undone); the hints ("We must have the exact .com", "Modifiers are fine", "Open to modern extensions") are short versions of the PRD options; the subtitle "Pick one." and the colours (blue, amber, green) are Claude's; a card stays picked until another is picked; Continue is off until one is picked. Not wired to the real flow. |

| Batches are a slide-out carousel; dots equal batches so far (2026-10-20) | Product owner's rule for the suggestions screen. Whenever new cards load (Load more / Show more names, adding a suggestion, applying a filter, answering a gate question), the older cards slide out to the left and the newer batch slides in; the cards are not refreshed in place. The carousel dots equal the number of batches loaded so far (not a fixed 15), and the very first batch shows no dots (dots appear from batch 2). Replaces the 15 fixed dots built earlier in components/BatchDots.tsx. Source: product owner's message, 2026-10-20; PRD (03) and user flow (01) updated; not built yet. |

| Floating arrows move between loaded batches (2026-10-20) | Product owner asked for two floating arrow buttons to move the slides back and forth. Built as white round buttons with an olive chevron at the left and right edges, shown from the second batch, with the unavailable direction dimmed. Not in the PRD or user flow yet: add to FR-SESS-6 and B9 once the product owner keeps it. |

| Compare screen is the all-info card grid (2026-10-21) | Product owner picked the card layout (Figma node 404:89, a 3-column grid of cards) with every fact on the card, so no accordion or detail view: three domains with Free or Taken, three meters, length, word commonality, Generated or Yours, Remove, and a Check another ending button. A Standouts strip above lights up the names that lead a measure. Departures from the PRD for confirmation: meters and standouts (the PRD shows bands and never ranks, FR-CMP-3), the header actions and Endings toolbar left out, check another ending shown on each card (FR-CMP-5 adds it for every name), Remove as a text link. Built at /compare; components shown on /demo. |


| Question 3 generations are defined by birth year, ages follow the year (2026-10-22) | Product owner asked that the polaroid age ranges keep updating every year, calculated from the standard birth years: Boomers 1946-1964, Gen X 1965-1980, Millennials 1981-1996, Gen Z 1997-2012 (also Gen Alpha 2013-2024 and Gen Beta 2025-2039; a generation shows only while some of its ages fall in 11 to 80, product owner's rule of 2026-10-22, and the card shows its true age range, with "Under N" when its youngest members are under 11: Gen Alpha reads "Under 14" in 2026, Gen Beta appears in 2036, the Boomers drop out in 2045). Age range = (year - last birth year) to (year - first birth year): in 2026 Boomers 62 to 80, Gen X 46 to 61, Millennials 30 to 45, Gen Z 14 to 29; in 2028 Gen Z reads 16 to 31. This replaces the PRD age bands (under 25, 25 to 40, 41 to 55, 55+), which also overlapped at 55. PRD row 3 and the skill are updated; the question-set PDF and the Figma question 3 frame still show the old ages. Gen Z now includes teenagers from 14, so whether a business audience of 14 to 17 year olds is wanted is not decided in the docs. |
| The screens run as one prototype on a session kept in the tab (2026-10-22) | Product owner approved the plan to connect Entry, Suggestions, Compare and the question screens. State: one session store (lib/session, PRD 10.5 trimmed) mirrored to sessionStorage, so a refresh restores it (FR-SESS-4) and a link with no session returns to / with 'Start a new search to continue' (FR-NAV-2). Data: one record per name in lib/types, made-up names, domains and pointers in lib/mock (the same for a name on every screen), stub NameProvider and DomainProvider in lib/providers. Routes keep the names /suggestions and /compare (the PRD says /workspace). |
| The own-name flow goes straight to Compare, after a description (2026-10-22) | The own-name button opens an empty /compare whose Add a name card is the entry field (no names-list screen, FR-HAVE-1 not built). The product owner kept the 2-in-1 button hidden until 20 characters, so both paths need a description first: they want the comparison and the quality pointers read against the business description. Every added name, even the first, shows all pointers. |
| The question gate runs after batch 3, 6 and 9 with the next unanswered question (2026-10-22) | Load more at those batches opens one question over the page; Continue stores the answer and shows the batch; 'More questions please' asks the next unanswered question. The pending gate is kept in the session so a refresh or Back and Forward returns to it (FR-NAV-3). After batch 12 the PRD asks the descriptive question, which has no built screen, so no gate shows there yet. Answers are stored and change nothing. |
| No separate "Analysing" screen: the wait happens on the entry page (2026-10-22) | Product owner chose, for the first batch, to stay on the entry page: the Generate side of the button loads, the box and mic lock, and "Reading your description" shows as a line under the button after about 300 ms (docs/01-user-flow.md G4 and docs/03-PRD-humanized.md section 12.1 listed it as a screen). The names page opens already filled. |
| Names first, domain results after (2026-10-22) | Product owner chose the PRD's FR-CARD-3 behaviour: a batch's cards appear at once with "Checking domains" and no chips, each card's chips appear when its own check ends, and a card can be picked meanwhile. A check that fails or runs past 8 seconds shows "Couldn't check domains" with a retry for that card only (FR-CARD-4). |
| Loading is a state of the buttons (2026-10-22) | Not a separate component: the `loading` state of the CTA button, the 2-in-1 button, Load more and the question button is a disabled-looking button with a wavy bar at 94 px per second on every width. On a 2-in-1 button only the pressed side loads and the other stays live (the entry page locks it too). |
| A new batch pops out instead of sliding in (2026-10-22) | Product owner asked that the older cards keep sliding out to the left while the new batch pops out of the background. The arrows between batches already loaded still slide. |
| Questions asked in turns by category, shifted ones last; renumbered per category (2026-10-22) | Product owner: the 11 questions are split by what they extract into A the business and its market (A1 where it plays, A2 audience, A3 5 years), B brand personality and feeling (B1 spectrums, B2 party person, B3 feelings), C the name itself (C1 naming styles, C2 competitors, C3 cocktail test, C4 sound and naming rules, C5 exact-match .com), numbered from 1 in each category (old numbers: 2, 3, 5 / 1, 4, 9 / 6, 7, 8, 10, 11). Each gate asks one question, in turns: the top-priority question of A, then B, then C, then A again; inside a category by number; a category with nothing left is skipped. A question already answered by the description, a note, a changed filter or the ending selector is shifted: it goes to the end of its own category and is not asked while any other unanswered question is left in any category; then the shifted ones are asked in the same turns. Replaces the rule "the first unanswered screen in number order, inferred ones moved to the end" (FR-Q-2, FR-ANA-2). The stored answers keep the old number as their key. |
| At most two questions at a time (2026-10-22) | Product owner: whenever a question overlay opens, from a gate or from "Tell us more about your business", at most two questions are asked in a row. The second has a single "Continue" button instead of the two-in-one "Ask more | Continue" (so does a first question when none is left). A new gate or a new tap on Tell us starts a new count. The limit applies to both. |
| Tell us goes after two questions in a batch (2026-10-22) | Product owner: once two questions have been asked through "Tell us more about your business" for a batch, that button is removed and the floating CTA is a normal "Load more" button until the next batch. Gate questions do not count. |
| Filters and suggestions load a batch; the next question comes 3 batches after (2026-10-22) | Product owner: applying a filter and adding a suggestion each load a new batch, and the next question is asked 3 batches after it (the batch made by the filter or suggestion is the starting point and does not count). Replaces the fixed batch numbers 3, 6, 9 (which still hold when no filter or suggestion is used). Departures from the PRD: FR-STY-2 said a chip does not generate (a chip still does nothing until Apply); FR-NOTE-1's two buttons (Add note, Add and show more names) are one button, Add suggestion, that saves and loads. The mock name provider ignores filters and notes, so only the timing is real. |
| No note chips (2026-10-22) | Product owner: a suggestion added in the note box is saved but not shown as a chip; note chips are not required. So a note cannot be removed, and the cap of five notes (FR-NOTE-3, D19) is dropped; only the 200-character limit stays. PRD FR-NOTE-2, FR-NOTE-3, the user flow (section 4, D7) and the skill are updated. |
| Added names look different from generated ones (2026-10-22) | Product owner: a name the user adds is set in Baloo 2 only, in a colour picked at random for the name (kept the same everywhere); a generated name keeps a face and colour decided from the name. Changes FR-CARD-7 (it said typed names get a look the same way). |
| No status line while generating (2026-10-22) | Product owner: no "Reading your description" line on the entry page and no "Making your next names" line on the names page; the pressed button's loading look is the only sign. Changes the line added with the Analysing decision (the wait stays on the entry page, shown only as the button's loading state). Error lines stay. |
| No screen transitions (2026-10-22) | Product owner asked for the screen transition animations (entry screen to names page and back) to be removed after they were built; pages change at once. |
