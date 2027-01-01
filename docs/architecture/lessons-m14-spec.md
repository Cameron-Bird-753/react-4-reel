# Lesson specs for battle r4r-m14-intermediate (i07, i08, i09, i10, i11, i12)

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

## i07 Context over-rendering
- Folder `intermediate/i07-context-rerender`, after `i06`; lab `chat` (rooms, typing); controls `mount`, `strict`.
- Good `ChatRooms.good.tsx`: two contexts (user, typing draft) with memoised values; the room list does not re-render while typing; render counts shown per component.
- Bad `new-value-object.bad.tsx`: one context with `value={{ user, draft, setDraft }}` created each render; every subscriber re-renders on each keystroke (render counts climb together). Bad `one-big-context.bad.tsx`: everything in one context; the same effect with a memoised but too broad value.
- Tests: Good room list render count stays after typing five characters; `new-value-object` room list count grows by five or more.
- Terms: re-render, memoisation, context-splitting, referential-equality.
- spotIt: React DevTools "Highlight updates", Profiler "Why did this render?", Timeline render lines.
- Troubleshooting: order, hypothesis.
- Versions: `versions.same`; source https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions.
- Field Guide: `context/everything-rerenders-when-typing` (seed, D: i07 Good and `new-value-object`).
- Concept: link `identity`.
- E2E wrong result: `new-value-object` room list render count grows while typing.

## i08 Custom hooks and the rules of hooks
- Folder `intermediate/i08-custom-hooks`, after `i07`; lab `chat`; controls `mount`, `strict`.
- Good `useOnlineStatus.good.tsx`: a custom hook `useRoomMessages(roomId)` used by two components; each gets its own state; hook order always the same; the State tab shows the hook list.
- Bad `hook-in-condition.bad.tsx`: `if (showDraft) useState(...)`; toggling shifts the hook list; an on-screen table shows "slot 2 was 'draft', now 'scroll'" before React throws (the demo's error boundary shows the message). Bad `shared-state-assumption.bad.tsx`: two components using the same custom hook expect to share state; they do not.
- Tests: Good both components work; `hook-in-condition` shows the boundary message after toggling; `shared-state-assumption` shows two different values.
- Terms: custom-hook, rules-of-hooks, hook-order.
- spotIt: the hooks lint rule, React DevTools hooks list, the error text.
- Troubleshooting: inspect, prevent (lint rule).
- Versions: `versions.same`; source https://react.dev/learn/reusing-logic-with-custom-hooks and https://react.dev/reference/rules/rules-of-hooks.
- Field Guide: existing `errors/hooks-count-changed`: add `i08` and the demo (i08 Good and `hook-in-condition`).
- Concept: link `snapshot`.
- E2E wrong result: `hook-in-condition` shows the error message after toggling.

## i09 Subscriptions
- Folder `intermediate/i09-subscriptions`, after `i08`; lab `chat` (live messages); controls `mount`, `strict`, `step`.
- Good `LiveRoom.good.tsx`: subscribes with `fakeSocket(room).subscribe` in an effect and unsubscribes in the cleanup; switching rooms leaves one subscription; the Leaks tab shows one socket.
- Bad `no-unsubscribe.bad.tsx`: no cleanup; switching rooms twice gives three subscriptions and each message appears three times. Bad `subscribe-in-render.bad.tsx`: subscribes during render; StrictMode doubles it and each message renders and subscribes again; a module-level guard stops after 20 subscriptions and shows "Stopped: subscribing in render".
- Tests (fake timers): Good one copy per message after two switches; `no-unsubscribe` duplicates; the resource tracker shows the extra subscriptions.
- Terms: subscription, unsubscribe, websocket, resource-leak.
- spotIt: Leaks tab, Timeline start/stop lines, Memory tab (growing listeners).
- Troubleshooting: order, owner, prevent.
- Versions: `versions.same`; StrictMode remount since 18; source https://react.dev/learn/synchronizing-with-effects#subscribing-to-events.
- Field Guide: existing `effects/handler-fires-many-times`: add `i09`; new `performance/memory-grows` (seed "Memory grows over time").
- Concept: link `effects-sync`, `ownership`.
- E2E wrong result: `no-unsubscribe` shows a message three times after two switches.

## i10 Error boundaries
- Folder `intermediate/i10-error-boundaries`, after `i09`; lab `chat`; controls `mount`.
- Good `SafeWidgets.good.tsx`: each chat widget in its own error boundary (a class component in the demo file) with a "Try again" reset; a broken widget shows a fallback, the rest keep working; errors from a click handler are caught with `try/catch` and shown.
- Bad `one-boundary-for-all.bad.tsx`: a single boundary around all widgets; one widget throws during render and the fallback replaces every widget. Bad `boundary-misses-handler.bad.tsx`: expects the boundary to catch an error thrown in `onClick`; it does not; a `window` `error` listener added by the demo (section 0) shows "Reached window, not the boundary: <message>".
- Tests: Good only one widget shows the fallback; `one-boundary-for-all` none of the widgets remain; `boundary-misses-handler` the fallback does not appear and the "Reached window" line does.
- Terms: error-boundary, fallback, render-error, event-handler-error.
- spotIt: Console error with component stack, React DevTools (boundary in the tree).
- Troubleshooting: describe, locate, prevent.
- Versions: `changed`: r18 errors logged twice (re-thrown) in dev; r19 one log, root options `onCaughtError` / `onUncaughtError`; note "verify the details on the linked page; leave out what is unclear"; source https://react.dev/blog/2024/12/05/react-19#error-handling.
- Field Guide: `errors/whole-page-blank` (seed, D: i10 Good and `one-boundary-for-all`); `errors/boundary-does-not-catch` (seed).
- Concept: none.
- E2E wrong result: `one-boundary-for-all` shows no widgets after the error.

## i11 useLayoutEffect vs useEffect
- Folder `intermediate/i11-layout-effect`, after `i10`; lab `chat` (tooltip on a message); controls `mount`, `strict`, `step`.
- Good `Tooltip.good.tsx`: the tooltip measures its height in `useLayoutEffect` and places itself above or below before paint; no wrong position is ever painted.
- Bad `measure-in-effect.bad.tsx`: the same with `useEffect`; one paint shows the tooltip in the wrong place (the demo counts "frames shown in the wrong place" with a layout check), visible as a flicker with a slowed loop. Bad `heavy-layout-effect.bad.tsx`: a heavy loop in `useLayoutEffect` blocks paint (a timing line shows the delay).
- Tests: assert the bus order (jsdom has no paint): Good shows `layout effect run` before the commit that repositions; `measure-in-effect` uses a plain `effect run`. The on-screen wrong-place counter (a `requestAnimationFrame` probe) is browser-only and not tested.
- Terms: use-layout-effect, paint, layout, flicker.
- spotIt: Timeline (layout effect run before effect run), Performance panel paint markers.
- Troubleshooting: order, hypothesis.
- Versions: `versions.same`; source https://react.dev/reference/react/useLayoutEffect.
- Field Guide: `rendering/layout-flicker` (new: "Something jumps or flickers right after it appears").
- Concept: link `effects-sync`.
- E2E wrong result: the `measure-in-effect` code and summary name `useEffect` and its Timeline shows `effect run` where Good shows `layout effect run`.

## i12 Debug kit 3 and intermediate capstone
- Folder `intermediate/i12-debug-kit-3`, after `i11`; lab `chat`; controls `mount`, `strict`, `step` (sockets only, no request for the slider to slow down).
- Good `TeamChat.good.tsx`: the Team Chat lab app (rooms, users, presence, theme, live messages) with no known bugs.
- Bad `seeded-chat-bugs.bad.tsx`: six seeded bugs: context value object (i07), no unsubscribe (i09), derived state via effect (i02), focus not returned (i04), missing error boundary (i10), hook in a condition (i08). `whatBreaks` has a "Bug hunt" of six `<details>` with the symptom, the filled 7 steps and the question to an AI agent.
- Tests: Good: one subscription after room switches, focus returns; Bad: at least three bugs visible in tests.
- Terms: profiler-flamegraph, why-did-this-render, render-cause.
- spotIt: Profiler flamegraph and ranked chart, "Why did this render?", Highlight updates, Leaks tab.
- Troubleshooting: all seven steps.
- Versions: `versions.same`; source https://react.dev/reference/react/Profiler.
- Field Guide: none new (links to existing entries).
- Concept: link `identity`, `effects-sync`, `ownership`.
- E2E wrong result: the Bad variant shows a message twice after a room switch.
