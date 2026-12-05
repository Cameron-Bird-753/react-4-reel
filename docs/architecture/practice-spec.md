# Practice features: build spec

Status: planned (planner draft 2026-12-04; the owner approves battle r4r-m12-practice). Read with `curriculum.md` ("Extra features"), `lesson-spec.md` sections 2, 7, 10, 11 and `engine-spec.md` sections 3, 9-11.

## 0. Rules for every order in this battle
- No new packages; plain CSS with the colour tokens of `frontend/src/index.css`; every state shown by colour is also shown as text.
- Content (drills, predictions) is data in TypeScript files; no real company, product or person names; every React 18/19 claim names its react.dev page.
- Progress for practice lives in its own localStorage key `r4r.practice.v1` (a new module `frontend/src/app/practiceProgress.ts`, same pattern and fallbacks as `app/progress.ts`); lesson progress is unchanged.
- Tests use fixed data and fake timers; quiet output.

## 1. Field Guide backlog (orders 1 and 2)
- Every line of `fieldguide-seed.md` gets an entry file by the end of this battle. Before writing, list `frontend/src/fieldguide/entries/*/` and compare with the seed: only missing entries are written; an entry that exists stays as it is.
- Order 1 covers the seed sections Rendering, State and ownership, Effects and cleanup, Async and data, Lists and keys, DOM and refs, Forms; order 2 covers Accessibility, Context, Performance, Errors, TypeScript, Security, React 18 -> 19. At most 12 new entries per order; if more are missing, write the 12 that link to the most lessons and list the rest in the commit body.
- Category folders follow `ENTRY_CATEGORIES` in `frontend/src/fieldguide/entries.ts` (`dom-refs`, `a11y`, `security`, `react-19`, ...).
- An entry links every lesson on main that shows it (`lessons`), and reuses a lesson's Good and Bad variants as `demo` when one matches exactly; otherwise no demo.
- The remaining concept cards (if any of the eight ids in lesson-spec section 10 is still missing) are written in order 2.

## 2. Spot-the-bug drills (order 3)
- Route `#/drills` (router, App nav link "Drills"); page title "Spot the bug".
- Data: `frontend/src/practice/drills/<category>.ts`, each exporting `Drill[]`: `{ id, entryId, snippet, question, choices, answer, why }` (the `CodeReview` shape plus `id` and `entryId`, the Field Guide entry it trains). At least 24 drills, two per Field Guide category that has entries; each drill's `entryId` must exist (a test checks).
- Modes: "Daily five" (five drills chosen by the date, the same five all day: a seeded shuffle of the drill ids by `YYYY-MM-DD`), and "By category" (filter by Field Guide category).
- A drill shows the snippet in `CodeViewer`, the choices as radio buttons, "Check" shows correct / incorrect in words and the `why`, and a link to the Field Guide entry.
- Progress: per drill the last result and the date, in `r4r.practice.v1`; the page shows "N of M solved".

## 3. "What happens next?" predictions (order 4)
- `Variant` gets an optional `prediction: { question: string; choices: string[]; answer: number; explain: string }` (`engine/types.ts`, `validateLesson` checks `answer` is in range when present).
- Predictions show only on the lesson page: `VariantView` gets a prop `predict` that `LessonPage` passes; Field Guide entry pages (which reuse lesson variants) never hide their demo.
- `VariantView` with `predict`: when the selected variant has a prediction and the toggle "Predict first" (on by default, remembered in `r4r.practice.v1`) is on, the demo column shows the question instead of the demo; after choosing, the demo mounts, and a result line says correct / incorrect in words with `explain` and "Check the Timeline".
- Content: predictions for at least six variants on main: b10 (side effect in render with StrictMode), b12 (+3 that adds 1), b17 (effect with no deps array), b18 (StrictMode setup / cleanup / setup), b19 (response order with the fixed "First request slower" delay, never "Random"), a04 (one render for three setStates). Each choice is an event order or a value the learner can check in the Timeline or on screen.

## 4. Break-it mode (order 5)
- On a Good variant, a "Break it" button lists the lesson's Bad variants as "mistakes": each Bad variant's label, plus the name of the Field Guide entry whose `demo.bad.id` equals that variant's id (`fieldGuideEntries.find((e) => e.demo?.bad.id === variant.id)`), when there is one.
- Choosing a mistake switches to that Bad variant with "Diff vs Good" turned on (the existing diff marks), and the summary box says "You broke: <label>". A "Fix it" button returns to the Good variant. The "You broke" state is derived, not copied: it shows only while the selection is the Bad variant chosen through Break it, and clears when the selection changes any other way (the switch, the Back button, a `?v=` link).
- Works in lessons and in Field Guide entry pages that reuse `VariantView`; no new data needed in lessons.
- Tests: the button lists the Bad variants, choosing one shows its code with diff marks on and the "You broke" text, "Fix it" returns to Good.
