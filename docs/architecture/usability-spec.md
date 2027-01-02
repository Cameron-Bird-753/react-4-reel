# Usability spec: wide lesson page, StrictMode off by default, section rail, the React update cycle

Status: accepted (owner, 2026-12-08). Campaign `usability`, battle `r4r-m20-usability`.

## 0. Goal and rules for every order

The owner uses the app on a wide screen (2752 px) and still finds it hard to follow what renders and why. Overall goal of the app (overview.md): learners **read** React code and **see** what React does. This campaign makes the lesson page roomier and easier to move around, removes noise from the Timeline by default, and adds one model of the React update cycle (Trigger, Render, Commit, Paint, Effects) that the demo, a guide page and the lessons all point to.

Rules (every order):
- Plain CSS; every colour is a token from `index.css` (`src/theme.test.ts` guards this). State shown by colour is also shown in words or a text marker.
- No new packages, no installs, no network. `frontend/node_modules` is a read-only shared folder; `package.json` and `package-lock.json` stay unchanged.
- Keyboard and screen reader: real buttons and links, visible focus, `aria-current` / `aria-pressed` where a state is shown.
- Tests exist for each behaviour (vitest + Testing Library, quiet output). Lesson text is not rewritten beyond what an order names.
- This spec extends `engine-spec.md`; where they differ, this spec wins. Order 1 updates `engine-spec.md` section 10 and `lesson-spec.md` section 1 for the layout.

## 1. Full width, 60/40 columns, wrapping code (order r4r-1102)

- `.app` uses the whole window width (`width: 100%`, `box-sizing: border-box`, side padding about 1.5rem). The 80vw rule goes. Prose keeps its 80ch measure.
- `.variant-view`: code column 60 %, demo column 40 % (`minmax(0, 6fr) minmax(0, 4fr)`); below 60rem the columns stack as today.
- Code viewer wraps long lines (owner screenshot: a highlight note pushed far right, past the visible area):
  - `.code-pre` loses `min-width: max-content`; `.code-line-content` uses `white-space: pre-wrap` and `overflow-wrap: anywhere` and may shrink (`min-width: 0`). A wrapped line continues inside the content column, so the line number stays on the first visual row and the continuation lines line up with the code, not with the number.
  - The highlight note is no longer pushed to the far right (`margin-left: auto` goes). It shows on its own row directly under its line, indented to the code column (e.g. the line wraps with `flex-wrap: wrap` and the note has `flex-basis: 100%` plus a left indent equal to the number column). Still italic, warn colour, and still text.
  - The diff mark (`+` / `~`) stays on the code row: give the note `order: 1` (or render the mark before the note) so the mark does not wrap below the note.
  - No sideways scroll in the code viewer at any width (the React 18 / 19 viewers and the Field Guide use the same component and wrap too).
- Docs: `engine-spec.md` section 10 and `lesson-spec.md` sections 1 and 3 (code viewer) say "full width, 60/40, code wraps, notes under their line"; the `engine.css` comment above `.versions-changed` that says the viewers scroll sideways is updated.

## 2. StrictMode off by default, button on every lesson (order r4r-1103)

- New store `frontend/src/app/uiPrefs.ts`, localStorage key `r4r.ui.v1`, JSON `{ "strictMode": boolean, "demoTourDismissed": boolean }` (order r4r-1109 adds the second field; unknown fields are kept). Same pattern as `practiceProgress.ts`: missing, invalid or unreadable storage gives the defaults; a failed write keeps the value in memory. Defaults: `strictMode: false`. Exports a getter, a setter (partial patch), a `subscribe` for `useSyncExternalStore`, and a reset used only by tests.
- `DemoLab` reads `strictMode` from the store instead of its own `useState(true)`. The StrictMode button is shown in **every** demo (lessons, Field Guide, guide page), whatever `controls` lists; its label stays `StrictMode on` / `StrictMode off` with `aria-pressed`. Pressing it writes the store and restarts the session (as today). The choice is remembered across lessons and reloads.
- `'strict'` stays a valid `Control` value so lesson files do not change; a comment in `types.ts` says it no longer changes anything.
- A one-line hint under the controls bar, shown only while StrictMode is on (and not while the section 3 callout is shown): "StrictMode is on: lines marked (dev-only re-run) are React's extra development calls and do not happen in production." With StrictMode off there is no hint (the button label says it).
- Tests: there is no global test setup, so every test file that renders a DemoLab and depends on StrictMode, or presses the StrictMode button or the section 3 callout, resets the store and calls `localStorage.clear()` in `afterEach`. Tests that relied on the old default turn StrictMode on explicitly (set the store before render) or drop a click that used to turn it off; tests that asserted the old default (or the button being hidden without the `strict` control) assert the new behaviour. No other assertion is removed. Fix only what the suite flags.
- Text that assumes StrictMode starts on (exactly these; nothing else in lesson text changes):
  - `lessons/advanced/a04-batching/variants.ts` prediction "Turn StrictMode off, then click ..." -> "With StrictMode off (the default), click ..." (and the a04 e2e test that asserts the old text).
  - `lessons/advanced/a12-dashboard-capstone/index.tsx` "leave StrictMode on to see the analytics count reach two" -> "turn StrictMode on to see the analytics count reach two".
  - `lessons/intermediate/i09-subscriptions/index.tsx` "turn StrictMode off first if you want the count to start at one" -> "with StrictMode off (the default) the count starts at one".
  - `fieldguide/entries/rendering/renders-twice-in-dev.tsx` step "Turn StrictMode off in the demo controls and press Reset: ..." -> "With StrictMode off (the default), press Reset: ..." and the step before it says to turn StrictMode on first.

## 3. "Needs StrictMode" callout (order r4r-1104)

- `Variant` gets an optional `needsStrictMode?: true`: the variant's point (a double render, a double effect run, a double send) only shows with StrictMode on.
- When the selected variant has it and the store says off, `VariantView` shows a callout at the top of the demo column (above the prediction card or the demo): "This example is meant to be watched with StrictMode on (React's extra development calls)." and a button **Turn StrictMode on** that sets the store (the demo restarts). With StrictMode on the callout is hidden.
- Flag exactly these variants (`<lessonId>:<variantId>`; ids repeat across lessons, so tests compare pairs): `b10:bad-side-effect-in-render`, `b18:good`, `a11:good`, `a11:effect-not-idempotent`, `a12:seeded-dashboard-bugs`. Field Guide files need no edit: `react-19/effects-run-twice-after-upgrade` reuses the a11 variant objects, and `renders-twice-in-dev` / `analytics-sent-twice` have no demo.

## 4. Section rail and Back to top (order r4r-1105)

- New `engine/SectionRail.tsx`, rendered by `LessonPage` only. The variant view is wrapped in a section with id `section-demo` (label "Demo"), so the rail targets are: Demo, then the seven `LESSON_SECTIONS` in their order. The existing jump list under the header stays.
- Markup: `<nav aria-label="Page sections">` with an ordered list of links (same `jumpToSection` scroll), plus a **Back to top** button. Back to top scrolls the window to the top (smooth; guard `window.scrollTo` for jsdom) and moves focus to the lesson `h1` (`tabIndex={-1}`).
- Current section: on scroll (passive listener, at most once per animation frame) and on mount, the current target is the last one whose top is at or above 40 % of the window height; default the first. Its link gets `aria-current="location"`, bold text and a visible text marker (e.g. `>`), not colour alone.
- Progress: a thin vertical track beside the list whose fill shows how far down the page the reader is (`scrollY / (scrollHeight - innerHeight)`, 0 when the page does not scroll); decorative, `aria-hidden`.
- Placement: `position: fixed`, right edge, vertically centred.
  - Window 100rem or wider: about 10rem wide with the full section names; the lesson page reserves that room on the right (padding) so the rail never covers content.
  - 60rem to 100rem: compact (about 2.5rem): the progress track, one marker per section and Back to top; the section name stays the link's accessible name and shows as a tooltip on hover and focus. The page reserves the compact width.
  - Below 60rem: no rail; only a fixed Back to top button at the bottom right, shown once the reader has scrolled more than one window height.
- Listeners are removed on unmount.

## 5. The React update cycle: model and guide page (order r4r-1106)

### 5.1 Data: `frontend/src/engine/cycle.ts`
`CYCLE_STEPS` (this order, these ids): `trigger`, `render`, `commit`, `paint`, `effects`. Each step: `id`, `title`, `plain`, `technical`, `timeline` (what the Timeline shows), `dom` (what the DOM panel shows), `next` (one short sentence: what usually comes next). Text (use as written):

| id | title | plain | technical | timeline | dom | next |
|---|---|---|---|---|---|---|
| trigger | Trigger | Something asks React to update: the first mount, or a state setter or dispatch called from an event handler, an effect or a timer. Nothing on the page changes yet. | A state update is queued on the component's hook and React schedules a render. Updates queued together (in one event, timeout or promise callback) are batched into one render (automatic batching, React 18 and later). If the new value equals the old one (Object.is), React can skip the render: the Timeline then shows a setState line with no render after it. | `setState ...` or `dispatch ...` lines. The first mount has no trigger line. | Nothing changes yet. | React renders the components that need it. |
| render | Render | React calls your component function, and by default the functions of the components inside it. The function reads props and state and returns a description of what the page should look like. It only calculates: nothing is put on the page. | React calls the component and builds a new element tree, then compares it with the previous one (reconciliation) to find the smallest set of DOM changes. Render must be pure: same inputs, same output, no side effects. In development, StrictMode calls it twice to expose impure renders. | `render <Component>` lines. | Nothing changes yet. | React commits the differences to the page. |
| commit | Commit | React applies the changes it worked out to the real page: it adds, changes or removes elements. Only what differs is touched. | In the commit phase React updates the DOM, attaches refs, and runs layout effects (useLayoutEffect) and their cleanups, all before the browser paints. A component that leaves the tree is unmounted here. | `commit (mount)`, `commit (update)` or `commit (nested-update)` (a layout effect set state), `layout effect run`, `layout cleanup`, `unmount` lines. Layout effect lines come just before the commit line; unmount lines are written after the cleanups. | Lines say added, changed or removed, and those elements flash. | The browser paints the new page. |
| paint | Paint | The browser draws the updated page on screen. This is the moment the user sees the change. React writes no line here. | After the commit the browser recalculates layout and paints. Layout effects always run before this point, so they can measure without flicker. Normal effects usually run after it; after a click or key press React may run them before the paint, so never rely on that order. | No line: it is the gap between the commit lines and the effect lines. | No new lines; the change is now visible in the demo. | React runs the effects whose dependencies changed. |
| effects | Effects | After the commit, usually once the page is shown, React runs your effects: code that keeps something outside React in step (timers, subscriptions, requests). Before an effect runs again, its previous cleanup runs. | useEffect callbacks run after the commit (usually after paint) when their dependencies changed (or after every commit without a dependency array). The previous run's cleanup runs first; on unmount only cleanups run. An effect that sets state starts a new cycle at Trigger. In development StrictMode runs setup, cleanup, setup once on mount. | `cleanup <Component>#n` and `effect run <Component>#n (...)` lines. | Nothing, unless an effect sets state: then a new cycle starts. | Nothing, unless an effect or a later event sets state: then the cycle starts again at Trigger. |

`stepForEvent(event: TraceEvent): CycleStepId | null`: `set-state`, `dispatch` -> trigger; `render` -> render; `commit`, `unmount`, and `effect-run` / `cleanup` with `layout: true` -> commit; `effect-run` / `cleanup` without layout -> effects; `resource-start`, `resource-stop` -> null (exported `OUTSIDE_CYCLE_TEXT`: "Outside the cycle: a timer, listener, request or subscription started or stopped, usually from an effect or an event handler."). Typed so a new `TraceEvent` kind fails the type check until it is mapped.

`LESSON_CYCLE: Record<string, CycleStepId[]>` (lesson id -> steps the lesson is about; lessons not listed have none):
b05 commit, paint; b06 render, commit; b07 render, commit; b08 render; b09 trigger, render; b10 trigger, render, commit, paint; b11 commit; b12 trigger, render; b13 trigger, render; b15 render, commit; b16 commit; b17 effects; b18 effects; b19 trigger, effects; b20 render, commit, effects; i01 trigger, render; i02 render, effects; i03 trigger, effects; i04 render, commit; i05 trigger, render; i06 render; i07 trigger, render; i08 render, effects; i09 trigger, effects; i10 render, commit; i11 commit, paint, effects; i12 render, commit, effects; a01 render, commit; a02 render; a03 render; a04 trigger, render, commit; a05 trigger, render; a06 render, commit; a07 trigger, render, commit; a08 trigger, render; a09 commit; a10 render, commit; a11 render, effects; a12 render, commit, effects; r11 render, commit.

`CONCEPT_CYCLE: Record<string, CycleStepId[]>`: pure-render render; snapshot trigger, render; identity render, commit; effects-sync effects.

### 5.2 Guide page `#/react-cycle`
- Route `{ name: 'react-cycle'; step?: CycleStepId }` from `#/react-cycle` and `#/react-cycle?step=<id>` (an unknown step falls back to the first). Breadcrumb: "How React updates". A top bar link "How React updates" (after Drills) and a Reference link on the home page.
- Page `frontend/src/guide/ReactCyclePage.tsx`: `h1` "How React updates the page"; one intro paragraph (the five steps in one sentence, and "the Timeline in every lesson shows four of these steps as lines; Paint has no line"). Guide styles go in `engine.css` (covered by `theme.test.ts`).
- Diagram: an ordered list of the five steps as boxes in a row with arrows between them (CSS; wraps on narrow windows) and a note under it: "An effect or an event that sets state starts the cycle again at Trigger." Each box is a button that selects its step; the selected one has `aria-current="step"`, a bold border and the visible words "(you are here)".
- Moving picture `frontend/src/guide/CyclePicture.tsx`, between the note and the step panel, drawn with the kit in `visuals/draw.tsx`: the five stations with a token that travels, and below them the component, the page (DOM), the screen and a timer outside React. The example is `count` going from 0 to 1: the component has the new value at Render, the page changes at Commit, the screen at Paint, and at Effects the old timer stops and a new one starts. It shows the selected step and keeps no step of its own. Play / Pause (paused at the start, "Play again" on the last step) walks the steps through the page's `onStepChange`, one per `STEP_MS.normal`, and stops at Effects; choosing a step by hand pauses it. ARIA as in `ScenePlayer`: a named group, the drawing as `role="img"` labelled by its caption, and the caption is not announced while it plays. Reduced motion switches the transitions off. The text says that `useLayoutEffect` runs at Commit, before the paint, and that `useEffect` can run before the paint after a click or key press.
- Step panel for the selected step: `h2` title, then Plain, Technical, "In the Timeline", "In the DOM panel", "Usually next", and "Lessons about this step" (links to every lesson whose `LESSON_CYCLE` entry has the step, "b10: Render and commit" style, from the lesson registry). Previous / Next buttons (disabled at the ends). Selecting a step updates `?step=` with `replaceState` and a `hashchange` event, like the lesson variant switch.
- "Try it" section: the demo `frontend/src/lessons/guide/CycleCounter.demo.tsx` (a demo file per `isDemoFile`; not registered as a lesson) shown with `CodeViewer` (source via `?raw`) and `DemoLab` (controls `mount`, `step`) in the 60/40 grid. Demo: a counter with `useState` from `@lab/react`, a `+1` button using an updater, and a `useEffect` on `[count]` that starts a 1-second `setTimeout` ("pretend autosave") and clears it in its cleanup. Steps above the demo: 1. Open the Timeline tab and press Pause timeline. 2. Click +1 in the demo. 3. Press Next event and read each line: setState (Trigger), render (Render), commit (Commit), cleanup and effect run (Effects); the timer lines are outside the cycle. 4. Open the DOM tab and click +1 again: only the count text changes.

## 6. Cycle strip in the Timeline (order r4r-1107)

- `panels/CycleStrip.tsx`, shown in `TimelinePanel` between the actions and the paused note. One compact row of five chips (short titles, arrows between, wraps only if very narrow), labelled "Where this line sits in the update cycle". The demo column is crowded: keep it one row.
- The current line is the selected line if any, otherwise the newest shown line (when paused: the last revealed one). Its step (from `stepForEvent`) gets `aria-current="step"`, a bold border and the word "(now)". A line with no step (timer, listener, request, subscription) marks the step of the nearest earlier line that has one, with "(last)" instead of "(now)". Under the row one sentence, shown only while the Timeline is paused or a line is selected: "Just happened: <title>. <plain, first sentence> Usually next: <next>"; for a line with no step, `OUTSIDE_CYCLE_TEXT` followed by "(after <title>)" when an earlier step exists. No events: the row has no marked step and, when paused, the sentence "Waiting for the first event."
- Pause + Next event therefore walks the cycle one line at a time; the strip follows each revealed line.
- Each step title links to `#/react-cycle?step=<id>` in a new tab (`target="_blank" rel="noopener noreferrer"`) so the demo session is not lost; the link text says "(opens the guide)" for screen readers (visually hidden is fine).
- The selected-line help (`Line N: ... - means: ...`) adds "Step: <title>." when the line has a step.

## 7. Links back from lessons and concepts (order r4r-1108)

- Lesson header (under the plain goal), when `LESSON_CYCLE` has the lesson: "In the React update cycle, this lesson is about:" then one link per step, in cycle order, to `#/react-cycle?step=<id>` (same tab).
- Technical section: at its top, for the same lessons, one paragraph: "Where this fits: <titles joined by ' -> '>. See How React updates for each step." with the link to `#/react-cycle`.
- Concept page: for cards in `CONCEPT_CYCLE`, a line under the title "In the React update cycle:" with one link per step.
- The guide's "Lessons about this step" (section 5.2) already links back the other way.

## 8. "How to read this demo" box (order r4r-1109)

- Lesson pages only: `LessonPage` renders it full width between the section jump list and the variant view (not in the sticky demo column, which is already crowded). The Field Guide and the guide page do not show it. Shown until dismissed.
- Content (as written):
  - Title "How to read this demo".
  - "The demo on the right is the code on the left, running for real. Use it, then read the four tabs:"
  - "DOM: the real page elements. Each line says added, changed or removed, and the changed elements flash."
  - "Timeline: every step React takes, in order. The strip on top shows where each line sits: Trigger, Render, Commit, Paint, Effects."
  - "Render map: the demo's components as boxes. After each click it shows which of them rendered, and why. Step back to see earlier moments again." (`render-map-spec.md`)
  - "State & leaks: hook values now, plus timers, listeners and requests still running. Anything left here after Unmount is a leak."
  - "Three steps: 1. Read 'What you are looking at'. 2. Press Pause timeline, do one thing in the demo, then press Next event line by line. 3. Switch to a Bad variant and repeat the same steps."
  - A link "How React updates" to `#/react-cycle`.
  - Button **Got it**: hides the box and stores `demoTourDismissed: true` in `r4r.ui.v1` (section 2 store).
- When dismissed, a one-line button "How to read this demo" in the same place shows the box again (it then has Got it again); it does not change the stored value until Got it is pressed.
