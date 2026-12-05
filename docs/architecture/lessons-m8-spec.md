# Lesson specs for battle r4r-m8-reading (r01, r02, r03, r04, r05, r06)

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
- Track `reading` ("Reading & Reviewing"); lesson ids `r01` .. `r12`; folders `frontend/src/lessons/reading/r<NN>-<short>/`; the registry lists the reading lessons after all beginner lessons, in their own order. TypeScript.
- A reading lesson still has Good and Bad variants with live demos, but the main skill is reading: the demo is a small viewer the learner clicks through (a file tree, a component split into parts, a checklist). Fixtures (the code being read) are strings in a `fixtures.ts` file in the lesson folder; they are data, never imported as code.
- Each reading lesson adds a `Checklist` block in `Technical` or `whatBreaks`: the questions to ask, as a plain list.

## r01 Reading an unfamiliar React project
- Folder `reading/r01-unfamiliar-project`, after `b20`; lab `shop`; controls `mount`.
- Fixture: a small Shop project as files (`package.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/routes.tsx`, `src/cart/CartContext.tsx`, `src/products/ProductList.tsx`, `src/products/useProducts.ts`, `tsconfig.json`).
- Good `ProjectTour.good.tsx`: a file tree and a file viewer; a "Reading order" list (package.json scripts and deps -> entry `main.tsx` -> `App.tsx` -> routes -> the screen's component -> its data hook); "Find the component for what's on screen": the learner picks "Cart badge" and the tour opens the file that renders it with the path of how it was found.
- Bad `guess-and-grep.bad.tsx`: the same tree, but the tour opens files in name order and stops at the first match of the word "cart" (a test file and an unused old component), showing the wrong file for "Cart badge".
- Tests: Good "Cart badge" ends at `CartContext.tsx` / the badge component; Bad ends at the unused file.
- Terms: entry-point, package-json, dependency, route, tsconfig.
- spotIt: React DevTools picker to find the component on screen, "rendered by" to its owner, the editor's "Go to definition", search for the visible text.
- Troubleshooting: locate, owner.
- Versions: `versions.same`; source https://react.dev/learn/thinking-in-react.
- Field Guide: none new.
- E2E wrong result: Bad tour ends at the unused file.

## r02 Reading a component top to bottom
- Folder `reading/r02-component-top-down`, after `r01`; lab `shop`; controls `mount`.
- Good `ReadingOrder.good.tsx`: a 60-line `CartPanel` fixture split into parts with colour and a word label each: props, state, derived values, effects, handlers, JSX; next to each part the question to ask ("Who owns this?", "Could this be calculated?", "What does it sync with, and where is the cleanup?", "What state does this change?", "What is shown when empty / loading / error?").
- Bad `tangled-component.bad.tsx`: a fixture where derived values are stored in state and synced by an effect, a handler mutates props, and the JSX hides an `&&` with a number; the reader's checklist marks three findings (shown after "Show findings").
- Tests: Good shows six labelled parts; Bad shows three findings after the button.
- Terms: derived-value, handler, render-output.
- spotIt: reading order in the editor (outline view), React DevTools hooks list matching the state part.
- Troubleshooting: inspect, hypothesis.
- Versions: `versions.same`; source https://react.dev/learn/you-might-not-need-an-effect.
- Field Guide: `state/derived-value-out-of-sync` (seed "Derived value out of sync", demo none; lessons `['r02']`, i02 adds itself later).
- E2E wrong result: Bad shows the three findings.

## r03 TypeScript for React readers
- Folder `reading/r03-typescript-reading`, after `r02`; lab `shop`; controls `mount`.
- Good `TypedOrder.good.tsx`: an order panel with `type Status = 'idle' | 'loading' | 'error' | 'done'`, typed props, `ChangeEvent<HTMLInputElement>`, a generic `List<T>`; a "Read the types" panel explains each type in one line.
- Bad `types-that-lie.bad.tsx`: data typed with `as Order`, a `!` on a value that can be missing, and an `any` parameter; the demo crashes inside its own error boundary when the data lacks `customer` ("Cannot read properties of undefined"), while the type check is happy.
- Tests: Good handles the missing customer with a message; Bad shows the boundary message.
- Terms: union-type, generic, type-assertion, non-null-assertion, event-type.
- spotIt: hover types in the editor, `npm run typecheck`, search for `as `, `!`, `any`.
- Troubleshooting: inspect, prevent (a type guard at the data border).
- Versions: `versions.same`; note React 19 types: `ref` as a prop for function components (lesson a10); source https://react.dev/learn/typescript.
- Field Guide: existing `typescript/ts-happy-app-crashes`: add `r03`; new `typescript/event-handler-type-errors` (seed); `typescript/impossible-state-reachable` (seed; i05 adds itself later).
- E2E wrong result: Bad shows the boundary message.

## r04 Security basics
- Folder `reading/r04-security-basics`, after `r03`; lab `chat` (message rendering); controls `mount`.
- Good `SafeMessage.good.tsx`: messages rendered as text (React escapes), links only when the URL starts with `https:`, an "API key" shown as "kept on the server" (a fake call to `fakeApi` that returns data without any key).
- Bad `inner-html.bad.tsx`: `dangerouslySetInnerHTML` with message text; a fixture message contains `<img src="x" onerror="...">` with an empty, harmless handler body; after rendering, the demo checks its own DOM and shows "An element with an onerror handler was inserted: in a browser, code from the message would run". No script from data ever runs. Bad `javascript-url.bad.tsx`: a link with a `javascript:` URL from data; the demo shows that React 19 blocks it (verify: React logs or blocks `javascript:` URLs; describe only what the test sees). Bad `secret-in-bundle.bad.tsx`: a fake key string `DEMO-KEY-not-real-0000` in the client code (never a provider-like prefix such as `sk-`, `AKIA` or `ghp_`, so secret scanners stay quiet), shown in a "What anyone can read in the bundle" box.
- Tests: Good shows the raw text `<img ...>` and no `img` element; `inner-html` shows the "onerror handler was inserted" line; `secret-in-bundle` shows the key in the box.
- Terms: xss, sanitise, dangerously-set-inner-html, javascript-url, secret, bundle.
- spotIt: search for `dangerouslySetInnerHTML`, `href={` with data, `import.meta.env` in client code; DevTools Sources (search the bundle).
- Troubleshooting: describe, prevent.
- Versions: `versions.same` plus the `javascript:` URL handling only as far as react.dev states it; source https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html.
- Field Guide: `security/script-runs-from-user-text` (seed, D: r04 Good and `inner-html`); `security/secret-visible-in-browser` (seed). This order adds the category `security: 'Security'` to `ENTRY_CATEGORIES` in `frontend/src/fieldguide/entries.ts` (that line only, plus any test that lists the categories).
- E2E wrong result: `inner-html` shows the "onerror handler was inserted" line.

## r05 Reviewing AI-generated React code
- Folder `reading/r05-review-generated-code`, after `r04`; lab `shop`; controls `mount`, `strict`, `slowNetwork`.
- Good `ReviewChecklist.good.tsx`: a review checklist built from the Field Guide categories (ownership, effects and cleanup, async order, keys, accessibility, types, security) applied to a clean generated `SearchPanel`; each item ticks with a one-line reason.
- Bad `plausible-but-wrong.bad.tsx`: a plausible generated `SearchPanel` (good names, comments) with four hidden bugs: no effect cleanup, index keys, a `div` button, `as` cast on API data; the checklist shows the four findings after "Run review", each linking its Field Guide entry.
- Tests: Good all items pass; Bad shows four findings with links.
- Terms: code-review, checklist, generated-code.
- spotIt: the checklist itself; the panels (Leaks, Timeline) while using the Bad demo.
- Troubleshooting: all seven steps, as review questions.
- Versions: `versions.same`; source https://react.dev/learn/thinking-in-react.
- Field Guide: none new (links to existing entries).
- E2E wrong result: Bad shows four findings.

## r06 Asking good questions
- Folder `reading/r06-asking-questions`, after `r05`; lab `clock`; controls `mount`, `strict`.
- Good `QuestionBuilder.good.tsx`: a form with the 7 steps (expected vs actual, steps to reproduce, component, owner, values, order of events, what was tried) that builds a question for an AI agent or a colleague; a "copy" button (with the copy fallback as in `LearnMore`).
- Bad `vague-question.bad.tsx`: "It doesn't work, fix it" style question; the demo shows the vague answer such a question tends to get (a fixed text, no model call) beside the questions a helper would have to ask back.
- Tests: Good builds a question that contains every filled step; Bad shows the "questions back" list.
- Terms: reproduction-steps, expected-actual, minimal-example.
- spotIt: the troubleshooting card's "Ask an AI agent" box.
- Troubleshooting: all seven steps.
- Versions: `versions.same`; source https://react.dev/learn/react-developer-tools.
- Field Guide: none new.
- E2E wrong result: Bad shows the questions-back list.
