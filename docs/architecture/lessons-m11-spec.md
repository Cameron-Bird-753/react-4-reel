# Lesson specs for battle r4r-m11-reading (r07, r08, r09, r10, r11, r12)

Status: planned (planner draft 2026-12-04; the owner approves the battle). Read with `curriculum.md`, `lesson-spec.md` and `fieldguide-seed.md`. Each order reads section 0, the track notes (if any) and its own lesson section only.

## 0. Rules for every lesson order in this battle

These rules apply to every order that points at this file; the order's own section adds the lesson-specific design.

- **Pattern:** copy the structure of the lessons on main (`frontend/src/lessons/beginner/b04-async-order/` and `b18-effect-cleanup/`): demo files, `variants.ts`, `demos.test.tsx`, `index.tsx`, `lesson.e2e.test.tsx`. Folder `frontend/src/lessons/<track>/<id>-<short>/` (folder name in the section); the registry `frontend/src/lessons/index.ts` lists the lesson after the lesson the section names.
- **Demos:** Good `<Name>.good.tsx`, Bad `<what-goes-wrong>.bad.tsx` (one file per variant, names in the section); hooks from `@lab/react` (traced); fixtures live in the demo files; requests and sockets only through `fakeApi` / `fakeSocket` from `frontend/src/lab/services.ts`. Every variant has `label`, `summary` (one or two plain sentences: what the learner sees in the demo and why; shown above the code), and `highlights` on the lines that matter. Bad demos must show the bug on screen without a crash of the page (catch it inside the demo when the bug is a thrown error, and show the error text).
- **Language:** lessons before b08 are "plain JS": no teaching-level TypeScript (no interfaces, generics or `as`). The repo's `tsc` is strict, so where the checker requires it (props, refs, class error boundaries, catch values) use the smallest annotation with a `// type needed by the strict checker` comment, as b18 does with `(error: unknown)`. From b08 on demo files are TypeScript (typed props, no `any`; `as` and `!` only where the lesson teaches them).
- **Lesson text (`index.tsx`):** `Plain` (everyday picture, no jargon), `Technical` with `<Term>` for at least the ids the section lists, `whatBreaks` covering each Bad variant (what the learner sees on screen and in the panels, then why), `spotIt` (the tools the section lists, as numbered steps), `troubleshooting` notes (the steps the section names, filled in for this bug), `versions` (as the section says; every React 18/19 claim names its react.dev page; leave out anything unsure), two `review` questions with a hidden bug of the lesson's kind, `learnMore` following lesson-spec section 6, `concepts` and `pitfalls` (entry ids of this order).
- **Field Guide:** each entry the section lists, in `frontend/src/fieldguide/entries/<category>/<id>.tsx` (plain symptom, causes with how-to-confirm and fix, `lessons: ['<id>']`, `demo` = this lesson's Good and a Bad variant where the section says so). If an entry file already exists, do not duplicate it: add the lesson id to its `lessons` and link it.
- **Concept card** (only where the section names one): `frontend/src/fieldguide/concepts/<id>.tsx` with Plain, Technical, a small text or inline-SVG `Visual`, and `lessons`.
- **Glossary:** every new `<Term>` id has an entry in `frontend/src/fieldguide/glossary.ts` (the glossary coverage test passes).
- **Thrown errors in tests:** where a demo throws on purpose, spy on `console.error` and silence it in that test, restore after (React 19 logs errors caught by a boundary). An error that must not reach a boundary is caught by a `window` `error` listener the demo adds in an effect (calls `preventDefault()`, shows the message, removed in the cleanup), so the test run never sees an unhandled error.
- **Guards:** a Bad demo that would loop or grow without end (render loops, subscribe-in-render, a new promise per render) stops itself after a fixed count and shows "Stopped after N ..."; a counter that must survive a render that never commits lives at module level and is reset when the demo mounts. Tests assert growth or the stop message, not absolute values of module-level counters.
- **Lint:** `eslint.config.js` already turns the hook rules off for `*.bad.tsx`; do not add `eslint-disable` comments there (unused directives fail lint).
- **Tests:** `demos.test.tsx` checks the behaviour the section lists for Good and Bad; `lesson.e2e.test.tsx` opens `#/lesson/<id>` and checks the title, every variant, the summary box, the seven sections and the wrong result the section names; plus `#/concepts/<id>` for a new card and, when the section lists a new entry, a Field Guide search that finds it. Fixed delays, fake timers or `findBy`/`waitFor`; never "random" in tests; quiet output.
- **Content:** two voices as lesson-spec section 5; no real company, product or person names; no claim the agent is unsure of.
- **Scope:** in: the lesson folder, `frontend/src/lessons/index.ts`, `frontend/src/fieldguide/entries/<category>/` (new files; `lessons` lists of existing entries), `frontend/src/fieldguide/concepts/<id>.tsx` (only the card the section names), `frontend/src/fieldguide/glossary.ts`, tests; `docs/architecture/` and `docs/decisions/` (read). Out: `frontend/src/engine/`, `panels/`, `lab/`, other `fieldguide/` code, other lessons' files, `frontend/vite.config.ts`, `frontend/eslint.config.js`, `frontend/package.json`, `frontend/package-lock.json`, `.github/`, `docs/work-items/`.

## Reading track notes
- Track `reading`; these are lessons `r07` .. `r12`; folders `frontend/src/lessons/reading/r<NN>-<short>/`; the registry lists them after `r06` (the reading lessons stay together after the beginner lessons; check `lessons/index.ts` for the current order and keep each track together). TypeScript.
- As in r01-r06: the demo is a viewer the learner clicks through; fixtures (the code being read) are strings in `fixtures.ts`, never imported as code. Each lesson adds a `Checklist` block (the questions to ask).

## r07 Reading tests
- Folder `reading/r07-reading-tests`, after `r06`; lab `shop`; controls `mount`.
- Good `TestReader.good.tsx`: a `CartPanel` fixture and its Testing Library test fixture side by side; each test line is mapped to the behaviour it proves (click a test line, the matching UI part is outlined and named); the checklist: does it query by role/label, does it act like a user, does it assert what the user sees.
- Bad `test-that-tests-nothing.bad.tsx`: a test fixture that passes but tests nothing (asserts on a mock it set itself, `getByTestId` on an element that always exists, no `await` on an async result); the viewer shows the three findings and a "mutation" toggle that breaks the component while the test fixture still "passes" (simulated result text).
- Tests: Good mapping shows the outlined part for a chosen line; Bad shows the three findings and the "still passes" text after the mutation toggle.
- Terms: testing-library, query-by-role, assertion, mutation-test.
- spotIt: run the test after breaking the code on purpose; read the test name vs its assertions.
- Troubleshooting: hypothesis, prevent.
- Versions: `versions.same`; source https://react.dev/reference/react/act.
- Field Guide: `testing/test-passes-tests-nothing` (new: "A test passes but the feature is broken"); this order adds the category `testing: 'Testing'` to `ENTRY_CATEGORIES` in `frontend/src/fieldguide/entries.ts` (that line only, plus any test that lists the categories).
- E2E wrong result: Bad shows "still passes" after the mutation toggle.

## r08 Reading diffs and pull requests
- Folder `reading/r08-reading-diffs`, after `r07`; lab `chat`; controls `mount`.
- Good `DiffReview.good.tsx`: a unified diff fixture of a small Chat change; the viewer marks what to look for (new effect -> cleanup?, new state -> owner?, key change -> identity?, new dependency -> deps right?) and shows a short review with three comments.
- Bad `looks-fine-diff.bad.tsx`: a diff that looks harmless (rename and refactor) but hides an effect without cleanup and a key changed to index; the viewer reveals the two hidden changes after "Show what changed in behaviour".
- Tests: Good shows three review comments; Bad reveals the two hidden changes.
- Terms: diff, pull-request, review-comment.
- spotIt: read the diff by behaviour (effects, state, keys, deps) before style; run the branch and watch the panels.
- Troubleshooting: order, prevent.
- Versions: `versions.same`; source https://react.dev/learn/thinking-in-react.
- Field Guide: none new.
- E2E wrong result: Bad reveals the two hidden changes.

## r09 Reading error messages and stack traces
- Folder `reading/r09-reading-errors`, after `r08`; lab `shop`; controls `mount`.
- Good `ErrorReader.good.tsx`: five error fixtures (a React error with component stack, a TS compile error, a browser `TypeError` stack, a network error, a minified production React error with its decoder link); the viewer splits each into parts (message, where, component stack, your first frame) and gives the next step.
- Bad `reading-the-wrong-line.bad.tsx`: the same errors read from the bottom up or only the last line; the viewer shows where that leads (library internals) beside the right frame.
- Tests: Good shows the "your first frame" part for each fixture; Bad shows the library-frame dead end.
- Terms: component-stack, minified-error, error-decoder, source-map.
- spotIt: Console (expand the component stack), Sources with source maps, the decoder page for minified errors.
- Troubleshooting: describe, locate.
- Versions: `versions.same`; note React 19 error reporting (link i10); source https://react.dev/errors.
- Field Guide: existing `errors/stack-trace-reading`: add `r09`.
- E2E wrong result: Bad shows the library-frame dead end.

## r10 The ecosystem map
- Folder `reading/r10-ecosystem-map`, after `r09`; lab `none`; controls `mount`.
- Good `EcosystemMap.good.tsx`: a clickable map of what a code base may contain: build tool / dev server, frameworks with routing and server rendering, hydration, React Server Components (19), routers, state libraries, fetching libraries; each node has one plain sentence and "how you spot it in a code base" (files, folder names, imports). No product names: describe kinds ("a file-based router", "a server-rendering framework"); the lesson text may name React's own docs only.
- Bad `hydration-mismatch.bad.tsx`: a simulated hydration mismatch: server text vs client text (a date) side by side, with React's warning text explained; the demo does not do real server rendering.
- Tests: Good each node opens its explanation; Bad shows both texts and the explanation.
- Terms: hydration, server-rendering, server-components, framework, router.
- spotIt: imports and folder names; the hydration warning in the Console.
- Troubleshooting: describe, locate.
- Versions: `changed`: r18 no stable server components; r19 Server Components and Server Functions (formerly "Server Actions") stable in React itself (frameworks needed to use them); `newIn19: true`; source https://react.dev/reference/rsc/server-components.
- Field Guide: `rendering/hydration-mismatch` (new: "Text flickers or a warning about server and client text").
- E2E wrong result: Bad shows the server and client texts differ.

## r11 Performance reading
- Folder `reading/r11-performance-reading`, after `r10`; lab `dashboard`; controls `mount`.
- Good `CostReader.good.tsx`: a component fixture annotated with where render cost comes from (list size, work in render, props identity, context value, effects that set state); the reader estimates "renders per keystroke" and checks it against a live counter of the same component.
- Bad `hidden-costs.bad.tsx`: a fixture with four hidden costs (sorting in render on each keystroke, a new context value object, an inline object prop to a `memo` child, an effect chain); the viewer reveals them and the live counter confirms.
- Tests: Good the estimate matches the counter; Bad reveals four costs.
- Terms: render-cost, hot-path, profiling.
- spotIt: read first, then Profiler to confirm; Highlight updates.
- Troubleshooting: hypothesis, order.
- Versions: `versions.same`; source https://react.dev/reference/react/Profiler.
- Field Guide: none new.
- E2E wrong result: Bad reveals four costs.

## r12 Reading capstone: review a code base
- Folder `reading/r12-review-capstone`, after `r11`; lab `shop`; controls `mount`.
- Good `CodebaseReview.good.tsx`: a small multi-file Shop + Chat code base as fixtures in a file viewer; a review form where the learner writes findings by Field Guide category; a model review (ten findings) revealed per item.
- Bad `ten-seeded-issues.bad.tsx`: the same code base with ten seeded issues (ownership, effect cleanup, async order, index keys, div button, context value object, `as` cast, `dangerouslySetInnerHTML`, missing error boundary, derived state in an effect); the viewer marks each after the learner reveals it, with the Field Guide link.
- Tests: Good shows the model review items; Bad reveals ten issues with links.
- Terms: review-summary, finding, category.
- spotIt: the r02 reading order per file, the r05 checklist, the r08 diff questions.
- Troubleshooting: all seven steps.
- Versions: `versions.same`; source https://react.dev/learn.
- Field Guide: none new.
- E2E wrong result: Bad reveals ten issues.
