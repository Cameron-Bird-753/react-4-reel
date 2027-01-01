# Lesson specs for battle r4r-m13-intermediate (i01, i02, i03, i04, i05, i06)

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

## Intermediate track notes
- Track `intermediate`; lesson ids `i01` .. `i12`; folders `frontend/src/lessons/intermediate/i<NN>-<short>/`; the registry lists them after the reading lessons r01-r06, in order. TypeScript.
- Labs: Shop (i01-i05) grows into a fetched catalogue; Team Chat (i06-i12) uses `fakeSocket` for live messages. Each lesson's demo is self-contained (its own small Shop or Chat), as in the beginner lessons.
- Hooks not traced by `@lab/react` (if any are needed) are imported from `@lab/react` all the same (it re-exports React); their effect is shown with an on-screen log in the demo. Do not change `frontend/src/lab/`.

## i01 Lifting state and a single source of truth
- Folder `intermediate/i01-lifting-state`, after `r06`; lab `shop`; controls `mount`, `strict`.
- Good `FilterAndList.good.tsx`: a `ShopPage` owns `filter` and `selectedId`; `FilterBar`, `ProductList` and `DetailPane` get them by props; selecting in the list and filtering stay in sync; a "Who owns what" box lists each value and its owner.
- Bad `copied-into-child-state.bad.tsx`: `ProductList` copies `filter` from props into its own `useState` on mount; changing the filter later does nothing in the list. Bad `selection-in-two-places.bad.tsx`: `DetailPane` and `ProductList` each keep `selectedId`; they disagree after a filter change.
- Tests: Good list follows the filter; `copied-into-child-state` ignores the new filter; `selection-in-two-places` shows two different selected names.
- Terms: lift-state-up, prop-drilling, controlled-component.
- spotIt: React DevTools hooks per component (find the copies), "rendered by" chain.
- Troubleshooting: owner, inspect, prevent.
- Versions: `versions.same`; source https://react.dev/learn/sharing-state-between-components.
- Field Guide: `state/props-copied-into-state` (new: "A child ignores new props", cause: props copied into state on mount).
- Concept: link `ownership`, `data-flow`.
- E2E wrong result: `copied-into-child-state` ignores the new filter.

## i02 Derived state
- Folder `intermediate/i02-derived-state`, after `i01`; lab `shop`; controls `mount`, `strict`, `step`.
- Good `CartTotals.good.tsx`: total, item count and "free shipping" computed during render from `cart`; an optional `useMemo` only for a deliberately heavy sort, with a note.
- Bad `sync-with-effect.bad.tsx`: `total` kept in state and synced by `useEffect` on `cart`; each change renders twice and one commit has the old total (the browser may paint it; the Timeline shows render, commit, effect, setState, render, commit; the demo shows a "Commits with the old total" counter). Bad `effect-chain.bad.tsx`: three effects that each set the next value; one click causes four renders.
- Tests: Good one render per change (count `render` events on the bus); `sync-with-effect` two renders per change and the stale-total counter increases.
- Terms: derived-state, effect-chain, use-memo.
- spotIt: Timeline (extra render and commit), React DevTools Profiler (two commits per click), "Highlight updates".
- Troubleshooting: order, hypothesis, prevent.
- Versions: `versions.same`; source https://react.dev/learn/you-might-not-need-an-effect.
- Field Guide: existing `state/derived-value-out-of-sync`: add `i02` and a demo (i02 Good and `sync-with-effect`); new `effects/effect-for-a-calculation` (seed "Effect used for something that's just a calculation or an event").
- Concept: link `pure-render`, `effects-sync`.
- E2E wrong result: `sync-with-effect` shows the stale-total counter above 0 after a change.

## i03 Data fetching patterns
- Folder `intermediate/i03-fetching-patterns`, after `i02`; lab `shop` (fetched catalogue); controls `mount`, `strict`, `slowNetwork`.
- Good `Catalogue.good.tsx`: a small cache module in the demo file (key -> promise/result), request de-duplication (two components asking for the same page share one request), retry with backoff on failure (`failRate` fixture), loading / error / data states; a "Requests" counter on screen.
- Bad `fetch-per-component.bad.tsx`: each of three components fetches the same page in its own effect; three requests, three spinners, results arrive at different times. Bad `no-retry-no-error.bad.tsx`: one failure leaves the list empty forever.
- Tests: Good one request for three readers, retry succeeds after a failure (fixed `failRate` sequence); `fetch-per-component` three requests.
- Terms: cache, deduplication, retry, backoff, fetching-library.
- spotIt: Network tab (duplicate requests), the Resources / Leaks tab, Timeline request starts.
- Troubleshooting: describe, order, prevent; the lesson names what fetching libraries add (cache, dedupe, retry, invalidation) without naming any product.
- Versions: `versions.same`; note the 19 `use` + Suspense model (a06); source https://react.dev/learn/synchronizing-with-effects#fetching-data.
- Field Guide: existing `async/same-request-many-times`: add `i03`.
- Concept: link `async-order`.
- E2E wrong result: `fetch-per-component` shows "Requests: 3".

## i04 useRef: DOM refs, focus and mutable values
- Folder `intermediate/i04-use-ref`, after `i03`; lab `shop` (dialog); controls `mount`, `strict`.
- Good `EditDialog.good.tsx`: an "Edit product" dialog: focus moves to the first field on open, Tab stays inside the dialog, Escape closes, focus returns to the button that opened it; a render counter kept in a ref (not state), shown with a note.
- Bad `ref-read-in-render.bad.tsx`: reads `inputRef.current.value` during render (null on the first render; the demo catches and shows the error). Bad `no-focus-return.bad.tsx`: closing the dialog leaves focus on `body`. Bad `ref-instead-of-state.bad.tsx`: a counter in a ref; the screen does not update.
- Tests (user-event): Good focus on open, trap, Escape, focus back on the opener; `no-focus-return` focus on `body` after close; `ref-instead-of-state` screen shows 0 after clicks.
- Terms: use-ref, dom-ref, focus-management, focus-trap, mutable-value.
- spotIt: `document.activeElement` in the Console, Accessibility pane, keyboard-only walk.
- Troubleshooting: describe, inspect.
- Versions: `changed`: r18 `forwardRef` to pass a ref to a child input; r19 `ref` as a plain prop; note `forwardRef` is no longer needed in 19 (a10 goes deeper); `newIn19: true`; source https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop.
- Field Guide: `dom-refs/ref-current-is-null` (seed, D: i04 Good and `ref-read-in-render`); `a11y/focus-lost-after-close` (seed "Focus lost after closing a dialog"); `dom-refs/widget-breaks-on-rerender` (seed "Third-party widget breaks on re-render", no demo).
- Concept: link `semantic-dom`.
- E2E wrong result: `no-focus-return` leaves focus on the page body.

## i05 useReducer and impossible states
- Folder `intermediate/i05-use-reducer`, after `i04`; lab `shop` (checkout); controls `mount`, `strict`, `step`.
- Good `Checkout.good.tsx`: `useReducer` with `type State = { status: 'idle' } | { status: 'submitting' } | { status: 'error'; message: string } | { status: 'done'; orderId: string }`; actions typed; the screen shows exactly one state.
- Bad `boolean-soup.bad.tsx`: `isLoading`, `isError`, `isDone` booleans; a fast retry leaves "Loading" and "Error" both on screen. Bad `mutating-reducer.bad.tsx`: the reducer mutates and returns the same object; the screen does not update.
- Tests: Good never shows two states; `boolean-soup` shows both texts after the fixed sequence; `mutating-reducer` shows no change after dispatch.
- Terms: use-reducer, reducer, action, discriminated-union, impossible-state.
- spotIt: Timeline dispatch lines, React DevTools hooks (reducer state), TypeScript exhaustiveness check.
- Troubleshooting: inspect, prevent (a union type).
- Versions: `versions.same`; source https://react.dev/learn/extracting-state-logic-into-a-reducer.
- Field Guide: existing `typescript/impossible-state-reachable`: add `i05` and a demo (i05 Good and `boolean-soup`).
- Concept: link `snapshot`.
- E2E wrong result: `boolean-soup` shows "Loading" and "Error" together.

## i06 Context basics
- Folder `intermediate/i06-context-basics`, after `i05`; lab `chat` (one room); controls `mount`, `strict`.
- Good `ChatTheme.good.tsx`: a `CurrentUserContext` provided at the top; deep `MessageItem` reads it; composition (passing `children`) instead of drilling through `RoomLayout`.
- Bad `outside-provider.bad.tsx`: one `MessageItem` rendered outside the provider shows the default "Guest". Bad `prop-drilling.bad.tsx`: the user passed through five components that do not use it (shown in a "props passed through" counter).
- Tests: Good every item shows the user; `outside-provider` shows "Guest" for one item.
- Terms: context, provider, default-value, composition, prop-drilling.
- spotIt: React DevTools (find the nearest provider above), context value in the Components panel.
- Troubleshooting: locate, owner.
- Versions: `changed`: r18 `<Ctx.Provider value>`; r19 `<Ctx value>` as the provider; `newIn19: true`; source https://react.dev/blog/2024/12/05/react-19#context-as-a-provider.
- Field Guide: `context/value-is-default` (seed, D: i06 Good and `outside-provider`).
- Concept: link `data-flow`.
- E2E wrong result: `outside-provider` shows "Guest".
