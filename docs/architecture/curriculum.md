# Curriculum

Status: accepted (owner, 2026-12-03).

## Labs (example apps that grow)
| Lab | Track | Grows from -> to | Main mistakes |
|---|---|---|---|
| Clock & Counter | Beginner | vanilla JS counter -> React counter -> clock -> stopwatch with laps | DOM drift, stale state, effects, leaked timers/listeners |
| Shop | Beginner -> Intermediate | product list -> cart -> search -> fetched catalogue | keys, forms, a11y, ownership, out-of-order responses, derived state |
| Team Chat | Intermediate | one room -> rooms -> users/presence -> theme + live messages | context over-rendering, reducers, refs, subscriptions, error spread |
| Ops Dashboard | Advanced | few widgets -> big grid -> heavy charts -> live feeds | memoisation, concurrency, Suspense, external stores, layout flicker |

## Core mental models (threaded through all tracks)
Each has a concept card (lesson-spec §10) and a glossary entry; lessons link to them.
1. **Ownership.** Every piece of state, DOM node, data value and resource has exactly one owner. State: the component that calls `useState`. DOM: React owns what it renders. Data: the source of truth; everyone else gets a copy via props. Resources (timers, listeners, sockets, requests): the component that starts them must stop them. Most bugs are "two owners" or "no owner".
2. **Data flows down, events flow up.** Props down, callbacks up; to find why a value is wrong, walk *up* to its owner.
3. **Render is a pure calculation.** Same props + state -> same output; side effects belong in events or effects.
4. **State is a snapshot.** Each render sees its own values; closures keep old snapshots.
5. **Identity.** Objects and functions are compared by reference; a new `{}` each render is "changed". Keys are identity for list items; position + type is identity for components.
6. **Effects synchronise with the outside world.** If nothing outside React is involved, you probably don't need an effect.
7. **Async has no guaranteed order.** Responses arrive when they arrive; the code decides which one may still write state.
8. **The DOM is for everyone.** Semantic HTML gives keyboard, focus and screen-reader behaviour for free; a `div` gives none.

## Troubleshooting method (taught in b06, used in every "How to spot it", practised in b20, i12, a12)
1. **Describe:** expected vs actual, exact steps to reproduce.
2. **Locate:** which component shows the wrong thing (React DevTools picker, Elements panel).
3. **Find the owner:** where does that value come from? Walk up props to the state that owns it (DevTools "rendered by").
4. **Inspect:** props, state and hook values at the owner, now and after the action.
5. **Order of events:** what ran in which order (Timeline, Console, Network, breakpoints). Look for an effect that ran too often, a cleanup that never ran, a response that came back late.
6. **One hypothesis, smallest change, check again.** Change one thing; reproduce again.
7. **Prevent:** a test, a lint rule, StrictMode, or a type that would have caught it.
Plus: **asking well** (AI agent or colleague): the 7 steps give the question: "Component X shows A, expected B; the value is owned by Y; after action Z, the effect runs twice and cleanup never runs. Why?"

## Beginner (20)
- **b01 How to read this app and read code.** Panels, switches, reading code top-down; import, function, return. B: tiny typo the console reports. Tool: Console.
- **b02 JS: values, references, copying.** Primitives vs objects, `===`, spread copies, shallow vs deep. B: mutating a shared object changes "both". Tool: Console.
- **b03 JS you will read.** Arrow functions, destructuring, spread, `map`/`filter`, template strings, modules, closures. B: closure over a stale variable. Tool: `debugger` + Scope pane.
- **b04 Async JS: promises, await, the event loop.** Timers and fake requests with random delays, shown as a race on a timeline. B: code that assumes "sent first = arrives first" shows the wrong result about half the time. G: tag each request and ignore stale ones. Tool: Network tab, throttling, Console timestamps.
- **b05 The DOM.** Tree of nodes, `createElement`, events and bubbling, focus. B: two places update the same text by hand and drift out of sync. Tool: Elements panel, break on subtree modification.
- **b06 Debug kit 1: browser DevTools + the troubleshooting method.** Elements, Console, Sources breakpoints, Network, reading a stack trace; the 7 steps. Exercise: apply them to b05's bad variant.
- **b07 JSX becomes DOM.** JSX -> `createElement` -> elements -> DOM; components are functions. B: `class` vs `className`, two roots, calling a component as a function (`Counter()`, hooks break). Tool: Console warnings.
- **b08 Props and the tree (TypeScript starts here).** One-way data flow, typing props, what TS catches. B: mutating a prop object; wrong prop type in JS vs caught in TS. Tool: TS error, React DevTools props.
- **b09 Ownership: who owns what.** State, DOM, data, resources (model 1, 2). B1: two components each keep their own copy of "cart count" -> they disagree. B2: child changes a parent's array directly. G: one owner, props down, callbacks up. Tool: React DevTools owners chain ("rendered by"); troubleshooting step 3.
- **b10 Render and commit.** Render calculates, commit touches the DOM; render must be pure (model 3). B: side effects in render (`document.title =`, counters, random values). Tool: Timeline, StrictMode double render.
- **b11 Fighting React: touching the DOM yourself.** `getElementById`, `innerHTML`, `classList` in a component. B1: React overwrites your change. B2: removing a node React owns -> crash on unmount (`removeChild`/`NotFoundError`). B3: jQuery-style toggling drifts from state. G: state drives the DOM; refs only for focus/measure. Tool: DOM panel shows who changed what; Console error.
- **b12 useState.** State as a snapshot (model 4). B1: `setCount(count+1)` three times = +1. B2: mutating an array/object -> no re-render. G: updater functions, new objects. Tool: React DevTools hooks, Timeline setState from -> to.
- **b13 Events and forms.** Controlled vs uncontrolled inputs. B: controlled input without `onChange`, uncontrolled -> controlled warning, reading values by `getElementById`. Tool: warning text explained.
- **b14 Semantic HTML and accessibility: `div` vs `button`.** B1: `<div onClick>`: can't Tab to it, Enter/Space do nothing, screen reader says nothing useful; the Shop's "Add to cart" is unusable by keyboard. B2: half-fix with `tabIndex` + `onKeyDown` (still wrong role, Space scrolls the page). B3: `<a>` without `href` as a button, removed focus outline. G: `<button>`, `<label>`, real links. Tool: Tab through the page, DevTools Accessibility pane / accessibility tree, Lighthouse accessibility audit.
- **b15 Lists and keys (Shop).** Keys are identity (model 5). B: index keys -> typed note jumps to the wrong product after sort/delete; random keys -> inputs lose focus, nodes recreated. Tool: DOM panel flashes, React DevTools key.
- **b16 Showing, hiding and resetting.** Unmount loses state; position keeps it. B1: component defined inside another -> state resets every render. B2: expecting hidden state to survive. G: `key` to reset on purpose. Tool: Timeline unmount/mount.
- **b17 useEffect 1: mount and dependencies (Clock).** Effects run after commit (model 6). B1: no deps array. B2: missing dep -> stale value. B3: object in deps -> endless loop. Tool: Timeline "deps changed", hooks lint rule.
- **b18 useEffect 2: cleanup (Clock/stopwatch).** B1: interval without cleanup -> clock speeds up, ticks after unmount (leaks panel). B2: `resize` listeners piling up. B3: setState after unmount. G: return cleanup (the component that starts it owns stopping it). Tool: StrictMode double-mount, Leaks panel. 18/19: StrictMode double effects since 18; ref cleanup functions new in 19.
- **b19 Async in effects: out-of-order responses (Shop search).** fakeApi with random delays (model 7). B1: typing "sho" then "shoe": the slow "sho" response lands last and overwrites -> wrong results under the right query. B2: no loading/error states; B3: request keeps running after unmount and sets state. G: `ignore` flag in cleanup, then `AbortController`. Tool: Network throttling, slow-network slider, Timeline response order.
- **b20 Debug kit 2 + capstone.** React DevTools (Components, hooks, highlight updates, Profiler basics), StrictMode, hooks lint, reading React errors. Capstone: Clock + Shop mini app with 6 seeded bugs (leak, race, index key, div button, two owners, direct DOM); learner works each through the 7 steps and writes the question they would ask an AI agent.

## Intermediate (12, outline)
i01 Lifting state and single source of truth (deeper ownership) - i02 Derived state (B: syncing with useEffect -> extra render, flicker) - i03 Data fetching patterns: caching, retries, dedupe, why fetching libraries exist - i04 useRef: DOM refs, focus management (modal focus trap, returning focus), mutable values (19: ref as prop) - i05 useReducer and impossible states - i06 Context basics, prop drilling vs composition (19: `<Context>` as provider) - i07 Context over-rendering (Chat: new value object re-renders every subscriber; G: split contexts, memoised value, composition) - i08 Custom hooks and rules of hooks (B: hook in a condition -> hook list shifts, shown visually) - i09 Subscriptions (fakeSocket; B: no unsubscribe -> duplicate messages, leaks) - i10 Error boundaries (B: one broken widget blanks the tree; 19 error reporting) - i11 useLayoutEffect vs useEffect (B: flicker) - i12 Debug kit 3 + capstone (Profiler flamegraph, why did this render; Chat lab with seeded bugs, 7 steps).

## Advanced (12, outline)
a01 Reconciliation deep dive (type, position, key) - a02 memo/useMemo/useCallback: when they help and when they don't - a03 React Compiler (opt-in; verify status) - a04 Batching (18 automatic) and flushSync - a05 useTransition, useDeferredValue - a06 Suspense, lazy, `use` (19) - a07 Actions: form `action`, useActionState, useFormStatus, useOptimistic (19) - a08 External stores, useSyncExternalStore, tearing - a09 Portals, event bubbling through the React tree, accessible dialogs - a10 useId, useImperativeHandle, forwardRef -> ref prop (19) - a11 StrictMode deep dive and 18 -> 19 migration traps - a12 Capstone: review a mini code base (Dashboard) with seeded bugs, plus the editor sandbox (Sandbox page, `#/sandbox`).

## Optimisation (6, after Advanced; spec: `visuals-spec.md` section 3)
- o01 Measure first, then fix one thing
- o02 useCallback that does nothing
- o03 useCallback that remembers too much
- o04 useMemo that never hits
- o05 Fix the structure before you add memo
- o06 Long lists: render what can be seen

The guide page `#/optimise` ("Should I optimise this?") leads to these lessons. The animations are listed in `visuals-spec.md` section 1.

## Reading & Reviewing (12, a skills track; unlocks alongside the others)
The end goal is reading code bases and spotting issues, so this track practises exactly that on code the learner did not write.
- **R1 Reading an unfamiliar React project** (after b08): `package.json`, entry point, folder layout, `tsconfig`, where routes/state/data live, finding a component from what's on screen.
- **R2 Reading a component top to bottom:** props -> state -> derived values -> effects -> handlers -> JSX; a fixed reading order and the questions to ask at each part.
- **R3 TypeScript for React readers** (after b12): prop types, unions, generics you'll meet, event types; where TS lies (`any`, `as`, `!`).
- **R4 Security basics:** XSS and `dangerouslySetInnerHTML`, `javascript:` URLs, secrets in frontend bundles, trusting API data.
- **R5 Reviewing AI-generated React code** (after b20): a checklist built from the field guide (ownership, effects/cleanup, async order, keys, a11y, types, security) applied to plausible-looking generated components with hidden bugs.
- **R6 Asking good questions:** turning the 7 troubleshooting steps into prompts for agents and questions for colleagues/stakeholders; bad vs good question examples and the answers they get.
- **R7 Reading tests:** what React Testing Library tests say about behaviour; a test that passes but tests nothing.
- **R8 Reading diffs and PRs:** what to look for in a React change (new effect? new state owner? key change?).
- **R9 Reading error messages and stack traces** across React, TS and the browser; minified production errors and the decoder link.
- **R10 The ecosystem map:** what Next.js/Remix/Vite, server rendering, hydration (and hydration mismatch), React Server Components (19), routers, state libraries and fetching libraries add, so names in a code base make sense. Overview only, no deep dive.
- **R11 Performance reading:** spotting render cost in code before profiling.
- **R12 Capstone review:** a small multi-file code base (Shop + Chat) with 10 seeded issues; the learner writes a review using the field-guide categories.

## Extra features (cross-cutting)
- **Bug Field Guide** (`lesson-spec.md` §11; seed list `fieldguide-seed.md`): symptom-first catalogue, grows in batches.
- **Concept cards + glossary** (`lesson-spec.md` §10).
- **"Spot the bug" drills:** short code snippets (no demo) with a hidden bug, drawn from field-guide entries; a quick daily-practice mode.
- **"What happens next?" predictions:** before running a demo variant, the learner predicts the Timeline order (e.g. which logs print, in which order); the app then runs it and compares. Builds the mental model instead of just watching.
- **Break-it mode:** a toggle on Good variants that applies one known mistake at a time (from the field guide) so learners see how small a change breaks things.
