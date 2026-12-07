# Lesson engine: build spec (foundation phase)

Status: accepted (owner, 2026-12-04). Implements `lesson-spec.md` and `docs/decisions/instrumentation.md`. Each foundation task names the sections it needs; read only those. Paths are under `frontend/src/`.

## 1. Folders and ownership
| Folder | Holds | Built by |
|---|---|---|
| `app/` | hash router, home, track pages, progress store | r4r-1001 |
| `engine/` | lesson types, lesson check, lesson page, code viewer, sections | r4r-1001 (types), r4r-1007 |
| `lab/` | bus, values store, JSX wrapper (r4r-1002); traced hooks `react.ts`, `owner.ts` (r4r-1003); resource tracker, services, settings (r4r-1004) | r4r-1002..1004 |
| `panels/` | DemoLab, controls, event text, TimelinePanel (r4r-1005); DomPanel, StatePanel (r4r-1006) | r4r-1005, r4r-1006 |
| `lessons/` | `index.ts` registry; `<track>/<id>-<short>/` per lesson; `__fixtures__/` test demos | r4r-1001 (registry), r4r-1009 (b18) |
| `fieldguide/` | entries, concept cards, glossary, troubleshooting card, pages | r4r-1008, r4r-1009 (content) |
| `practice/` | spot-the-bug drill data and page (practice-spec section 2) | r4r-1070 |

Rules for all tasks: no new packages; no network; plain CSS (one file per area is fine); every interactive control is a real `<button>`, `<input>` or link with a visible label; state shown by colour is also shown as text. Panels and stores update in a microtask: tests wait with `findBy...`/`waitFor` (no `act` warnings in the output).

**Demo file**: a file under `src/lessons/` or `src/fieldguide/entries/` named `*.good.tsx`, `*.bad.tsx` or `*.demo.tsx`, or any non-test `.tsx` file under `src/lessons/__fixtures__/`. Only demo files are traced (§5). A lesson's `index.tsx` (Plain, Technical, ...) is not a demo file.

The app is used through the dev server (`npm run dev`): a production build has no `Profiler` timings and no StrictMode re-runs, so commit lines and dev-only re-runs do not appear there (the README says so).

## 2. Lesson types (`engine/types.ts`)
The types of `lesson-spec.md` §2 (`Variant`, `Lesson`, `CodeReview`) with these changes:
- `Lesson.track` also allows `'reading'`.
- `Lesson.versions.source` is `string | string[]` (one react.dev page per claim).
- `Lesson.troubleshooting?: TroubleshootingNotes` with `TroubleshootingNotes = { describe?: string; locate?: string; owner?: string; inspect?: string; order?: string; hypothesis?: string; prevent?: string }` (the 7 steps of `curriculum.md` "Troubleshooting method", in order).
- `TRACKS`: `beginner`, `intermediate`, `advanced`, `reading` with display names "Beginner", "Intermediate", "Advanced", "Reading & Reviewing". `LABS`: `clock` "Clock & Counter", `shop` "Shop", `chat` "Team Chat", `dashboard` "Ops Dashboard", `none` "No lab".
- `Variant` also has a required `summary` (one or two plain sentences: what the demo shows and why), shown above the code on the page (section 10).
- `validateLesson(lesson): string[]` returns one readable problem per rule broken (empty = valid): at least one good and one bad variant; unique variant ids; every variant has a non-empty `summary`; `spotIt`, `review` and `learnMore` not empty; every `review[i].answer` is a valid index of its `choices`.

## 3. Routes and progress (`app/`)
Hash routes (`#/...`); unknown route shows "Page not found" with a link home.
| Route | Page |
|---|---|
| `#/` | heading "react-4-reel", the four tracks with lesson count and visited count, links to Field Guide, Concepts, Glossary |
| `#/track/<track>` | lessons of the track in registry order, grouped by lab; each shows id, title, plainGoal and "visited" / "not started" as text |
| `#/lesson/<id>` | the lesson page (r4r-1007; until then the lesson title and "Lesson page coming soon") |
| `#/field-guide`, `#/field-guide/<id>`, `#/concepts`, `#/concepts/<id>`, `#/glossary` | r4r-1008 (until then "coming soon") |
Every page has a top bar with "Home" and the breadcrumb (Track > Lab > Lesson where it applies).

Progress: localStorage key `r4r.progress.v1`, value `{ [lessonId]: { visited: boolean, reviewCorrect: number } }`. API (`app/progress.ts`): `getProgress()`, `markVisited(id)`, `recordReview(id, correctCount)`, `subscribeProgress(cb)`. Missing, unparsable or wrong-shaped data reads as `{}` and is never thrown; nothing else is persisted.

## 4. Trace bus and values store (`lab/bus.ts`, `lab/values.ts`)
```ts
type Who = { comp: string; instance: number };           // instance: 1, 2, ... per name, in mount order
type TraceEvent = { seq: number; t: number; devRerun?: boolean } & (
  | ({ kind: 'render' } & Who)
  | { kind: 'commit'; phase: 'mount' | 'update' | 'nested-update' }
  | ({ kind: 'effect-run'; effect: number; layout: boolean; deps: 'mount' | 'none' | number[] } & Who)
  | ({ kind: 'cleanup'; effect: number; layout: boolean } & Who)
  | ({ kind: 'unmount' } & Who)
  | ({ kind: 'set-state'; hook: number; from: unknown; to: unknown } & Who)   // to = 'updater fn' for function updaters
  | ({ kind: 'dispatch'; hook: number; action: unknown } & Who)
  | { kind: 'resource-start'; id: number; type: ResourceType; label: string; owner: Who | null }
  | { kind: 'resource-stop'; id: number }
);
```
- `effect` is the 1-based number of the traced `useEffect`/`useLayoutEffect` call in that component; `hook` the 1-based number of the traced hook call. `deps`: `'mount'` on first run, `'none'` when no deps array, else the 0-based indexes that changed (`Object.is`).
- `labBus`: `emit(e)` (adds `seq` 1, 2, ... and `t` = ms since the last `clear()`), `amend(seq, { devRerun: true })`, `getEvents()`, `subscribe(cb) => unsubscribe`, `clear()` (also restarts `seq`).
- `labValues`: per instance `{ comp, instance, mounted, hooks: { hook: number; kind: 'state' | 'reducer' | 'ref' | 'memo' | 'callback' | 'context'; value: unknown }[] }`, updated on each render of that instance and on unmount; `getSnapshot()` (stable object between changes), `subscribe`, `clear()`; plus `demoMounted` flag (`setDemoMounted`, read by the tracker, §8).
- Both notify subscribers in one batch per microtask, never synchronously during a render (the panels live in another React root).

## 5. Component wrapper (`lab/jsx-runtime.ts`, `vite.config.ts`)
How the shim knows which component calls a hook (no stack parsing):
- An inline Vite plugin in `vite.config.ts` (`enforce: 'pre'`, no package) resolves `react/jsx-runtime` and `react/jsx-dev-runtime` to `src/lab/jsx-runtime.ts` when the importer is a demo file (§1). Compare the importer id with any `?query` removed and `\` turned into `/`. All other files keep React's runtime, so demo source stays plain React (only `@lab/react` differs).
- `lab/jsx-runtime.ts` exports `jsx`, `jsxs`, `jsxDEV` and `Fragment` (both runtimes resolve to it) and passes React's functions through, except that a plain function component type (not a class, not an object such as `memo`/`lazy`/context) is replaced by a wrapper. Wrappers are cached per type (`WeakMap`), so element type identity is stable; a type created anew on each render gets a new wrapper, exactly as unwrapped. The wrapper's `displayName` is the component's name (`displayName || name`, a trailing `$<digits>` removed, else `Anonymous`).
- The wrapper, on every call: one internal `useRef` for the instance record; emits `render`; sets the module's current instance; calls the component with the same props; restores the previous current instance in `finally`; then its internal hooks, declared after the component call so they run after the component's own: a passive `useEffect` as the unmount marker (its cleanup schedules `unmount` in a microtask and the event is cancelled if the same effect runs again, see §7) and any commit bookkeeping.
- The instance number is assigned once per instance record. React 19 normally reuses the hooks of the first render call for StrictMode's second call; if a test shows it does not, assign the number at the first commit instead, so StrictMode never creates a second instance.
- `traceComponent(Component)` exported from `lab/jsx-runtime.ts` wraps a component explicitly (DemoLab and tests use it).
- `vite.config.ts` sets `build.minify: false` so names survive a build.
- Limits (in a code comment): components inside `memo`, `forwardRef` or class components are not traced (their hooks behave normally); demo files do not hot-update (Fast Refresh), reload the page after editing one.

## 6. Traced hooks (`lab/react.ts`, `lab/owner.ts`)
- `useState`, `useReducer`, `useEffect`, `useLayoutEffect`, `useRef`, `useMemo`, `useCallback`, `useContext` are replaced by traced versions; every other export stays React's own; `lab/react.ts` exports exactly React's names (no extra exports). Outside a wrapped component a traced hook behaves exactly as the real hook and emits nothing.
- Same behaviour as React: same return values; `useState` setter and `useReducer` dispatch are wrapped once per real function (`WeakMap`), so they are stable across renders; refs, memo and callback identities unchanged. No extra React hooks inside traced hooks (only the wrapper has internal hooks).
- Events: setters emit `set-state` (from = value of the last render), dispatch emits `dispatch`; effects emit `effect-run` before running the user's function and `cleanup` before running the returned cleanup; values go to `labValues` on each render.
- `lab/owner.ts`: `getCurrentOwner(): Who | null` returns the instance while a traced effect function or its cleanup runs, else `null` (the resource tracker uses it, §8).
- `src/lab/react.test.tsx`: the key-set test stays; the identity test becomes "the eight hooks are traced (differ from React's) and every other export is React's own".
- Lint: the traced hooks forward a deps variable to the real hook; disable `react-hooks/exhaustive-deps` on those lines only, with a comment why.

## 7. StrictMode and order
- Order is the order React 19 actually uses; `commit` comes from DemoLab's `<Profiler onRender>`, which React calls after the layout effects of the tree. Expected on a mount: `render` events, layout `effect-run`s, `commit`, passive `effect-run`s; on unmount: cleanups, then `unmount`. The first order test confirms this; if React 19.3.1 differs, follow React and say so in a code comment.
- React 19 dev StrictMode calls each component twice per render and runs effects mount -> cleanup -> mount once when StrictMode is an ancestor of the effects. DemoLab mounts `<StrictMode>` outside `<Profiler>` for that reason (section 9): lesson a11's Bad demo must show two sends. With StrictMode off the `<Profiler>` is the root element. The second call of the same instance in one render pass is marked `devRerun`. The simulated disconnect also runs the wrapper's own unmount marker; because the marker reconnects right away, the pending `unmount` is cancelled and the cleanups since the last run of that instance, plus the re-runs that follow, are marked `devRerun` (via `amend`). The simulation never emits `unmount` and never creates a second instance.
- Tests cover a fixture component with state and an effect in StrictMode on and off: exact event kinds in order, one instance, and `devRerun` only on StrictMode's extra events.

## 8. Resource tracker and simulated services (`lab/resources.ts`, `lab/services.ts`, `lab/settings.ts`)
- `ResourceType = 'interval' | 'timeout' | 'listener' | 'subscription' | 'request'`. Record: `{ id, type, label, owner: Who | null, alive: boolean, startedAt }`; labels like `setInterval 1000 ms`, `window resize listener`, `socket room general`, `request /products`.
- `startTracking(container: HTMLElement) => stop`: patches `setInterval`, `setTimeout`, `clearInterval`, `clearTimeout` on `globalThis` (and on `window` if it is a different object) and `addEventListener`/`removeEventListener` on `window` and `document`; `stop()` restores the exact originals. One session at a time: starting a new one stops the active one first.
- A call is tracked only if made while an owner is set (§6) or during a DOM event dispatched inside `container` (owner `null`). "During an event": a capture listener on `container` sets a flag and a bubble listener on `container` clears it (a microtask also clears it); the demo's React root is a child of `container`. Everything else (React, the app shell, tests) passes through untracked. A timeout stops being alive when it fires or is cleared; a listener when removed with the same type, function and capture flag.
- `labResources`: `getSnapshot()`, `subscribe`, `clear()`, `isLeak(record)`: alive and (owner unmounted per `labValues`, or owner `null` and `demoMounted` false). Emits `resource-start` / `resource-stop` on the bus.
- `labSettings`: `{ networkDelayMs: number }` (default 600) with `get`, `set`, `subscribe`.
- `fakeApi<T>(path, { delayMs?, failRate?, signal?, random? }, fixtures)`: resolves with the fixture for `path` after `delayMs ?? networkDelayMs`; rejects with `Error('Request failed: <path>')` when `random() < failRate`; honours `AbortSignal` (rejects with an `AbortError` `DOMException`, stops the timer); tracked as `request` while pending.
- `fakeSocket(room, { intervalMs? })`: `subscribe(cb) => unsubscribe`; each subscription emits made-up messages on its own interval, tracked as `subscription` until unsubscribed. Message authors are invented role names, never real names.

## 9. DemoLab, controls and panels (`panels/`)
- `<DemoLab Demo={...} controls={lesson.controls} />` renders: the controls bar, the demo container, and tabs "DOM", "Timeline", "State & leaks" (ARIA tablist; arrow keys move between tabs).
- Panel bounds: each tab's content keeps a maximum height of `min(28rem, 50vh)` and scrolls inside it, so the controls bar and demo stage never move. DomPanel keeps its action row above a scrolled tree and log; StatePanel scrolls its body; the Timeline scrolls only `ol.timeline-lines`, and its actions row and line help stay above it. The open help body scrolls inside the panel so the list keeps a minimum height. The Timeline keeps at most the last 300 lines and says `N older lines hidden`.
- Each mount makes a fresh child `div` inside the container and a new root on it (`createRoot`); `root.render(<StrictMode><Profiler id="demo" onRender={...}><Traced/></Profiler></StrictMode>)` when StrictMode is on and `<Profiler id="demo" onRender={...}><Traced/></Profiler>` when off (section 7: React 19 only runs the dev effect cycle when StrictMode is an ancestor of the effects), with `Traced = traceComponent(Demo)`. Root unmount is deferred to a microtask (never during another render) and removes its own child `div` afterwards; a pending unmount from an earlier mount (the app's own StrictMode, a variant switch) never touches the newer root. Bus, values and resources are cleared when a new session starts; tracking stops after the old root has unmounted.
- Controls: **Reset** (always shown): unmount, clear bus, values and resources, mount anew. **Mount/Unmount** (`'mount'`): toggles only the demo (and `demoMounted`), keeps the logs, so leaks stay visible. **StrictMode on/off** (`'strict'`, default on): changes the mode, then Reset. **Slow network** (`'slowNetwork'`): slider 0-3000 ms bound to `labSettings.networkDelayMs`. **Step** (`'step'`): toggles the same paused state as the Timeline's **Pause timeline** button.
- DomPanel: a `MutationObserver` on the container (child list, attributes, character data, subtree). Shows the demo's current DOM as an indented tree (tag, id/class, short text) and a log, newest last: `+0.42 s added <li> "Tick 3"`, `removed`, `changed attribute class`, `changed text "3" -> "4"`. Nodes changed by the latest batch get a class for 600 ms (added green, removed red, changed amber) and the log says the word. Buttons "Pause" / "Resume" and "Clear log".
- TimelinePanel: one line per bus event, text from `panels/eventText.ts` `eventText(e, events)`; `devRerun` events end with ` (dev-only re-run)`. An "N events" count sits by the actions; while paused it also says how many lines are shown. The list follows the newest line only while the reader is at the bottom; after a scroll-up a "Jump to newest" button appears and following resumes when clicked (or when the reader scrolls back to the bottom). **Pause timeline** is always shown (fixed label, `aria-pressed` while paused), whatever the lesson's `controls`; while on, a text line says "Timeline paused: the demo keeps running". Paused freezes the shown lines: new events wait ("N waiting"), "Next event" reveals one, turning pause off shows all, and "Clear" empties the queue as well as the list. The paused state and the revealed count live in DemoLab, so a tab switch keeps them. Each line is a button; selecting one sets `aria-pressed` and shows `Line N: <line> - means: <plain sentence>` under the actions, where N is the line's position in the visible list. A `<details>` "What do these lines mean?" lists one plain sentence per `TraceEvent` kind (a `Record` over the union, so a new kind fails the type check) and notes the dev-only re-run. The selected line and the paused state are also shown as text, never colour only.
- StatePanel: per instance (mounted first, then unmounted marked "unmounted"): each traced hook `kind` and a value preview (JSON-like, at most 80 characters). Section "Alive resources": type, label, owner, age; leaks have a red style and the text `LEAK: owner unmounted` (or `LEAK: demo unmounted`).
- Event text (`eventText`): instance label `Clock` for instance 1, `Clock (2)` for others. Lines: `render Clock`, `commit (mount)`, `effect run Clock#1 (first run)`, `effect run Clock#1 (no deps array)`, `effect run Clock#1 (deps changed: 0, 2)`, `layout effect run ...`, `cleanup Clock#1`, `unmount Clock`, `setState Clock hook 1 (3 -> 4)`, `dispatch Clock hook 2 ({"type":"tick"})`, `start interval "setInterval 1000 ms" by Clock`, `stop interval "setInterval 1000 ms" (resource 3)`. A stop line takes the type and label from its matching start event in the list; when that start is not there it falls back to `stop resource 3`.

## 10. Lesson page and code viewer (`engine/`)
- Layout as `lesson-spec.md` §1: top bar (breadcrumb Track > Lab > Lesson `<id>`: `<title>`), directly under the header the section jump list (`LessonJumpList`), then left the variant switch, the "What you are looking at" summary and the code viewer, right the sticky demo column with a bounded height and its own scroll, below the sections in this order with `h2` headings: Plain, Technical, What breaks & why, How to spot it, React 18 vs 19, Code review, Want to know more? There is no separate "React 18 vs 19" link in the header: the jump list has it. Below a 60rem window the columns stack and the demo column stops being sticky and bounded.
- Variant switch: radio group; labels `Good: <label>` / `Bad: <label>`. The chosen variant is in the URL (`#/lesson/b18?v=bad-no-cleanup`) so a link opens it. Build the switch + code viewer + DemoLab block as a reusable component (`engine/VariantView.tsx`); the field guide reuses it. Under the switch and above the code, a "What you are looking at" box (`aria-live="polite"`) names the kind in words (Good/Bad) and shows the selected variant's `summary`.
- Predictions (practice-spec section 3): `VariantView` takes a `predict` prop that only `LessonPage` passes. When it is set and the selected variant has a `prediction`, a "Predict first" checkbox (on by default, remembered in `r4r.practice.v1` through `practiceProgress.ts`) and the question replace the demo column. Choosing a choice mounts the demo and shows a result line: `Correct` / `Incorrect` in words, the prediction's `explain`, and a "Check the Timeline" button that opens the Timeline tab. The Field Guide never passes `predict`, so its demo is never hidden.
- Break it (practice-spec section 4): on a Good variant a "Break it" button opens the lesson's Bad variants as mistakes. Each entry is the Bad variant's label plus, when `entries` contains one, the name (`symptom`) of the Field Guide entry whose `demo.bad` is that variant. Choosing a mistake selects that Bad variant with "Diff vs Good" on and adds `You broke: <label>` to the summary box; "Fix it" returns to the first Good variant. The state is derived from the chosen variant id and cleared when the selection changes any other way (the switch, Back, a `?v=` link). The pages own the registry: `LessonPage` passes `fieldGuideEntries`, `EntryPage` passes its `entries` prop, and the engine imports only the type. The Field Guide never passes `predict`, so a break on an entry page still shows its demo.
- Code viewer: shows `variant.source` with `@lab/react` replaced by `react` (same line count); `prism-react-renderer` `Highlight`, language `tsx`, line numbers; `highlights` mark their lines and show the note beside them (text, not colour only). On bad variants a "Diff vs Good" toggle marks lines that differ from the first good variant (own small line diff, LCS; marks as text, e.g. `+` and `~`).
- How to spot it: each `spotIt` item as tool + numbered steps; r4r-1008 adds the troubleshooting card here.
- React 18 vs 19: `same`, then `changed` as two code blocks rendered with `CodeViewer` (labels "React 18 code" / "React 19 code") in two equal `minmax(0, 1fr)` columns that stack below 60rem, with the note spanning both, "New in 19" badge when `newIn19`, and each `source` as link text.
- Code review: each question with its snippet (code viewer, no highlights), choices as radio buttons, "Check"; then correct/incorrect as text plus `why`; the number answered correctly is saved with `recordReview`.
- Want to know more?: the prompt in a read-only block plus "Copy prompt" (`navigator.clipboard.writeText`; on failure select the text and say "Press Ctrl+C").
- Opening the page calls `markVisited(id)`.

## 11. Field guide, concept cards, glossary, troubleshooting card (`fieldguide/`)
- Entry type as `lesson-spec.md` §11; files `fieldguide/entries/<category>/<id>.tsx` (the entry module; demo variants beside it as `*.good.tsx`/`*.bad.tsx`, or reused from a lesson folder), collected with `import.meta.glob` (eager, entry modules only) into a registry that also checks each `id` equals its file name. Category ids: `rendering`, `state`, `effects`, `async`, `lists`, `dom-refs`, `forms`, `a11y`, `context`, `performance`, `errors`, `typescript`, `react-19`. `validateEntry(entry, lessonIds)`: at least one cause with at least one `howToConfirm` and a `fix`; every linked lesson id exists.
- Field Guide page: search box (matches `symptom`, `plainSymptom`, cause text; case-insensitive), category filter, track filter (via linked lessons), "Start from what you see": entries listed by `plainSymptom`. Entry page: symptom, plain symptom, causes with how-to-confirm steps and fix, links to lessons and concepts; with a `demo`, `VariantView` (§10).
- Concept card: `fieldguide/concepts/<id>.tsx` exporting `{ id, title, Plain, Technical, Visual, lessons }` (ids from `lesson-spec.md` §10); list page and card page. A link to a card that does not exist yet shows the concept name as plain text.
- Glossary: `fieldguide/glossary.ts` `{ [termId]: { term, plain, technical } }`; page sorted by term. `<Term id="...">text</Term>` renders the text as a `<dfn>` with the plain meaning available on focus and hover and a link to the glossary entry. A test renders every lesson's `Technical` and every concept card's `Technical` and fails if a `<Term>` id has no glossary entry.
- Troubleshooting card (`fieldguide/TroubleshootingCard.tsx`): the 7 steps with their names and one-line meaning; filled-in notes (`TroubleshootingNotes`) shown under their step, empty steps shown short. "Ask an AI agent" box: turns the notes into one question (pattern of `curriculum.md` "asking well") with a copy button.

## 12. Practice: drills (`practice/`, practice-spec section 2)
- Route `#/drills` (top-bar link "Drills", page title "Spot the bug"); the breadcrumb is "Spot the bug".
- Data: `practice/types.ts` `Drill = CodeReview` (engine/types.ts) plus `id` and `entryId`; one file per `ENTRY_CATEGORIES` id at `practice/drills/<category>.ts`, each default-exporting a `Drill[]`. `practice/drills.ts` collects them into `drillsByCategory` and `allDrills`. At least two drills per category that has Field Guide entries (30 now); a test checks unique ids, an answer inside `choices`, and an `entryId` that exists in the same category.
- Modes: "Daily five" and "By category". `practice/daily.ts` `dailyFive(drills, date)` is a seeded shuffle (FNV-1a of `date:id`) by the local `YYYY-MM-DD` from `todayStamp()`, so the same five drills run all day; "By category" filters the same drills by Field Guide category. A drill shows its snippet in `CodeViewer`, the choices as radio buttons, "Check", then Correct / Incorrect in words with the `why` and a link to the entry; the page shows "N of M solved".
- Progress: localStorage key `r4r.practice.v1`, value `{ [drillId]: { correct: boolean, date: 'YYYY-MM-DD' } }` (the last result and its day). API (`practiceProgress.ts`): `getPracticeProgress()`, `recordDrillResult(id, correct, date)`, `subscribePracticeProgress(cb)`; the same missing/unparsable/wrong-shaped fallbacks as `app/progress.ts`, and lesson progress is unchanged.
