# Lyk it? Pik it!

A web app that helps entrepreneurs choose a business name and see real domain availability alongside it. Users either describe their business and get AI-suggested names three at a time, or enter names they already have and compare them. The MVP is free, anonymous, desktop-first and India-first.

Planning is complete. The code is a connected prototype on made-up data: entry, suggestions, compare and the question screens run as one flow on a session kept in the tab. See "Where things stand" in docs/progress.md.

## Rules

- Read docs/progress.md at the start of every session.
- PRD and user flow files are the source of truth for features and screens.
- If something isn't in the docs, ask me. Don't assume.
- Mention which file a requirement comes from when referencing it.
- Update progress.md and decisions.md at the end of each task.

## Key documents

- PRD (main): [docs/03-PRD-humanized.md](docs/03-PRD-humanized.md)
- User flow: [docs/01-user-flow.md](docs/01-user-flow.md)
- Progress: [docs/progress.md](docs/progress.md)
- Decisions: [docs/decisions.md](docs/decisions.md)
- Build phases: [docs/04-build-phases.md](docs/04-build-phases.md)

`docs/02-PRD.md` is the earlier PRD with the same requirements and IDs. Edit 03, not 02.

## Folder structure

```
NameGame/
├── CLAUDE.md
├── app/
│   ├── layout.tsx          fonts (Baloo 2, Inter) and page shell
│   ├── globals.css         Tailwind and accent colour variables
│   ├── page.tsx            entry screen
│   ├── suggestions/        the suggestions page
│   ├── demo/               demo page showing the card arrangements
│   ├── privacy/            placeholder privacy page
│   ├── compare/            the Compare screen
│   └── questions/          review page for the question gate screens (overlay over the suggestions page)
├── components/
│   ├── NameCard.tsx        the name card
│   ├── Wordmark.tsx        the product name as a link to /
│   ├── SessionGuard.tsx    sends a visitor with no session back to /
│   ├── StatusLine.tsx      the one line next to a waiting button (status or error)
│   ├── CompareScreen.tsx   the Compare screen: heading, standout chips, one card per name
│   ├── CompareCard.tsx     one name on the Compare screen with every fact on it
│   ├── CompareAddCard.tsx  the last card on the Compare screen: a field to add a name and a Generate names button
│   ├── CompareParts.tsx    the small parts of the Compare card: meter, value pill, domain row, check-ending button, standout chip
│   ├── QuestionOverlay.tsx question B1 (versus cards)
│   ├── QuestionCta.tsx     the More + Continue two-in-one button of the question screens
│   ├── QuestionFrame.tsx   the overlay every question screen sits in (light layer, blur)
│   ├── QuestionScope.tsx   question A1 (chat quick replies and the country dropdown)
│   ├── QuestionAudience.tsx question A2 (polaroids on a time string)
│   ├── QuestionParty.tsx   question B2 (guests pulled into a party room)
│   ├── QuestionFuture.tsx  question A3 (newspaper front pages of the business in 5 years)
│   ├── QuestionNaming.tsx  question C1 (naming styles as cards around a mocktail glass that fills)
│   ├── QuestionCompetitor.tsx question C2 (a knob and two frequency lines: you against your competitors)
│   ├── QuestionCocktail.tsx question C3 (speech bubbles over a crowd: the cocktail party test)
│   ├── QuestionFeelings.tsx question B3 (icon tiles: the feeling your name should evoke, up to 3)
│   ├── QuestionSound.tsx   question C4 (name length as bead cards and two lever switches for the naming rules)
│   ├── QuestionDomain.tsx  question C5 (address bars: how important an exact-match .com is)
│   └── QuestionsReview.tsx the /questions page switch between the built questions
├── lib/
│   ├── types.ts            shared types and limits (NameRecord, DomainResult, Scores, SHORTLIST_MAX)
│   ├── adapters.ts         a name record to a suggestion card or a Compare card
│   ├── questions.tsx       the question screens listed once (in categories A, B, C: A1 to C5), the gate slots, the choice of the next question in turns by category
│   ├── domainChecks.ts     domain checks per name and ending (checking, ready, failed), shared by the screens
│   ├── mock/               made-up names, domain results and quality pointers, and their waits and failures (timing.ts)
│   ├── providers/          NameProvider and DomainProvider interfaces with stub implementations, and withRetry
│   └── session/            the session store in the tab (SessionProvider, useSession), the Session type, a demo session
├── docs/
│   ├── 01-user-flow.md     (+ PDF)
│   ├── 02-PRD.md           (+ PDF) superseded
│   ├── 03-PRD-humanized.md (+ PDF) main PRD
│   ├── 04-build-phases.md  (+ PDF)
│   ├── progress.md
│   └── decisions.md
├── .claude/
│   ├── launch.json         dev server config
│   └── skills/namegame-generation-rules/SKILL.md
├── NameGame-Question-Set.pdf
├── NameGame-Naming-Styles.pdf
└── package.json, tsconfig.json, tailwind.config.ts, next.config.mjs, postcss.config.js
```

## Commands

```
npm run dev      # dev server on port 3000 (launch.json config: namegame-dev)
npm run build    # production build; also the only type check (tsc is not a script)
npx tsc --noEmit # type check alone
```

There is no test runner and no ESLint config. `npm run lint` (`next lint`) does not work on Next 16, so don't rely on it. Verify UI changes in the running dev server.

## Architecture (the parts that span files)

- **Two modes, one switch.** With `NEXT_PUBLIC_PROVIDERS=live` (in `.env.local`) the screens talk to our own routes: `app/api/generate` (Gemini: names, analysis, looks, domain words), `app/api/score` (Gemini ratings for typed-in names), `app/api/domains` (registry RDAP lookups) and `app/api/endings` (domain ending choices). The browser side of these calls is `lib/providers/live.ts`. Without the flag they use the made-up data in `lib/mock/`. The screens import `mockNameProvider` / `mockDomainProvider` from `lib/providers/mock.ts` either way (the names are kept so no screen changes). Server code is in `lib/server/` (prompt, rules, domain matching, request cap and cache in `.gemini-usage.json` and `.gemini-cache/`). The key stays server-side in `.env.local`.
- **One session, kept in the tab.** `lib/session/SessionProvider.tsx` holds the whole flow state (description, batches, shortlist, notes, filters, answers) in React context and mirrors it to `sessionStorage` under `namegame-session` (versioned by `SESSION_VERSION` in `lib/session/session.ts`). Change the `Session` shape → bump the version. Screens other than `/` are wrapped in `SessionGuard`, which sends a visitor with no session back to `/`.
- **Records vs cards.** Screens never render a `NameRecord` directly: `lib/adapters.ts` turns a record into a suggestion card (`NameCard`) or a Compare card (`CompareCard`). Shared types and limits (e.g. `SHORTLIST_MAX`) are in `lib/types.ts`.
- **Domain checks** (checking / ready / failed per name and ending) are shared by all screens through `lib/domainChecks.ts`.
- **Question gates.** `lib/questions.tsx` lists every question screen once (categories A, B, C), the gate slots between batches, and the turn-by-category choice of the next question. Each question component is built as an overlay (`QuestionFrame`) and the same component is reused on the `/questions` review page.
- Import alias `@/*` maps to the repo root.
- Screens use design values from the name card (docs/decisions.md section 10), and question screens keep a separate design language from the main screens. Check "Open issues" in docs/progress.md before restyling.

## Working notes

- Stack: Next.js 16, React 18, TypeScript, Tailwind CSS 3.
- The project is a git repository (branch `main`). `.gemini-cache/` and `.gemini-usage.json` are untracked local files.
- `.env.local` is git-ignored; never print its values.
- The folder tree above predates several components (EntryScreen, SuggestionsScreen, SuggestionBox, FiltersBar, ShortlistDrawer, ShortlistFloat, CtaButton, SplitCtaButton, VoiceMeter, MicButton, nameLooks.ts, and others) and `lib/descriptionCheck.ts`. List `components/` and `lib/` rather than trusting the tree.
- The PDFs in `docs/` are snapshots and do not regenerate when a `.md` changes. Treat the `.md` files as current.
- `docs/04-build-phases.md` is a proposed plan that has not been approved.
- The skill `namegame-generation-rules` holds the naming styles, the question set and the domain chip rules.
- Card design lives in Figma: https://www.figma.com/design/xnsx11cfAjL9SSmIHT1z9q. The code matches the component set `NameCard (arrangements)`.
- The name card currently departs from the PRD in several ways. See "Open issues" in docs/progress.md before building on it.
