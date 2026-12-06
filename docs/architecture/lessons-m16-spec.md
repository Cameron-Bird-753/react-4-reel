# Lesson specs for battle r4r-m16-advanced (a07, a08, a09, a10, a11, a12)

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

## a07 Actions and forms in React 19
- Folder `advanced/a07-actions`, after `a06`; lab `dashboard` (settings form); controls `mount`, `strict`, `slowNetwork`.
- Good `SettingsForm.good.tsx`: `<form action={...}>` with `useActionState` (result and error), `useFormStatus` in the submit button (disabled while pending), `useOptimistic` for the new widget name with rollback on failure (`failRate` fixture).
- Bad `optimistic-no-rollback.bad.tsx`: a hand-made optimistic update that never rolls back on failure; the wrong name stays. Bad `double-submit.bad.tsx`: no pending state; two fast clicks send two requests.
- Tests: Good the optimistic name rolls back after a failure and the button is disabled while pending; `optimistic-no-rollback` keeps the wrong name; `double-submit` two requests.
- Terms: action, use-action-state, use-form-status, use-optimistic, form-data.
- spotIt: Network (two requests), Timeline, React DevTools hooks.
- Troubleshooting: order, prevent.
- Versions: `changed`: r18 `onSubmit` + state for pending/error; r19 form actions with `useActionState`, `useFormStatus`, `useOptimistic`; `newIn19: true`; source https://react.dev/reference/react/useActionState and https://react.dev/reference/react/useOptimistic.
- Field Guide: `async/optimistic-not-rolled-back` (seed, D: a07 Good and `optimistic-no-rollback`); existing `forms/page-reloads-on-submit`: add `a07`.
- Concept: link `async-order`.
- E2E wrong result: `optimistic-no-rollback` keeps the wrong name after the failure.

## a08 External stores and useSyncExternalStore
- Folder `advanced/a08-external-stores`, after `a07`; lab `dashboard` (live metrics store); controls `mount`, `strict`.
- Good `MetricsStore.good.tsx`: a tiny store module (subscribe / getSnapshot) updated by `fakeSocket`; widgets read it with `useSyncExternalStore`; all widgets show the same value in each commit.
- Bad `effect-copy-of-store.bad.tsx`: widgets copy the store into state in an effect; during a fast burst two widgets show different values in one commit (tearing shown with a "values in this commit" line). Bad `snapshot-new-object.bad.tsx`: `getSnapshot` returns a new object each call; React warns and re-renders endlessly (guard stops after 50).
- Tests: Good values equal; `effect-copy-of-store` shows a mismatch in at least one commit (fixed burst); `snapshot-new-object` shows the guard message.
- Terms: external-store, tearing, snapshot-function, subscribe.
- spotIt: Timeline, Console warning about `getSnapshot`, React DevTools.
- Troubleshooting: order, hypothesis.
- Versions: `versions.same`: `useSyncExternalStore` since 18; source https://react.dev/reference/react/useSyncExternalStore.
- Field Guide: `state/widgets-disagree-mid-update` (new: "Two widgets show different values for a moment").
- Concept: link `ownership`.
- E2E wrong result: `snapshot-new-object` shows the guard message.

## a09 Portals, bubbling and accessible dialogs
- Folder `advanced/a09-portals`, after `a08`; lab `dashboard` (widget settings dialog); controls `mount`, `strict`.
- Good `WidgetDialog.good.tsx`: the dialog renders with `createPortal` into a node owned by the demo (inside the demo canvas, not `document.body`, so the demo cleans it up); `role="dialog"`, `aria-modal`, labelled title, focus trap and focus return; a click in the dialog bubbles to the React parent (an on-screen log shows it).
- Bad `outside-click-closes.bad.tsx`: an "outside click" handler on the DOM parent closes the dialog on any click, because React events bubble through the React tree, not the DOM tree; the demo shows the confusion. Bad `no-dialog-semantics.bad.tsx`: a `div` overlay without role, label or focus handling; screen reader and keyboard users are lost.
- Tests: Good focus trapped and returned, dialog role and name; `outside-click-closes` closes on an inside click; `no-dialog-semantics` has no `dialog` role.
- Terms: portal, event-bubbling, modal-dialog, aria-modal.
- spotIt: Elements panel (where the portal node lives), React DevTools tree (where it sits in React), Accessibility pane.
- Troubleshooting: locate, order.
- Versions: `versions.same`; source https://react.dev/reference/react-dom/createPortal.
- Field Guide: existing `a11y/focus-lost-after-close`: add `a09`.
- Concept: link `semantic-dom`.
- E2E wrong result: `outside-click-closes` closes the dialog on an inside click.

## a10 useId, useImperativeHandle and ref as a prop
- Folder `advanced/a10-ids-and-refs`, after `a09`; lab `dashboard`; controls `mount`, `strict`.
- Good `FieldGroup.good.tsx`: `useId` for label/input pairs in a repeated widget; a `ChartPanel` exposes `reset()` with `useImperativeHandle` and receives `ref` as a plain prop (19).
- Bad `hardcoded-ids.bad.tsx`: two copies of the widget share `id="name"`; clicking the second label focuses the first input. Bad `exposed-dom-node.bad.tsx`: the parent reaches into the child's DOM node and changes it; React later overwrites it (b11 again, through a ref).
- Tests: Good each label focuses its own input; `hardcoded-ids` second label focuses the first input.
- Terms: use-id, use-imperative-handle, ref-as-prop, forward-ref.
- spotIt: Elements panel (duplicate ids), Accessibility pane (label association).
- Troubleshooting: locate, prevent.
- Versions: `changed`: r18 `forwardRef((props, ref) => ...)`; r19 `function ChartPanel({ ref })`; `newIn19: true`; source https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop and https://react.dev/reference/react/useId.
- Field Guide: `react-19/forwardref-everywhere` (seed "forwardRef everywhere / ref not passed").
- Concept: link `semantic-dom`.
- E2E wrong result: `hardcoded-ids` second label focuses the first input.

## a11 StrictMode deep dive and 18 -> 19 migration traps
- Folder `advanced/a11-strictmode-migration`, after `a10`; lab `dashboard`; controls `mount`, `strict`.
- Good `Analytics.good.tsx`: an analytics effect that is idempotent (dedupe by id) and cleans up; with StrictMode on, one event is sent; a migration checklist box lists the 19 removals with links.
- Bad `effect-not-idempotent.bad.tsx`: sends an event on mount without dedupe; StrictMode shows two sends in development. Bad `legacy-api-call.bad.tsx`: static code for `ReactDOM.render`, string refs and `defaultProps` on a function component, shown as text with the 19 behaviour (removed / ignored) per the upgrade guide; the live part shows `defaultProps` ignored (fallback text missing) only if React 19 really ignores it for function components (verify in a test; otherwise show text only).
- Tests: Good one send with StrictMode on; `effect-not-idempotent` two sends.
- Terms: strict-mode, idempotent, migration, legacy-root-api.
- spotIt: StrictMode on/off, Timeline dev-only re-run lines, Console deprecation warnings.
- Troubleshooting: describe, prevent.
- Versions: `changed`: r18 `ReactDOM.render` deprecated with a warning; r19 removed; `defaultProps` for function components removed; source https://react.dev/blog/2024/04/25/react-19-upgrade-guide.
- Field Guide: `react-19/render-is-not-a-function` (seed), `react-19/proptypes-defaultprops-ignored` (seed), `react-19/effects-run-twice-after-upgrade` (seed, D: a11 Good and `effect-not-idempotent`); existing `effects` entry for analytics if present, else `effects/analytics-sent-twice` (seed "Analytics/log sent twice in dev").
- Concept: link `effects-sync`.
- E2E wrong result: `effect-not-idempotent` shows two sends.

## a12 Advanced capstone: review the Dashboard
- Folder `advanced/a12-dashboard-capstone`, after `a11`; lab `dashboard`; controls `mount`, `strict`, `slowNetwork`, `step`.
- Good `OpsDashboard.good.tsx`: the Ops Dashboard lab app (widget grid, filter, live feed, settings dialog) with no known bugs.
- Bad `seeded-dashboard-bugs.bad.tsx`: eight seeded bugs: memo with new props (a02), blocking filter (a05), promise in render (a06, guarded), no optimistic rollback (a07), store copied in effect (a08), dialog without semantics (a09), duplicate ids (a10), non-idempotent effect (a11). `whatBreaks` has a "Review" of eight `<details>` items in Field Guide categories, each with the symptom, the evidence (which panel shows it) and the review comment the learner would write.
- The editor sandbox from the curriculum is not part of this order (needs a package approval); the lesson says "editor: planned".
- Tests: Good: no duplicate ids, one send with StrictMode; Bad: at least four bugs visible in tests.
- Terms: code-review-comment, severity.
- spotIt: all panels and tools of the course, in the order of the 7 steps.
- Troubleshooting: all seven steps.
- Versions: `versions.same`; source https://react.dev/learn.
- Field Guide: none new.
- Concept: link all eight concept cards.
- E2E wrong result: the Bad variant shows duplicate ids (second label focuses the first input).
