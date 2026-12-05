# Lesson specs for battle r4r-m15-advanced (a01, a02, a03, a04, a05, a06)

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

## Advanced track notes
- Track `advanced`; lesson ids `a01` .. `a12`; folders `frontend/src/lessons/advanced/a<NN>-<short>/`; the registry lists them after `i12`, in order. TypeScript.
- Lab: Ops Dashboard (widgets, a big grid, heavy charts drawn as plain SVG or text bars, live feeds via `fakeSocket`). Each lesson's demo is self-contained.
- React APIs not traced by `@lab/react` (`useTransition`, `useDeferredValue`, `use`, `useActionState`, `useOptimistic`, `useSyncExternalStore`, `useId`, `useImperativeHandle`, `Suspense`, `lazy`, `memo`) are imported from `@lab/react` (it re-exports `react`); `react-dom` APIs (`createPortal`, `flushSync`, `useFormStatus`) are imported from `react-dom` directly; the demo shows their effect with its own on-screen log or counters. Do not change `frontend/src/lab/`.
- No new packages: no code editor, no compiler plugin. Where the curriculum names one (a03 React Compiler, a12 editor sandbox), the lesson explains it with static code and names it as not installed.
- Heavy work in demos is simulated with a bounded busy loop (at most about 30 ms per item in the browser; tests replace it with a counter), never an unbounded one.

## a01 Reconciliation deep dive
- Folder `advanced/a01-reconciliation`, after `i12`; lab `dashboard`; controls `mount`, `strict`.
- Good `WidgetSwap.good.tsx`: a grid of widgets with a note input each; switching a widget between "chart" and "table" view keeps the note (same type at the same position); reordering uses keys; the DOM panel shows kept vs replaced nodes.
- Bad `type-change-resets.bad.tsx`: the two views are different component types wrapping the note, so switching resets the note. Bad `conditional-position-shift.bad.tsx`: `{showBanner && <Banner />}` placed before the widgets without keys shifts positions and resets state of the first widget.
- Tests: Good note kept after switching view and reordering; each Bad loses the note.
- Terms: reconciliation, element-type, position, key.
- spotIt: DOM panel (added / removed vs changed), React DevTools (new component instance), Timeline mount/unmount.
- Troubleshooting: inspect, hypothesis.
- Versions: `versions.same`; source https://react.dev/learn/preserving-and-resetting-state.
- Field Guide: existing `state/reset-or-persist-wrong`: add `a01`.
- Concept: link `identity`.
- E2E wrong result: `type-change-resets` empties the note after switching view.

## a02 memo, useMemo and useCallback
- Folder `advanced/a02-memoisation`, after `a01`; lab `dashboard` (big grid); controls `mount`, `strict`.
- Good `Grid.good.tsx`: `memo` rows with stable props (`useCallback` for the handler, `useMemo` for a filtered array); typing in a filter re-renders only the header; render counts per row on screen.
- Bad `memo-new-props.bad.tsx`: `memo` rows but a new `style` object and inline handler each render; every row re-renders on each keystroke. Bad `memo-everything.bad.tsx`: `useMemo` around trivial values with wrong deps, showing a stale value (the cost of memoisation used wrongly).
- Tests: Good row render counts unchanged after typing; `memo-new-props` counts grow; `memo-everything` shows the stale value.
- Terms: memo, use-callback, use-memo, referential-equality, virtualisation.
- spotIt: Profiler (rows in each commit), Highlight updates, render counts.
- Troubleshooting: order, hypothesis, prevent.
- Versions: `versions.same`; note the React Compiler (a03) can insert memoisation automatically; source https://react.dev/reference/react/memo and https://react.dev/reference/react/useMemo.
- Field Guide: `performance/memo-does-not-help` (seed, D: a02 Good and `memo-new-props`); `performance/huge-list-slow` (seed, no demo; virtualisation idea in text).
- Concept: link `identity`.
- E2E wrong result: `memo-new-props` row render counts grow while typing.

## a03 React Compiler
- Folder `advanced/a03-react-compiler`, after `a02`; lab `dashboard`; controls `mount`.
- The compiler is not installed (no new packages). Good `HandMemo.good.tsx`: the a02 grid memoised by hand, with a side panel "What the compiler would do": the same component as static text with the compiler's idea (cached JSX and values per input) explained in plain words. Bad `rules-break-compiler.bad.tsx`: a component that mutates a prop and reads a ref during render; the panel explains why the compiler skips or mis-optimises such code, and the demo shows the visible bug (stale value) without the compiler.
- Tests: Good grid behaves as a02 Good; Bad shows the stale value.
- Terms: react-compiler, auto-memoisation, rules-of-react.
- spotIt: lint (`react-hooks` rules; the compiler's lint rules named as not installed), React DevTools "Memo" badge (verify; mention only if react.dev documents it).
- Troubleshooting: hypothesis, prevent.
- Versions: `versions.same`; note the compiler works with 17, 18 and 19 per react.dev (verify on the linked page; leave out if unclear); source https://react.dev/learn/react-compiler.
- Field Guide: none new.
- Concept: link `pure-render`.
- E2E wrong result: Bad shows the stale value.

## a04 Batching and flushSync
- Folder `advanced/a04-batching`, after `a03`; lab `dashboard`; controls `mount`, `strict`, `step`.
- Good `BatchedUpdates.good.tsx`: a click sets three states; one render follows (render count and Timeline); inside a timeout and a promise the same (automatic batching); a "scroll to new row" case uses `flushSync` once, with a note why.
- Bad `read-dom-before-flush.bad.tsx`: adds a row and immediately scrolls to the last row without `flushSync`; it scrolls to the old last row (the demo shows "scrolled to row 9, newest is 10"). Bad `flushsync-everywhere.bad.tsx`: wraps every update in `flushSync`; three renders per click.
- Tests: Good one render per click; `read-dom-before-flush` shows the wrong row; `flushsync-everywhere` three renders.
- Terms: batching, automatic-batching, flush-sync.
- spotIt: Timeline (render count per click), Profiler commits.
- Troubleshooting: order, hypothesis.
- Versions: `versions.same`: automatic batching in timeouts and promises since 18; source https://react.dev/reference/react-dom/flushSync and https://react.dev/learn/queueing-a-series-of-state-updates.
- Field Guide: none new.
- Concept: link `snapshot`.
- E2E wrong result: `read-dom-before-flush` shows the wrong row.

## a05 useTransition and useDeferredValue
- Folder `advanced/a05-transitions`, after `a04`; lab `dashboard` (heavy chart filter); controls `mount`, `strict`.
- Good `FilterChart.good.tsx`: typing in a filter stays responsive: the input updates at once; the heavy chart list uses `useDeferredValue` (with a "stale" dimming and text "updating..."); a tab switch uses `useTransition` with `isPending`.
- Bad `blocking-filter.bad.tsx`: the heavy list renders on every keystroke synchronously; the input lags (the demo measures "input delay ms" per keystroke). Bad `transition-for-input.bad.tsx`: puts the input's own state in a transition; typed characters appear late or out of step.
- Tests: Good the input value updates immediately and the list catches up; `blocking-filter` reports a higher input delay than Good (use a counter-based heavy function in tests, not time).
- Terms: transition, deferred-value, concurrent-rendering, is-pending.
- spotIt: Profiler (long commits), Performance panel (long tasks), the on-screen delay meter.
- Troubleshooting: describe, order, hypothesis.
- Versions: `changed`: r18 `startTransition` with sync functions only; r19 async functions in transitions (Actions); `newIn19: true`; source https://react.dev/reference/react/useTransition and https://react.dev/blog/2024/12/05/react-19#actions.
- Field Guide: `performance/typing-feels-slow` (seed, D: a05 Good and `blocking-filter`).
- Concept: none.
- E2E wrong result: `blocking-filter` shows a higher input delay than the Good variant's text says.

## a06 Suspense, lazy and use
- Folder `advanced/a06-suspense-use`, after `a05`; lab `dashboard`; controls `mount`, `strict`, `slowNetwork`.
- Good `WidgetsSuspense.good.tsx`: widgets read a cached promise with `use(promise)` inside `<Suspense fallback>`; a `lazy` widget loads on demand (a local dynamic import of a module in the lesson folder); one boundary per widget group.
- Bad `promise-in-render.bad.tsx`: creates a new promise in render and passes it to `use`; it suspends forever / refetches on every render (the request counter climbs; a module-level guard, reset when the demo mounts, stops after 10, because refs are lost while a component never commits). Bad `one-boundary-for-all.bad.tsx`: one Suspense boundary for the whole page; one slow widget hides everything.
- Tests: Good shows fallbacks then content; `promise-in-render` shows the guard message; `one-boundary-for-all` shows no widget until the slowest arrives.
- Terms: suspense, fallback, lazy, use-api, promise-cache.
- spotIt: Network (repeated requests), React DevTools Suspense (verify), Timeline.
- Troubleshooting: order, hypothesis.
- Versions: `changed`: r18 Suspense for `lazy` and data only through libraries; r19 `use` reads a promise in render; `newIn19: true`; source https://react.dev/reference/react/use and https://react.dev/reference/react/Suspense.
- Field Guide: `async/suspends-forever` (new: "Loading never ends with Suspense", cause: a new promise each render).
- Concept: link `async-order`.
- E2E wrong result: `promise-in-render` shows the guard message.
