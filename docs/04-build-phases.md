# Lyk it? Pik it!: Build Phases

Version 0.1. This plan divides the MVP in `docs/03-PRD-humanized.md` into seven build phases. Requirement IDs and section numbers refer to that PRD.

## 1. How the phases are ordered

Three rules decide the order.

1. Risky things come first. Real domain lookups and AI name quality are the two things most likely to break the product, so each gets proven early, before the screens that depend on them.
2. Each phase is a vertical slice. It ends with something a person can use and check, not a layer of code that only works once later phases arrive.
3. Each phase builds on the previous one and adds one main idea: domains, generation, comparison, steering, questions, launch.

Effort sizes are rough and relative (S, M, L). No dates are set, because the team size and pace are not known yet.

## 2. Phase overview

| Phase | Name | What a user can do at the end | Size |
|---|---|---|---|
| 0 | Foundation | Nothing yet. The app deploys and every route loads. | S |
| 1 | Domain checking | Enter one name and see real domain availability across suffixes. | M |
| 2 | Generate core | Describe a business, get batches of styled names with domain chips, and pick names. | L |
| 3 | Shortlist and Compare | Shortlist up to 10 names, compare them side by side, and check up to 10 names of your own. | L |
| 4 | Steering and flow bridging | Steer suggestions with style chips and notes, edit the description, and move between the two flows. | M |
| 5 | Questions and session lifecycle | Answer the gate questions, correct answers, hit the 15-batch cap, and start a fresh session. | M |
| 6 | Hardening and launch | Everything is polished, private, accessible, measured and ready to release. | M |

```mermaid
flowchart TD
  P0["Phase 0: Foundation"] --> P1["Phase 1: Domain checking"]
  P1 --> P2["Phase 2: Generate core"]
  P1 --> P3["Phase 3: Shortlist and Compare"]
  P2 --> P3
  P2 --> P4["Phase 4: Steering and flow bridging"]
  P3 --> P4
  P4 --> P5["Phase 5: Questions and session lifecycle"]
  P5 --> P6["Phase 6: Hardening and launch"]
```

## 3. Work that starts early, outside the code

Some tasks take calendar time and do not need code. Starting them at the beginning stops them from blocking a later phase.

| Task | Needed by | Owner |
|---|---|---|
| Recruit two more raters for score calibration (T4) | Phase 3 | Product owner |
| Build the bundled brand list of about 1,000 global and Indian brands (T1) | Phase 2 | Engineering |
| Check the licence of the open word-frequency list (T1) | Phase 3 | Engineering |
| Write the Hindi name evaluation set and find a native-speaker reviewer | Phase 2 | Product owner |
| Write the privacy page text and the landing notice text | Phase 1 and Phase 6 | Product owner |
| Draft the fixed evaluation set of about 50 business descriptions | Phase 2 | Product owner and engineering |

## 4. Phase 0: Foundation

Goal: a deployed, empty app with the structure every later phase plugs into.

Scope
- Repository, Next.js with TypeScript and Tailwind, linting, formatting, CI, and a Vercel deployment with staging and production environments.
- The provider interfaces `AIProvider` and `DomainProvider`, each with a stub implementation.
- The config-driven question set loaded from a configuration file (FR-Q-9), with all 11 question screens from Appendix A (sliders, chips, radio buttons, cards, emoji matrix, segmented control, toggles, visual grid).
- The session store in browser tab storage, with the session type from section 10.5 and refresh restore (FR-SESS-4).
- The route skeleton for every screen (FR-NAV-1), and the redirect to the landing page when there is no session (FR-NAV-2).
- The Plausible wrapper that sends events with no text, ready for each phase to add its events.
- The key-value cache and the environment setup for secrets.

Not in this phase: any real screen content, domain lookups, or AI calls.

Status note (2026-10-22): part of this scope exists as a prototype on made-up data: the provider interfaces with stubs (lib/providers), the session store in the tab with refresh restore (lib/session), the guard that sends a visitor with no session to the landing page, and the question list in one place (lib/questions.tsx). CI, deployment, the analytics wrapper, the cache and test tooling are not built. The screens of Phases 2, 3 and 5 are wired on mock data, which is not their exit criteria.

Exit criteria
- The app deploys from CI, and a health check passes.
- Every route loads, and a pasted link to `/compare` with no session redirects to `/`.
- Unit test tooling runs, and an example test passes in CI.
- The session store survives a refresh in a manual check.

## 5. Phase 1: Domain checking

Goal: prove that real domain checks are accurate and fast enough, and ship the first usable slice.

Scope
- `DomainProvider` with RDAP through the IANA bootstrap file, retries and backoff, the 8 second timeout, and the concurrency limit per registry (FR-DOM-1, section 9).
- The DNS fallback, used only for suffixes that pass a reliability test against real domains. Suffixes that fail the test are dropped (decision P1).
- Suffix validation against the IANA list and the public suffix list, including second-level endings such as .co.in (FR-DOM-9, FR-DOM-11).
- Domain form rules for names: lowercase, stripped symbols, a typed ending separated from the name, 63 character limit (FR-DOM-8).
- The hashed-key cache with a 10 minute lifetime (FR-DOM-10, FR-PRIV-1).
- The chip selection function for cases A to E with full unit tests, including deduplication and the second-level rule (FR-DOM-2 to FR-DOM-7).
- The bot check with a signed short-lived token, and the per-IP rate limit (FR-ABUSE-1 to FR-ABUSE-3, FR-LAND-4). Building this now protects every endpoint added later.
- The landing page with both choices (FR-LAND-1 to FR-LAND-3). The Generate choice shows a "coming soon" state until Phase 2.
- The enter-names screen for 1 name, and the single-name view with availability across the universal suffixes and the "Check another ending" field (FR-HAVE-1, FR-HAVE-2, FR-HAVE-5).
- Events: `landing_choice`, `availability_viewed`, `suffix_checked`, `domain_check_summary`, `error_shown`, `rate_limited`, `have_name_success`.

Not in this phase: the Generate flow, Compare, multiple names, or the offensive-name message.

Exit criteria
- The accuracy sample of about 100 domains per suffix matches a registrar's own search, and the DNS reliability test is recorded per suffix.
- The load test against real registries from a deployed environment shows no harmful throttling. If it does, this phase adds the dedicated lookup proxy (decision P2).
- Every chip case and worked example in Appendix C has a passing unit test.
- A request without a valid token is rejected, and a normal session never hits the rate limit.
- The single-name view works end to end for a real name, and it fails gracefully when a lookup times out.

Why this comes first: the whole product promises real domain availability. If lookups turn out to be throttled or unreliable, that changes the design, and it is cheaper to learn that before any AI work exists.

## 6. Phase 2: Generate core

Goal: a founder describes a business and gets good names in batches, each card showing domain chips.

Scope
- The describe screen: text box, three example prompts, the optional multi-select preferred-ending selector, submit protection (FR-DESC-1, FR-DESC-2, FR-DESC-7, FR-DESC-8).
- The off-topic response and the prompt-injection defences for the description (FR-DESC-9, FR-DESC-10, FR-DESC-11).
- The generation call with analysis merged in, returning inferred fields and a pool of about 8 candidates (FR-ANA-1, FR-ANA-3, FR-GEN-4, decision P3).
- The combined safety and brand check, the blocklist, the bundled brand list, duplicate removal, and the retry rules (FR-GEN-5, FR-GEN-7, FR-GEN-14).
- The pure style plan function with all seven styles: distinct styles in batch 1, no three of one style, Twisted limited to one card, and the Regional share of about 30% for a local Indian business (FR-GEN-2, FR-GEN-10 to FR-GEN-12, FR-STY-1). The function already accepts chip input so Phase 4 only adds the interface.
- Batch generation on demand, one batch in flight, the three-reason rule, and failed generations that do not advance the batch number (FR-GEN-1, FR-GEN-3, FR-GEN-6, FR-GEN-8, FR-GEN-9, FR-GEN-13, FR-SESS-5).
- Name cards with a style tag, three reasons, domain chips from Phase 1, the checking and failed states, and the select toggle (FR-CARD-1 to FR-CARD-4).
- A simple shortlist list that counts picks. The limit, the tray and Replace come in Phase 3.
- The "Show more names" button and the batch counter.
- Events: `description_submitted`, `preferred_suffix_set`, `batch_shown` with duration, `card_picked`, `card_unpicked`, `generate_success` (its Compare condition is met in Phase 3).

Not in this phase: chips as filters, notes, questions, the session cap, or Compare.

Exit criteria
- The fixed evaluation set of about 50 descriptions passes on relevance, style adherence, offensive names and brand collisions, including the Hindi name review for Regional names.
- Batch 1 latency measured against the p90 target of 10 seconds, with the two-call design from decision P3. If the target is missed, tune before moving on.
- An internal pilot of about 30 sessions runs to measure cost per session (decision R4), so the cost cap can be set before launch.
- Unit tests cover the style plan and the filters. Integration tests cover the generate route with the AI mocked, including two consecutive provider failures.

Why it is large: this phase holds the AI prompt work, the filters, and the first real user value. Expect the most iteration here.

## 7. Phase 3: Shortlist and Compare

Goal: users turn a set of names into a decision, from either entry path.

Scope
- The full shortlist: 10 name limit, "Generated" and "Yours" tags, the tray with direct removal, and the Replace picker (FR-SHORT-1 to FR-SHORT-4, FR-SHORT-6).
- The Compare screen with 2 to 10 columns and the four objective rows: domain availability by suffix, length, pronounceability, memorability (FR-CMP-1, FR-CMP-3, FR-CMP-4).
- The scoring rules for length, pronounceability, memorability and word commonality, with stop word handling and the bundled word-frequency table (section 7).
- The fit to business score from the AI, cached per name and description, and rescoring of every name when the description changes (FR-CMP-2, FR-CMP-8, FR-ANA-4 for the scoring part).
- "Check another ending" as a new column for every name, the 10 minute staleness recheck, removal from Compare, and Compare staying open below 2 names (FR-CMP-5, FR-CMP-6, FR-CMP-9).
- The "already have a name" entry for 1 to 10 names, validation, the offensive-name message that still allows the name, and the view decision by shortlist count (FR-HAVE-1 to FR-HAVE-4, FR-HAVE-6).
- The brief input on the single-name view and Compare, which is the session's one business description (FR-HAVE-7, FR-CMP-7).
- Events: `compare_opened`, and the completed `generate_success` and `have_name_success` conditions.

Not in this phase: adding names from the workspace, "Generate similar names", chips as filters, notes, or questions.

Exit criteria
- The score calibration is done: three raters rate about 100 names including Hindi names, and thresholds are tuned to the majority (decision P10). If the bands mislabel Hindi names, the affected rows are hidden or adjusted for Regional names.
- The word-frequency list licence is confirmed for commercial use.
- Compare renders correctly for 2 and 10 names, with and without a description, and the rows match the rules in FR-CMP-2.
- The 10 name limit and Replace behave as specified, including a bulk add that overflows.
- End-to-end tests pass for both entry paths reaching Compare.

## 8. Phase 4: Steering and flow bridging

Goal: users guide the suggestions and move freely between the two paths.

Scope
- The seven style filter chips: multi-select, persistent, applying only to newly generated batches, with the Regional chip visibility rules and automatic deselection when it becomes unavailable (FR-STY-2 to FR-STY-4, FR-GEN-10 for chip input, FR-GEN-11 for the chip and note override).
- Notes: "Add note" and "Add and show more names", the limit of 5 notes at 200 characters, removal, and notes treated as data (FR-NOTE-1 to FR-NOTE-4).
- Description editing in the workspace, with analysis re-run and a rescoring of every shortlist name (FR-ANA-4).
- Flow bridging: "Generate similar names" from the "already have a name" views, "Add my own name" from the workspace and Compare, the return to the workspace, and the full-shortlist message on arrival (FR-BRG-1, FR-BRG-2, FR-SHORT-5).
- Events: `suggestion_submitted`.

Not in this phase: the question gate, answer chips, the session cap.

Exit criteria
- Toggling a chip never changes visible cards or starts generation, and the next batch respects the selected styles.
- Injection tests pass for notes. A note asking for regional names in a global business overrides the global rule and shows the Regional chip.
- A generated name never matches a shortlist name after bridging.
- Bridging works in both directions with the shortlist and description carried over.

## 9. Phase 5: Questions and session lifecycle

Goal: the product learns with single-tap questions, and a session has a clear beginning and end.

Scope
- The question gate after batches 3, 6, 9 and 12: the ranked question selection function, the inference map that moves answered-by-description questions to the end, Continue disabled until a screen is answered (no "Not sure"), and the unskippable UI (FR-Q-1 to FR-Q-4, FR-ANA-2).
- The country selector on the "where will your business play" screen, "Across my country" counting as local, and the visitor's country used only as a pre-selected suggestion (FR-Q-6, FR-Q-7).
- The descriptive question after batch 12 with "Nothing to add", stored as a note (FR-Q-8).
- Persisting a pending gate across refresh, and the back button that cannot bypass it (FR-Q-5, FR-NAV-3).
- Answers shown as editable chips, with clearing that reopens a question (FR-NOTE-5).
- The 15 batch cap, the remaining-batches note from batch 12, the "Start a fresh session" flow that keeps the shortlist and rescored fit, resets answers, notes and counters, and keeps the shown-names history for the whole tab (FR-SESS-1 to FR-SESS-3).
- Events: `gate_shown`, `question_answered`, `session_cap_reached`.

Exit criteria
- The gate fires only when the next batch is requested after batch 3, 6, 9 or 12, and never on viewing a batch.
- A refresh or back and forward at a gate returns to the same question.
- Question selection unit tests cover the ending selector moving screen 11 to the end, Continue disabled until answered, cleared answers and the skip when nothing is open.
- After a fresh session, no name shown earlier in the tab is suggested again.

## 10. Phase 6: Hardening and launch

Goal: make the product safe, measurable and ready to release.

Scope
- Voice input, which is a Should. Build it here only if time allows: microphone button, permission message, browser note, the language rules for en-IN and en-US (FR-DESC-3 to FR-DESC-6).
- The privacy page that names every third party and what each sees, and the review of provider terms (FR-PRIV-2, FR-PRIV-3, FR-PRIV-5).
- The full events list checked against the rule that no event carries text.
- Accessibility work to the WCAG 2.1 AA target, including keyboard and screen reader passes.
- Performance and cost tuning against the latency targets and the cost cap set from the pilot.
- The launch checklist from section 15 of the PRD, including the rate limit values, domain coverage for .in, .ai and second-level endings, and the final evaluation set run.

Exit criteria
- All Must requirements pass their acceptance criteria.
- The launch checklist is complete, and the cost cap is set with a safety margin.
- The accessibility and security tests in the PRD's test plan pass.
- A final end-to-end run covers both entry paths from landing to Compare on the production environment.

## 11. Where every requirement lands

| Requirement group | Phase |
|---|---|
| FR-NAV-1, FR-NAV-2 | 0 |
| FR-Q-9, FR-SESS-4 (store and restore) | 0 |
| FR-LAND-1 to FR-LAND-4, FR-ABUSE-1 to FR-ABUSE-3 | 1 |
| FR-DOM-1 to FR-DOM-11 | 1 |
| FR-HAVE-1, FR-HAVE-2, FR-HAVE-5 | 1 |
| FR-PRIV-1, FR-PRIV-4 | 1 |
| FR-DESC-1, FR-DESC-2, FR-DESC-7 to FR-DESC-11 | 2 |
| FR-ANA-1, FR-ANA-3 | 2 |
| FR-GEN-1 to FR-GEN-14 | 2 (FR-GEN-10 chip input and FR-GEN-11 overrides finish in 4) |
| FR-STY-1, FR-CARD-1 to FR-CARD-4, FR-SESS-5 | 2 |
| FR-SHORT-1 to FR-SHORT-4, FR-SHORT-6 | 3 |
| FR-CMP-1 to FR-CMP-9, section 7 scoring | 3 |
| FR-HAVE-3, FR-HAVE-4, FR-HAVE-6, FR-HAVE-7 | 3 |
| FR-STY-2 to FR-STY-4, FR-NOTE-1 to FR-NOTE-4 | 4 |
| FR-ANA-4, FR-BRG-1, FR-BRG-2, FR-SHORT-5 | 4 |
| FR-Q-1 to FR-Q-8, FR-ANA-2, FR-NOTE-5, FR-NAV-3 | 5 |
| FR-SESS-1 to FR-SESS-3 | 5 |
| FR-DESC-3 to FR-DESC-6 (Should), FR-PRIV-2, FR-PRIV-3, FR-PRIV-5 | 6 |
| FR-STY-5 (Could) | After launch |

## 12. How each phase runs

1. Confirm the phase scope and any open questions with you before writing code.
2. Build the slice with its tests, updating the affected events as we go.
3. Demo the slice, and run the phase exit criteria.
4. Record what changed in the PRD, the user flow and the skill, so the documents stay true.
5. Start the next phase only when the exit criteria pass.

## 13. Decision gates between phases

| After phase | Decision that depends on the result |
|---|---|
| 1 | Add the dedicated lookup proxy if the load test shows throttling. Drop any suffix whose fallback fails the reliability test. |
| 2 | Tune prompts and models until the evaluation set passes. Set the pilot cost cap from the internal pilot. |
| 3 | Hide or adjust score rows for Regional names if the Hindi calibration shows the bands are wrong. |
| 5 | Check the gate drop-off and decide whether the question wording or order needs to change before launch. |
