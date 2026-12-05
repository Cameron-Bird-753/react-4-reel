# Lesson specs for battle r4r-m7-beginner (b13, b14, b15, b16, b17, b19, b20)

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

## b13 Events and forms
- Folder `beginner/b13-events-forms`, after `b12`; lab `shop` (checkout form); controls `mount`, `strict`. TypeScript.
- Good `CheckoutForm.good.tsx`: controlled `name` and `quantity` inputs with `onChange`, each with a `<label>`; `quantity` parsed with `Number(...)`; `onSubmit` calls `event.preventDefault()` and shows "Ordered <n> x <name>" on screen; the demo renders the form twice ("Order A", "Order B") to show each form keeps its own values.
- Bad `value-without-onchange.bad.tsx`: `value={name}` with no `onChange`; typing changes nothing and React warns. Bad `undefined-to-controlled.bad.tsx`: `useState()` starts `undefined`, then becomes a string; React warns about changing an uncontrolled input to controlled. Bad `getelementbyid-read.bad.tsx`: both forms use the same element `id` and read with `document.getElementById`; submitting "Order B" shows Order A's name. Bad `string-quantity.bad.tsx`: total = `quantity + 1` with the raw string, showing "21" for 2 + 1.
- Tests: Good typing updates, submit shows the order line for each form; `value-without-onchange` keeps the old value after typing (and a console warning, spied); `getelementbyid-read` shows A's name for B; `string-quantity` shows "21".
- Terms: controlled-input, uncontrolled-input, on-change, prevent-default, form-submit, event-object.
- Plain picture: a form where the clerk (React) writes what you say; if the clerk never listens, the form never changes.
- spotIt: Console warning text explained line by line, React DevTools props of the input (`value`), Elements panel (duplicate ids).
- Troubleshooting: describe, inspect, prevent.
- Versions: `changed`: r18 = `onSubmit` with `preventDefault`; r19 = `<form action={fn}>` (the function gets `FormData`, no page reload); note: lesson a07 covers form actions; `newIn19: true`; source https://react.dev/reference/react-dom/components/form.
- Field Guide: `forms/input-wont-type` (D: b13 Good and `value-without-onchange`); `forms/uncontrolled-to-controlled`; `forms/page-reloads-on-submit` (cause: no `preventDefault` in 18 style; 19 `action` note); `forms/number-input-gives-string` (D: b13 Good and `string-quantity`).
- Concept: link `data-flow`.
- E2E wrong result: `getelementbyid-read` shows Order A's name after submitting Order B.

## b14 Semantic HTML and accessibility: div vs button
- Folder `beginner/b14-semantic-html`, after `b13`; lab `shop` ("Add to cart"); controls `mount`. TypeScript.
- Good `AddToCart.good.tsx`: `<button>` "Add to cart" per product, a labelled quantity input, a real link "Details" with `href`, a visible focus outline; a live line "Cart: N items" (`aria-live="polite"`).
- Bad `div-onclick.bad.tsx`: `<div onClick>` "Add to cart"; Tab skips it, Enter and Space do nothing. Bad `tabindex-half-fix.bad.tsx`: `div` with `tabIndex={0}` and `onKeyDown` for Enter only; Space does nothing, the role is still not a button. Bad `link-without-href.bad.tsx`: `<a onClick>` without `href` plus `outline: none` in an inline style; no keyboard focus, no outline.
- Tests (Testing Library + user-event): Good the button has role `button`, Tab reaches it, Enter and Space add; `div-onclick` has no `button` role and Tab does not reach it; `tabindex-half-fix` Enter adds but Space does not; `link-without-href` is not focusable by Tab.
- Terms: semantic-html, accessibility, accessible-name, role, focus-outline, screen-reader, accessibility-tree.
- Plain picture: a door handle everyone can find vs a hidden button only mouse users can press.
- spotIt: Tab through the demo; DevTools Accessibility pane / accessibility tree; Lighthouse accessibility audit; name `eslint-plugin-jsx-a11y` as the lint rule set (not installed in this repo, owner decision 2026-12-04).
- Troubleshooting: describe (keyboard steps), locate, prevent.
- Versions: `versions.same`; source https://react.dev/reference/react-dom/components/common#applying-css-styles and https://react.dev/learn/writing-markup-with-jsx; the web standard links are allowed (developer.mozilla.org).
- Field Guide: `a11y/cant-reach-with-tab` (D: b14 Good and `div-onclick`); `a11y/screen-reader-says-nothing`; `a11y/focus-outline-gone`; `a11y/input-without-label` (D: b14 Good and a variant with a placeholder as label only if a Bad variant shows it; else no demo).
- Concept: `semantic-dom` (model 8; Visual: a `button` with keyboard, focus and name "for free" beside a `div` with none).
- E2E wrong result: `div-onclick` cannot be reached with Tab (focus skips to the next control).

## b15 Lists and keys
- Folder `beginner/b15-lists-keys`, after `b14`; lab `shop` (product list with notes); controls `mount`, `strict`. TypeScript.
- Good `ProductNotes.good.tsx`: each row has a product name and an uncontrolled "note" input; "Sort by price", "Delete first", "Add product" buttons; `key={product.id}`.
- Bad `index-keys.bad.tsx`: `key={index}`; type a note in the "Tea" row, then "Sort by price": the note now sits in another product's row. Bad `random-keys.bad.tsx`: `key={Math.random()}`; every keystroke in a controlled filter re-creates all rows (the DOM panel flashes every row) and a row input loses focus. Bad `missing-key.bad.tsx`: no key; React warns in the Console.
- Tests: Good the note stays with "Tea" after sort and delete; `index-keys` note appears in the wrong row; `random-keys` the row input is not the focused element after typing one character; `missing-key` console warning (spied).
- Terms: key, list-rendering, identity, reconciliation.
- Plain picture: name tags on coats in a cloakroom vs numbering coats by hook position.
- spotIt: DOM panel flashes (added / removed rows), React DevTools key shown on each row, Console key warning.
- Troubleshooting: locate, inspect, hypothesis.
- Versions: `versions.same`; source https://react.dev/learn/rendering-lists.
- Field Guide: `lists/typed-text-jumps-row` (D: b15 Good and `index-keys`); `lists/missing-key-warning` (D: b15 Good and `missing-key`); `lists/duplicate-key-items-vanish`; `lists/whole-list-flashes`; `state/state-leaks-wrong-item` (seed "State leaks into the wrong item after reorder").
- Concept: link `identity`.
- E2E wrong result: `index-keys` shows the Tea note in another row after sorting.

## b16 Showing, hiding and resetting
- Folder `beginner/b16-show-hide-reset`, after `b15`; lab `shop` (customer note form); controls `mount`, `strict`. TypeScript.
- Good `CustomerNote.good.tsx`: a "Show draft" toggle that hides with CSS (`hidden`) so the draft survives; "Switch customer" passes `key={customerId}` to the form so it resets on purpose; the Timeline shows mount/unmount for the switch only.
- Bad `component-inside-component.bad.tsx`: the `NoteInput` component is defined inside the parent function; every keystroke creates a new component type, the input unmounts and loses focus and text. Bad `unmount-loses-draft.bad.tsx`: `{show && <Draft />}`; hiding and showing again loses the draft. Bad `no-reset-on-switch.bad.tsx`: switching customer keeps the previous customer's draft (same position, same type, no key).
- Tests: Good draft survives hide/show, resets on switch; `component-inside-component` input loses focus after one character; `unmount-loses-draft` empty after toggle; `no-reset-on-switch` shows the old draft for the new customer.
- Terms: mount, unmount, component-identity, key-reset, conditional-rendering.
- Plain picture: a whiteboard that is wiped when carried out of the room vs covered with a cloth.
- spotIt: Timeline mount/unmount lines, React DevTools (component re-created: new instance), State tab.
- Troubleshooting: order, inspect, hypothesis.
- Versions: `versions.same`; source https://react.dev/learn/preserving-and-resetting-state.
- Field Guide: `rendering/subtree-resets-focus-lost` (D: b16 Good and `component-inside-component`); `state/reset-or-persist-wrong` (seed "State reset when it should persist / persisted when it should reset", D: b16 Good and `no-reset-on-switch`).
- Concept: link `identity`.
- E2E wrong result: `no-reset-on-switch` shows the previous customer's draft.

## b17 useEffect 1: mount and dependencies
- Folder `beginner/b17-effect-deps`, after `b16`; lab `clock`; controls `mount`, `strict`, `step`. TypeScript.
- Good `StepClock.good.tsx`: a clock with a "step" select (1 s / 5 s): the interval effect lists `step` in its deps; the effect run count is shown on screen; a "settings" object is created inside the effect, not in deps.
- Bad `no-deps-array.bad.tsx`: the effect has no deps array; it re-runs on every tick (run count grows each second). Bad `missing-dep.bad.tsx`: deps `[]` while the interval uses `step`; after choosing 5 s the clock still adds 1 (stale value); a plain comment says the `exhaustive-deps` rule would flag it (the rule is off for `*.bad.tsx` in `eslint.config.js`; no disable comment). Bad `object-in-deps.bad.tsx`: `options = { step }` made in render and listed in deps, and the effect sets state, so it loops; a guard stops after 50 runs and shows "Stopped after 50 runs (endless loop)".
- Tests (fake timers): Good run count stays at its mount value (1, or 2 with StrictMode on: a dev-only re-run) while ticking and changes when `step` changes; `no-deps-array` run count grows with ticks; `missing-dep` still adds 1 after choosing 5 s; `object-in-deps` shows the stop message.
- Terms: use-effect, dependency-array, stale-closure, exhaustive-deps, effect-run.
- Plain picture: a standing order at the bank: you only change it when the amount changes.
- spotIt: Timeline "deps changed: n" lines (with Pause), the hooks lint rule message, Console logs in the effect.
- Troubleshooting: order, inspect, prevent (lint rule).
- Versions: `versions.same`: StrictMode runs effects twice on mount in development since 18; source https://react.dev/learn/synchronizing-with-effects and https://react.dev/learn/removing-effect-dependencies.
- Field Guide: `effects/effect-runs-every-render` (seed, D: b17 Good and `no-deps-array`); `effects/effect-uses-old-value` (seed, D: b17 Good and `missing-dep`).
- Concept: `effects-sync` (model 6; Visual: React on one side, the outside world (timer, window, server) on the other, the effect as the bridge with setup and cleanup). Existing b18 links to it: add `effects-sync` to b18's `concepts` (a one-line change in b18's `index.tsx`, allowed in this order).
- E2E wrong result: `missing-dep` still adds 1 per tick after choosing 5 s.

## b19 Async in effects: out-of-order responses
- Folder `beginner/b19-async-effects`, after `b18`; lab `shop` (search); controls `mount`, `strict`, `slowNetwork`. TypeScript.
- Good `SearchIgnore.good.tsx`: an effect on `query` fetches with `fakeApi` and an `ignore` flag set in the cleanup; loading and error states shown; a "Delays" select ("Random", "First request slower", "Second request slower") as in b04. Good `SearchAbort.good.tsx`: the same with `AbortController`; the cleanup aborts (the Timeline shows the stop of the request resource).
- Bad `last-response-wins.bad.tsx`: no ignore flag; typing "sho" then "shoe" with "First request slower" shows the "sho" results under the query "shoe". Bad `no-loading-error.bad.tsx`: no loading and no error state; with `failRate` 1 the list stays empty with no message. Bad `set-after-unmount.bad.tsx`: unmount during the request; the response still calls setState (the Timeline shows a setState after unmount).
- Tests (fixed delays): both Good end with "shoe" results; `last-response-wins` shows "sho" results under "shoe"; `no-loading-error` shows no error text after the failure; `set-after-unmount` emits a set-state event after the unmount event (read the bus).
- Terms: race-condition, abort-controller, cleanup, loading-state, error-state, stale-response.
- Plain picture: b04's letters again, now inside a component that may have left the room.
- spotIt: Network throttling, the slow-network slider, Timeline response order (with Pause), the Leaks tab.
- Troubleshooting: order, hypothesis, prevent.
- Versions: `versions.same`; note `use` with Suspense in 19 is a different model (lesson a06); source https://react.dev/learn/synchronizing-with-effects#fetching-data and https://react.dev/learn/you-might-not-need-an-effect#fetching-data.
- Field Guide: existing `async/old-results-appear` and `effects/late-update-after-unmount`: add `b19` to their `lessons`; new `async/spinner-never-stops` (seed); `async/same-request-many-times` (seed); `async/await-in-useeffect` (seed, cause: async function passed directly to `useEffect`); `async/data-flashes-then-disappears` (seed).
- Concept: link `async-order` and `effects-sync`.
- E2E wrong result: `last-response-wins` shows "sho" results under the query "shoe".

## b20 Debug kit 2 and beginner capstone
- Folder `beginner/b20-debug-kit-2`, after `b19`; lab `shop` (Clock + Shop mini app); controls `mount`, `strict`, `slowNetwork`, `step`. TypeScript.
- Good `MiniShop.good.tsx`: a small app (header clock, product list with notes, search, cart count, "Add to cart" buttons) with no known bugs.
- Bad `six-seeded-bugs.bad.tsx`: the same app with six seeded bugs, one per earlier lesson: interval without cleanup (b18), search race (b19), index keys (b15), `div` button (b14), two owners of the cart count (b09), direct DOM edit undone by React (b11). Each bug is marked in `highlights` only after the learner reveals it (the highlights stay in the variant; the lesson text hides the answers in a "Bug hunt" list of six `<details>` items in `whatBreaks`, each with the symptom to look for, the 7 filled steps and the question the learner would ask an AI agent).
- Tests: Good: clock stops ticking after unmount, search ends with the latest query, notes stay with their rows; Bad: at least three of the six bugs are visible in tests (cart counts disagree, note moves after sort, a tick after unmount).
- Terms: react-devtools, profiler, highlight-updates, error-message, minified-error.
- Plain picture: a practice fire drill: six small fires, one method.
- spotIt: React DevTools Components (hooks, "rendered by"), Highlight updates, Profiler basics (record, commit list), StrictMode, the hooks lint rule, reading a React error message and its link.
- Troubleshooting: all seven steps, plus the "ask an AI agent" box filled for one bug.
- Versions: `versions.same`; note React 19 error reporting changes (root options `onCaughtError` / `onUncaughtError`), source https://react.dev/blog/2024/12/05/react-19 ; leave it out if unsure of the details.
- Field Guide: `errors/objects-not-valid-child` (seed); `rendering/too-many-re-renders` (seed); existing `rendering/zero-on-screen` (b07): add `b20` to its `lessons`.
- Concept: link `ownership`, `async-order`, `identity`, `semantic-dom`, `effects-sync`.
- E2E wrong result: the Bad variant's cart counts disagree after two adds.
