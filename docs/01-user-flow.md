# Lyk it? Pik it!: User Flow

Version 0.3 (second review applied). This document maps every path a user can take through the Lyk it? Pik it! MVP. It is the first of three deliverables: user flow, information architecture, PRD.

**What changed in 0.3:** four mistakes fixed, nine loopholes decided, four smaller defaults set, and a known-risks section added (section 15 and 17).

## 1. Scope and conventions

**Product:** a desktop-first web app that helps entrepreneurs choose a business name. India first, global reach.

**In MVP:** name generation, domain availability checks, comparison, style filters, a fixed question set.
**Not in MVP:** trademark checks, social handle checks, business registry checks, accounts, saving, sharing, prices, registrar links, payments.

**Personas**
- **Clueless Founder:** has no name ideas and needs inspiration. Enters through "Generate a name".
- **Validator Founder:** already has 1 to 10 candidate names and wants them checked and compared. Enters through "Already have name in mind".

**Conventions**
- Step IDs use a prefix per flow: E (entry), G (describe), B (batch workspace), QG (question gate), P (picks), C (compare), N (name in mind), X (bridge), S (session end).
- "Ranked question A1 to C5" always means the screens in the fixed question set (PRD Appendix A); C4 (sound and naming rules) has two controls (length and naming rules) but is one question. It never refers to step IDs.
- In this document **region means country**.
- Items marked **[A#]** are assumptions collected in section 16. Items marked **[D#]** are decisions, listed in section 15.

## 2. Flow index

| Flow | Purpose |
|---|---|
| 4. Entry | Landing page and choosing a path |
| 5. Describe your business | Text or voice description |
| 6. Batch workspace | The core loop of 3-card batches |
| 7. Question gate | Ranked and descriptive questions |
| 8. Picking and the 10-pick limit | Shortlist rules |
| 9. Compare | Side-by-side comparison of names |
| 10. Already have a name | Single-name and multi-name paths |
| 11. Jumping between flows | Bridge in both directions |
| 12. Session cap and restart | What happens at batch 15 |
| 13. Errors, empty and edge states | Everything that can go wrong |
| 14. Funnel and event map | What is tracked and the success metrics |
| 15. Decisions | Choices made during review |
| 16. Assumptions to confirm | Defaults still awaiting confirmation |
| 17. Known risks to test early | Technical and data risks |

## 3. Overview

```mermaid
flowchart TD
  L["E1 Landing page"] --> A["Generate a name for your business"]
  L --> B["Already have name in mind"]
  A --> D["G Describe business: text or voice"]
  D --> W["B Batch workspace: 3 names per batch"]
  W --> Q["QG Question gate after batches 3, 6, 9, 12"]
  Q --> W
  W --> C["C Compare 2 to 10 names"]
  C --> W
  B --> N["N Enter 1 to 10 names"]
  N --> S1["N Single name: domain availability"]
  N --> C
  S1 --> Br["N Add brief: fit and word commonality"]
  C --> Br
  Br --> C
  W --> N
  N --> W
  N --> X["X Generate similar names"]
  X --> D
  W --> E2["S Session cap at batch 15"]
  E2 --> D
```

## 4. Entry

| Step | Screen | What happens |
|---|---|---|
| E1 | Landing | The user sees two choices: **"Already have name in mind"** and **"Generate a name for your business"**. A short privacy line states "We don't train on your data". |
| E2 | Landing | The user picks one choice. Generate goes to G1. Already have a name goes to N1. |

No sign-in, no cookie wall beyond what is legally required, and no upfront questions. The aim is a first action within seconds. An invisible bot check runs in the background **[D4]**.

## 5. Describe your business (Generate path)

| Step | Screen | What happens |
|---|---|---|
| G1 | Describe | A single text box with the prompt "Tell us about your business". Below it are 2 to 3 clickable example prompts. A microphone button sits beside the box. Next to the box is an optional, **multi-select "Preferred website ending"** selector (.com, .in, .ai, .app, .shop, and **Other**, which opens a small text field for one more ending, checked against the real list of suffixes) **[D2][D16]**. There is no minimum length. |
| G2 | Describe | **Text:** the user types or taps an example, which fills the box. **Voice:** the user taps the microphone, grants permission, speaks (English only), and the transcript is appended to the same text box, editable. |
| G3 | Describe | The submit button is disabled while the box is empty. On submit the user moves to G4. |
| G4 | Describe | The wait happens on the Describe screen, not on a screen of its own (2026-10-22): "Generate names" shows its loading state, the box and microphone lock, and after about 300 ms a line under the button reads "Reading your description". When batch 1 is ready the workspace opens already filled. The AI step:  The AI infers country, whether the business is local, national or global, industry, audience, tone and any preferred domain suffix from the text. Where it is confident, what it infers moves the matching question screens (scope and country, audience, preferred ending) to the end of the priority list with the inferred answer pre-selected, so other questions are asked first (see QG1). If the user set the preferred ending selector, that value wins over inference. |
| G5 | Workspace | Batch 1 appears. Continue at B1. |

Rules
- There is **one business description per session**. A brief added later in the "already have a name" flow is the same field, and adding or editing it replaces the earlier text **[D13]**.
- If the browser has no speech recognition, the microphone button is hidden. If the mic permission is denied, a short message says so and the text box still works.
- Text in another language is accepted on a best-effort basis **[A10]**. Voice is English only.
- The description is read broadly: anything that needs a name (startups, shops, products, apps, brands, non-profits, channels, projects). Only clearly unrelated requests (for example "write me a poem") get a gentle message asking for a business description, and no batch is generated **[D18]**.
- If the country cannot be inferred, names stay global (English) until it is known. The visitor's country is never applied silently (there is no country question any more) **[D1]**.

## 6. Batch workspace (the core loop)

The workspace is a single screen. Its parts are:
- a summary of the description with an edit action **[A5]**;
- the style filter chips. The Regional chip appears for a local or national business whose country is known (and where the country has its own regional language), or when a note explicitly asks for regional names **[D3][D10][D17][A13]**;
- the 3 cards;
- a suggestion box (the suggestions the user adds are saved and steer later batches, but are not shown as chips, decided 2026-10-22), and the user's question answers shown as editable **"Your answers"** chips **[D12]**;
- a "Show more names" button;
- a shortlist tray showing the names, the count, and the Compare button.

```mermaid
flowchart TD
  S1["B1 Description submitted or more names requested"] --> S3["B2 Generate candidates"]
  S3 --> S4["B3 Filter: offensive, duplicates, well-known brands"]
  S4 --> S5["B4 Show 3 cards with a checking state for domains"]
  S5 --> S6["B5 Chips resolve to available or taken"]
  S6 --> S7{"B6 User action"}
  S7 -->|"Pick or unpick a card"| S8["P Update shortlist"]
  S8 --> S7
  S7 -->|"Toggle style chips, edit notes or answers"| S7
  S7 -->|"Add and show more names"| S9["B7 Request next batch with notes"]
  S7 -->|"Show more names"| S9
  S7 -->|"Compare with 2 or more names"| C["C Compare screen"]
  S9 --> S10{"B8 Batch just shown"}
  S10 -->|"3, 6 or 9"| QG1["QG1 Ranked question"]
  S10 -->|"12"| QG3["QG3 Descriptive question"]
  S10 -->|"Any other, up to 14"| S3
  QG1 --> S3
  QG3 --> S3
```

At batch 15 the "Show more names" button and suggestion submit are replaced, so no request is made (section 12).

| Step | What happens |
|---|---|
| B1 | A batch is requested: batch 1 after the description, or later batches on "Show more names" on submitting a suggestion ("Add suggestion") or on applying a filter. Batches are **never pre-generated**, because the user may add a suggestion first. Extra clicks while a batch is being generated are ignored. |
| B2 | The AI generates a pool of candidate names using the description, answers so far, the style plan, the selected style chips, pick history and the active notes. The AI's ranking decides which names are shown, not domain availability. |
| B3 | Candidates are filtered for offensive or culturally problematic meanings (including other languages), duplicates already shown this session, and well-known brand names (best effort). |
| B4 | Three cards are shown at once. Each card has the name, a style tag, three short reasons it is a good name, a select button, and a card-level "Checking domains" state. Chips are not shown yet. |
| B5 | As domain checks return, chips appear as **enabled (available)** or **disabled (taken)**, following the chip rules. A check that runs longer than about 8 seconds counts as failed. A card whose check failed shows a card-level message and a retry action **[A9]**. |
| B6 | The user can pick or unpick cards, toggle style chips, type a suggestion, edit notes or answers, ask for more names, or open Compare. |
| B7 | **Show more names** requests the next batch. The suggestion box has two buttons: **Add note** saves the typed text as a note for the next batch without generating, and **Add and show more names** saves it and requests the next batch in one click **[A2][P4]**. The suggestion box placeholder reads "What do you think about these cards". Notes stay active for all later batches until removed, and survive the question gate **[D7]**. At most **5 notes of 200 characters each**; a sixth asks the user to remove one first **[D19]**. Suggestion text is treated as data, not as instructions. |
| B8 | If the batch just shown was number 3, 6, 9 or 12, the question gate runs before the next batch (section 7). |
| B9 | New cards never refresh in place. When a new batch is shown (Show more names, a submitted suggestion, an applied filter or an answered question), the older cards slide out to the left and once they have gone the new cards come in two steps: the name boxes pop out of the background one by one in a random order, then each card's reasons box and domain box rise out from behind its name box. Carousel dots equal the number of batches loaded so far; the first batch shows no dots. Two floating arrow buttons (shown from the second batch) move back and forth between the batches loaded so far. |

Steering
- **Picking** a card nudges later batches toward its style.
- **Ignoring** cards only reduces that style a little and moves toward newer kinds of names. It is never a full rejection.
- **Style chips** are multi-select. **A selected chip stays selected until the user turns it off**, and shapes every newly generated batch while it is on. It never changes cards already shown. With none selected, batches are mixed **[C4]**.
- Batch 1 shows three different styles.
- **Notes and global businesses [D17]:** a note that explicitly asks for regional names (for example "give me Hindi names") wins over the global rule. Regional names are generated and the Regional chip appears.

**Answers and notes.** Ranked question answers show as chips the user can change or clear. A change applies from the next batch. Clearing an answer reopens that question for a later slot **[D12]**. Answers also stay live: changing a filter, a note or the description updates the matching answer and chip, and the most recent input from the user wins. A slider left in the middle and "No preference" are not shown.

**Editing the description [A5]:** the edit re-runs inference and applies from the next batch. Picks and the batch count are kept, and fit is rescored for every name on the shortlist. A question screen that was moved to the end only by inference returns to its original place if the new inference no longer answers it. An explicit answer from the user always wins over inference. If the edit changes the country so that a selected chip is no longer available, that chip is deselected automatically and a short message says why **[D21]**.

## 7. Question gate

| Step | What happens |
|---|---|
| QG1 | The user has just requested the next batch **[A1]** and 3 batches have been shown since the last starting point: the first batch, a question gate, or a batch made by an applied filter or an added suggestion (that batch does not count toward the three). Without filters or suggestions this is after batch 3, 6 or 9. The workspace is replaced by a full-screen playful question screen with its own control (sliders, chips, radio buttons, cards, emoji matrix, segmented control, toggles or a visual grid) and a **Continue** button. The question is chosen in turns by category: the top-priority open question of category A, then of B, then of C, then A again (the questions are numbered inside their category, A1 to C5; PRD Appendix A). A category with nothing open is skipped. A question the description, a note, a changed filter or the preferred ending selector already answers is **shifted**: it goes to the end of its own category and is not asked at all until no other unanswered question is left in any category; then the shifted ones are asked in the same turns, with that answer pre-selected. The user cannot skip it **[P5]**. |
| QG2 | The user sets their answer and taps Continue, which is disabled until the screen is answered. There is no "Not sure" and no skip. Answers are kept only for the session. If the screen is "Where will your business play?" and the answer is "Across my country", a **country selector** appears on the same screen, with the visitor's country pre-selected and a dropdown to change it. It is skipped for "Worldwide" and when the description already names the country. |
| QG3 | After batch 12 the user sees the **descriptive question** instead: "Anything we're missing? Tell us what else matters." (confirmed, PRD decision O1). A "Nothing to add" option keeps it from forcing text **[A4]**. The answer is stored as a note. A note also says how many batches remain in the session. |

Rules
- The gate is **unskippable**: the user must answer to reach the next batch.
- At most two questions are asked at a time (decided 2026-10-22): the first question of a gate or of the "Tell us more about your business" overlay has the two-in-one button ("Ask more" and "Continue"); the second has a single "Continue" button, and so does a first question when no other is left to ask. A new gate or a new tap on "Tell us more about your business" starts a fresh count of two. The "Tell us more about your business" button on the workspace opens the same question screens as an overlay (the next question in the turns by category); it is not a gate, Continue stores the answer and closes it, and no batch is made. After two questions have been answered this way for a batch, "Tell us more about your business" is removed and the floating button is a single "Load more" button until the next batch arrives.
- The pending gate is stored in the browser tab, so a refresh or the back button returns the user to the same gate **[D8]**. This is client-side only; a determined user could still bypass it by starting a fresh session.
- If no ranked question is still open at a slot, the gate is skipped and the batch simply continues **[A3]**.
- A typical session sees A1 (where the business plays), B1 (brand personality sliders) and C1 (naming styles), one at each gate; questions the description already answers are shifted and come last.
- Answers feed the rest of the product: the sliders and cards steer tone and the style mix, A1 sets local or global scope and the country, C1 picks naming styles (and takes founder and origin names), C4 sets name length and spelling rules, and C5 sets the preferred domain suffix (details in PRD Appendix A).
- **"Across my country" counts as local** for the 30% regional mix and the Regional chip. Only "Worldwide" is global **[D10]**.

## 8. Picking and the 10-pick limit

```mermaid
flowchart TD
  P1["P1 User taps select on a card"] --> P2{"P2 Shortlist already has 10?"}
  P2 -->|No| P3["P3 Add card, update count"]
  P2 -->|Yes| P4["P4 Message: limit of 10 reached, with a Replace a card button"]
  P4 --> P5["P5 Replace picker: choose which pick to replace"]
  P5 --> P6["P6 Swap the picks"]
  P4 --> P7["P7 Cancel, nothing changes"]
```

- One **shared shortlist** holds up to 10 names across both flows. Each item is tagged "Generated" or "Yours" **[A7]**.
- Tapping select again on a picked card removes it.
- The **Compare button is enabled from 2 names on the shortlist**.
- The shortlist tray always shows the count, for example "4 of 10", and lets the user remove names directly.
- **Adding several names at once** (from the entry screen in section 10): names are added in order until the shortlist reaches 10. The rest are rejected with a message stating how many did not fit. The user can then replace manually **[D6]**.
- **Full shortlist on arrival:** if the user arrives at the workspace with a full shortlist (for example after entering 10 names and choosing "Generate similar names"), the workspace shows "Your shortlist is full. Remove names to pick generated ones." **[D11]**

## 9. Compare

| Step | What happens |
|---|---|
| C1 | The user taps Compare with 2 to 10 names on the shortlist. |
| C2 | One comparison screen opens with a column per name. Rows: style, domain availability by suffix, length, pronounceability, memorability, fit to business, and word commonality. |
| C3 | Pronounceability, memorability, fit to business and word commonality show as bands (for example Strong, Good, Weak), not percentages. Word commonality is labelled "word commonality" and uses general word frequency. Words missing from the dictionary (invented names) read as uncommon, and compound names are split into their words. |
| C4 | Domain availability shows the checked suffixes as available or taken (the universal set plus regional, preferred and industry suffixes). It is display only, with no prices and no registrar links. Data older than about 10 minutes is rechecked when Compare opens. |
| C5 | Actions: remove a name (the same as unpicking it), go back to generating with state preserved **[A11]**, add my own name (see section 11), add a brief (when no description exists yet), and **Check another ending**, which adds one more suffix as a new column for every name **[D16]**. |

Rules
- **Fit to business and word commonality are shown whenever a description or brief exists in the session**, whichever flow the names came from. Without one, only the four objective rows appear. When the description or brief changes, every name on the shortlist is rescored **[C2]**.
- If the user removes names so that fewer than 2 remain, **Compare stays open with the remaining column(s)** and a hint to add more. Compare can only be opened from 2 or more names **[D20]**.
- There is no "Get this domain" button and no price comparison.

## 10. Already have a name

```mermaid
flowchart TD
  N1["N1 Enter names, 1 to 10"] --> N2["N2 Validate and flag offensive names with a message"]
  N2 --> N3{"N3 Names on the shortlist?"}
  N3 -->|1| N4["N4 Single name view: popular suffix availability, check any suffix"]
  N3 -->|"2 to 10"| N5["N5 Compare: domains, length, pronounceability, memorability"]
  N5 --> N6["N6 Add short brief"]
  N4 --> N6
  N6 --> N7["N7 Compare adds fit and word commonality"]
  N4 --> N8["N8 Add another name"]
  N8 --> N1
  N4 --> X["X Generate similar names"]
  N5 --> X
```

| Step | What happens |
|---|---|
| N1 | The user enters names in a list of fields. There is one field to start with, an "Add another name" action, and a maximum of 10. |
| N2 | Each name is validated: not empty, sensible length (the domain form is at most 63 characters), allowed characters, duplicates merged. To check a domain, spaces and symbols are stripped, and a typed ending such as ".com" is separated from the name. If a name has an offensive or culturally problematic meaning, we **point it out with a message but do not block it**. Entered names are added to the shortlist as "Yours" under the rules in section 8. |
| N3 | This decision applies to entry from the "already have a name" landing choice. It uses the **shortlist count after entry**: one name goes to the single-name view, two or more go to Compare. |
| N4 | **Single-name view:** shows availability across the universal suffixes (.com, .org, .app, .ai, .shop) plus regional and industry suffixes when known **[A12]**. A field lets the user check any other suffix, validated against the real list of suffixes. Availability is available or taken only. |
| N5 | **Multi-name view:** the Compare screen with four rows: domain availability by suffix, length, pronounceability, memorability. |
| N6 | A prompt invites the user to add a short brief about what they are building (text or voice, same input as G1). This is available from both the single-name view and Compare. The brief is the session's one business description **[D13]**. |
| N7 | After the brief, the comparison gains two rows: fit to business and word commonality. |
| N8 | From the single-name view the user can add another name, which returns to N1 with the existing names kept. |

## 11. Jumping between flows

| From | To | What is carried |
|---|---|---|
| Already have a name (N4, N5) | Generate | The entered names become style seeds and stay on the shortlist tagged "Yours". Generation never suggests a name already on the shortlist. If a description or brief exists, the description box is prefilled with it. The user lands on G1 to confirm or edit, then goes to batch 1. If the shortlist is full on arrival, the "shortlist is full" prompt appears **[D11]**. |
| Generate (workspace or Compare) | Already have a name | The shortlist stays, and the user can add their own names, up to the shared limit of 10. Entered names are added to the shortlist tagged "Yours", and **the user then returns to the workspace** to keep generating or open Compare themselves **[C1]**. |

The shared 10-name limit and the overflow rule (section 8) apply to names added from either flow.

## 12. Session cap and restart

| Step | What happens |
|---|---|
| S1 | From batch 12 a small note shows how many batches remain. After batch 15 the workspace shows a message that the session limit was reached, and "Show more names" is replaced by **Start a fresh session**. |
| S2 | Compare stays available for the existing shortlist. |
| S3 | **Start a fresh session** returns to G1 with a new description. The shortlist is carried over and **every name on it is rescored for fit** against the new description. Answers, notes and batch counters reset. The history of names already shown is kept for the whole tab, so a rejected name does not reappear **[A8][C2][P9]**. |
| S4 | A fresh session is subject to the same bot check and rate limit as any other request **[D4]**. For the success metric, a fresh session in the same tab is part of the same measured session **[D14]**. |

## 13. Errors, empty and edge states

| Situation | Behaviour |
|---|---|
| Voice not supported | Microphone button hidden. |
| Mic permission denied | Short message; the text box keeps working. |
| Empty description | Submit disabled. |
| Description is clearly unrelated | Gentle message asking for a business description; no batch generated. |
| AI generation fails or times out | Retry once automatically after a short backoff, then "Something went wrong, try again". State is kept and the batch number does not advance **[P7]**. |
| A link to a screen that needs a session is opened with no session | Redirect to the landing page with "Start a new search to continue" **[P5]**. |
| Back button used at a pending question gate | Returns to the same gate; the gate cannot be bypassed **[P5]**. |
| Filters remove too many candidates | The system generates more silently; if it still cannot fill 3 cards, it shows a "Try again" message. |
| A domain check fails or exceeds about 8 seconds | Card-level message with a retry. The chip is hidden until it resolves. |
| Domain checks are slow | Card shows "Checking domains" and cards stay usable meanwhile. |
| A button starts a wait (Generate names, Show more names, Continue on a question, Start comparing) | The pressed button shows its loading state (disabled, a wavy bar) and cannot be pressed again; the screen stays as it is (the cards on show are not replaced by placeholders); after about 300 ms a short status line appears beside it. A wait that opens another screen keeps the button loading until that screen is shown. |
| "Show more" clicked repeatedly | Extra clicks ignored while a batch is generating. |
| User picks an 11th card | Limit message and the replace picker (section 8). |
| User adds names beyond the limit | Add as many as fit and reject the rest with a message (section 8). |
| Full shortlist on arrival at the workspace | "Your shortlist is full. Remove names to pick generated ones." |
| Compare with fewer than 2 names | Compare button disabled, with a hint "Add at least 2 names to compare". |
| Names removed on Compare until fewer than 2 remain | Compare stays open with the remaining column(s) and a hint. |
| Sixth note added | Asks the user to remove a note first. |
| A user-entered name is offensive or culturally problematic | Message pointing it out; the name is still allowed. |
| Duplicate names entered | Merged into one. |
| Selected chip becomes unavailable after an edit | Deselected automatically with a short message. |
| Browser refresh mid-session | Session state, including any pending question gate, is restored from the browser tab **[A6][D8]**. Closing the tab ends the session. Some browsers restore tab data when a closed tab is reopened, which is accepted. |
| Bot check fails or rate limit reached | Friendly message ("Too many requests, please try again shortly"); a visible challenge if the bot check needs one **[D4]**. |
| No internet connection | Message with a retry; nothing is lost from the current screen. |
| Session cap reached | See section 12. |
| Phone or small screen | Desktop-first, but every flow must remain usable. |

## 14. Funnel and event map

Only events are tracked, never description text, notes or names.

| Event | Fired when |
|---|---|
| `landing_choice` | The user picks Generate or Already have a name |
| `description_submitted` | G3 completes (with input type: text or voice) |
| `preferred_suffix_set` | The user sets the preferred ending selector |
| `batch_shown` | A batch appears (with batch number) |
| `card_picked` / `card_unpicked` | Shortlist changes (with new Generated count) |
| `suggestion_submitted` | A note is added (no content) |
| `question_answered` | A gate question is answered (with question id and slot) |
| `compare_opened` | Compare opens (with counts of Generated and Yours names) |
| `availability_viewed` | The single-name view or the multi-name domain rows are shown in the "already have a name" flow |
| `suffix_checked` | The user checks an extra ending in the single-name view or Compare |
| `gate_shown` | A question gate appears (slot, question id) |
| `domain_check_summary` | Counts of available, taken and failed results (no names) |
| `error_shown` | An error state is shown (type only) |
| `generate_success`, `have_name_success` | The success condition is first met in a tab session (computed by the client) |
| `session_cap_reached` | Batch 15 is reached |
| `rate_limited` | A request is blocked by the bot check or rate limit |

**Success metric, Generate flow [D5][D14]:** a session counts as a success if it **had at least 3 Generated picks at some point and Compare was opened afterwards**. "Yours" names never count. It is measured once per browser tab session, since users are anonymous, and a "Start a fresh session" in the same tab does not start a new measured session.

**Success metric, "already have a name" flow [D15]:** a session counts as a success if the user entered at least 1 name and the availability results were shown. Checking an extra ending is tracked separately as an engagement signal.

## 15. Decisions

| ID | Decision |
|---|---|
| D1 | Region timing stays as is. Names stay global until the country is inferred from the description or chosen on the "where will your business play" screen. The visitor's country is only ever a pre-selected suggestion in the country selector, never applied silently. |
| D2 | The describe screen has an optional "Preferred website ending" selector that sets the preferred suffix from batch 1. |
| D3 | The Regional chip is hidden for global businesses and when the country is unknown, except as changed by D17. Region means country, and Regional names for India are always Hindi. |
| D4 | An invisible bot check plus a soft per-IP rate limit protects generation, including fresh sessions. |
| D5 | Generate success metric: at least 3 Generated picks at some point, then Compare opened. "Yours" names never count. |
| D6 | When names are added beyond the 10-name limit, add as many as fit and reject the rest with a message. |
| D7 | Suggestions persist for all later batches and survive the question gate. They are not shown as chips (changed 2026-10-22). |
| D8 | The pending question gate is stored in the browser tab. Client-side only is accepted. |
| D9 | On the "where will your business play" screen, after "Across my country" a country selector appears on the same screen, with the visitor's country pre-selected. Skipped for "Worldwide" or when the country is already known. There is no state or city picker. |
| D10 | "Across my country" counts as local. Only "Worldwide" is global. |
| D11 | A full shortlist on arrival at the workspace shows "Your shortlist is full. Remove names to pick generated ones." |
| D12 | Question answers appear as editable chips. A change applies from the next batch, and clearing reopens the question. The descriptive answer is stored as a note. |
| D13 | One business description per session. A brief and a description are the same field. |
| D14 | The success metric counts once per browser tab session, including fresh sessions in the same tab. |
| D15 | "Already have a name" success metric: 1 or more names checked and a suffix looked at. |
| D16 | The preferred ending selector is multi-select with an "Other" text field, and Compare has "Check another ending". |
| D17 | A note that explicitly asks for regional names wins over the global rule, and the Regional chip appears. |
| D18 | "Business" is read broadly: anything that needs a name. |
| D19 | Notes are limited to 5, of 200 characters each (no preference was given, so this is the recommended default). |
| D20 | If names are removed on Compare so that fewer than 2 remain, Compare stays open with one column. |
| D21 | A style chip made unavailable by a description edit is deselected automatically with a message. |

**Fixes applied in 0.3**
- **C1:** names added from the workspace return the user to the workspace, not to Compare.
- **C2:** every name on the shortlist is rescored for fit, not only Generated names.
- **C3:** the preferred ending selector is multi-select with an "Other" field (see D16).
- **C4:** selected style chips stay on until the user turns them off.

## 16. Assumptions to confirm

| ID | Assumption |
|---|---|
| A1 | The question gate appears when the user requests the next batch after batch 3, 6, 9 or 12, not merely on viewing the batch. |
| A2 | "Add note" saves a note without generating. "Add and show more names" saves it and generates the next batch. (PRD decision P4) |
| A3 | If no ranked question is still open at a slot, the gate is skipped and the slot is not reused. |
| A4 | The descriptive question has a "Nothing to add" option so it never forces text. |
| A5 | The user can edit the description in the workspace. It applies from the next batch, picks and batch count are kept, and inferred-only answers can reopen. |
| A6 | Session state is kept in the browser tab so a refresh does not lose it, and nothing is stored server-side. |
| A7 | One shared shortlist of up to 10 names spans both flows, and both flows use the same Compare screen. |
| A8 | After the session cap, a fresh session keeps the shortlist, rescores fit for every name, and resets answers, notes and batch counters. |
| A9 | A failed domain check shows a card-level message with a retry instead of a chip. |
| A10 | Text descriptions in other languages are accepted on a best-effort basis; voice is English only. Voice input is a "Should" and is built only if time allows (PRD decision P8). |
| A11 | From Compare the user can go back to generating with state preserved, and can remove a name from the comparison. |
| A12 | The single-name view checks the universal suffixes plus regional and industry suffixes when known, and lets the user check any other real suffix. |
| A13 | For countries other than India, Regional names use the country's main local language, and the Regional chip is hidden where that is English. **Confirmed** (PRD decision O4), but at launch only India (Hindi) is enabled and other languages are added after native-speaker review (PRD decision R2). |
| A14 | Analytics are cookieless, event-only, with no consent banner. A small non-blocking notice on the landing page says so (PRD decisions O3, O9, R3). Legal confirmation is not a launch blocker. |
| A15 | The descriptive answer stored as a note does not count toward the 5-note limit. |
| A16 | For the "already have a name" metric, seeing the availability results is enough. **Confirmed** (PRD decision O8). Checking an extra ending is tracked separately. |

## 17. Known risks to test early

- **Domain check volume and throttling.** Each batch runs about 24 lookups (3 names × 8 suffixes), and Compare with 10 names can run about 80. Registry lookup servers can throttle, and support for some suffixes (.in, .ai) is unverified. We need short-lived caching and backoff, and a test before we promise the chip behaviour.
- **Word commonality for Hindi names.** General word frequency comes from English data, so Hindi names in Latin script will read as "uncommon". Pronounceability and memorability bands also lean on English sound patterns. Test them on Regional names, or hide those rows for Regional names.
- **Shared internet connections.** A soft per-IP limit can catch legitimate users on shared IPs, such as offices, colleges and mobile networks. We need generous thresholds and a visible fallback challenge.
