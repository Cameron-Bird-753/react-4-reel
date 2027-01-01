# Render map spec: the learner's own components, lit up commit by commit

Status: built on 2026-12-31. Extends `engine-spec.md` (sections 5, 6, 9, 13) and `sandbox-spec.md`; where they differ, this spec wins.

## 0. Goal
The scenes (`visuals-spec.md`) are drawn models. The render map shows the demo that is running now: its components as boxes in a
tree, and for each commit which of them rendered, how often each has rendered, and why. It is the fourth panel tab of every DemoLab
("Render map") and a panel under the preview of the Sandbox.

**Honesty rule:** the map only states what the recorder saw. Where a cause or a position is not known, the map says "not known". It
never fills a gap with what is likely.

## 1. What is recorded (`lab/renderMapCore.ts`)
One recorder, `createRenderMap(React)`, with no imports at run time. The lessons use one instance of it (`lab/renderMap.ts`); the
Sandbox runs the same file inside its frame (section 5). It uses only public React: one ref and two insertion effects in
the wrapper of a component, and the public fields of elements. It does not read fibers or any other React internals.

| Fact | How it is known |
|---|---|
| A component was called | The wrapper runs. StrictMode's second call in the same turn is not counted. |
| It rendered **in this commit** | `useInsertionEffect` without dependencies. React runs it in the commit phase, only for a component that was called and committed. A call whose result React threw away never gets there. Insertion effects are not repeated by StrictMode and not by Suspense or Activity when they show a hidden part again. |
| It left the tree | The cleanup of an insertion effect with `[]`, in the commit that removes it. |
| Where one commit ends | React never mixes the two phases in one root: between two commits with a traced component there is always a call of a traced component. So the next call ends the open commit; else the end of the turn (a microtask) does. |
| Its place in the tree | After each call the recorder walks through what the component returned (elements, arrays, `children`, portals) and notes which components it finds there. So the parent is the nearest component **on the map** above it. When nobody saw it, or two components show the same element, the place is "not known". (A context would also work, but it would add a row for every component to React DevTools.) |
| The order of boxes | The order in that same output, per commit, so a moved box moves on the map. When one box of a parent cannot be found for certain, the old order stays. |
| Who wrote the element | The lab's JSX runtime notes which component was rendering when `<Child />` was made, and its `key`. |
| Its state and context values | The traced `useState`, `useReducer` and `useContext` of that render, in call order. |

**Components in `memo`.** The Timeline does not list them, and that stays so: lessons say it and their numbers must not change. The
map has them. `memo` of `@lab/react` makes React's own memo object and remembers which function and which compare function went in.
The JSX runtime puts a second `memo` in its place, with the same compare rule around a *quiet* wrapper: the quiet wrapper tells the
map, and nothing goes to the Timeline or to State & leaks. React compares the same props with the same rule, so a skipped render stays
skipped. A compare function of the learner is called exactly when React calls it, never by the map.

### Reasons
A render can have more than one. Each is checked against the last **committed** render of the same component.
- `first`: the component has no earlier commit. React made it new. (No other reason is given then.)
- `state`: the value of a traced `useState` or `useReducer` is different (`Object.is`). With the hook number, and from and to when both are
  simple values; objects and functions are only called "a new object".
- `context`: the value of a traced `useContext` is different.
- `props`: the props object is a new one, so some component rendered and wrote the element again. With the name of that component when
  it was seen writing it and rendered in the same commit (often the parent; for `children` from above it is another one), and the names of the
  props that are different. For `memo` only when the comparison really failed.
- none of these: the map says **Cause not known**. This happens with `useSyncExternalStore`, `useTransition`, `useActionState`,
  `useOptimistic`, `useDeferredValue`, `use` and hooks that do not come from `@lab/react`: they work as normal, but nobody reports them.

### Bounds
At most 200 commits and 20,000 renders are kept (the newest commit always); older ones are dropped and the panel says how many. Counts
stay right, because each component keeps its total. Components that left the tree are forgotten with the last commit that shows them.

### Cost
Recording is always on, so that the learner can open the tab *after* a click and still see that click. The panel reads and draws only
while its tab is open. Measured numbers: section 6.

## 2. What is drawn (`panels/RenderMapPanel.tsx`, `panels/mapTree.ts`)
- **Actions**: Pause map (`aria-pressed`), Back, Next, Play slowly / Stop, Newest. The map follows the newest commit until the learner pauses or
  steps. Then the demo keeps running and recording, the map stays, and a line says how many newer commits wait. Play moves on every 1.5 s and
  stops at the last commit; from the newest commit it starts at the first one. The chosen commit lives in DemoLab, so a change of tab keeps it.
- **Commit line**: `Commit 3 of 5: 2 of 9 components rendered.` and what was added and removed. It is a live region only after a step by hand.
- **Tree**: nested lists. Each box is a button: name, `(2)` for the second of that name (the same number as in the Timeline), `key`, `memo`, `3x` (commits in
  which it rendered, up to the commit on show) and the state in words: `rendered: own state` or `not rendered`. Rendered boxes have a thick
  accent border and a filled mark; the others a thin dashed border and an empty mark. Small siblings share a row, so the tree fits a narrow column.
- **Groups**: more than 12 boxes of the same name beside each other are one box `Row: 500 of them` with the counts per reason. It opens to the first 30.
  At most 150 boxes are drawn, and the map says how many are left out.
- **Selected box**: the full sentences, for example "Why: FilteredGrid rendered and wrote this element again. Different props: onSelect (a new function). memo did not skip it, because of
  that." It also says when React called the component without a commit.
- **Not drawn** (always in view when there are any): the names of classes, `lazy` and `forwardRef` components the demo writes.
- **What this map cannot show**: a closed `<details>` with the limits of section 3.

## 3. Limits (shown to the learner)
- Classes, `forwardRef`, `lazy`, `React.createElement`, and components that helper files outside the demo write, have no box. What is inside them hangs from the next
  box above.
- HTML elements, fragments, providers and Suspense have no box. A part that Suspense hides keeps its box.
- Boxes beside each other are in page order only when the map is certain of it; else they stay in the order in which they came.
- A commit in which no box rendered or left is not in the list.
- "Rendered" means that React called the function and committed. It does not mean that the page changed.
- The map counts commits. The Timeline counts calls, so it also lists calls whose result React threw away and StrictMode's second calls.

## 4. Accessibility
Plain buttons and nested lists, in reading order. Left and Right step while the focus is on an action or a box. State is always in words, and by border style
and mark, never by colour alone. Text is at least 12 px. Colours are tokens from `index.css`. The short flash on a lit box runs only with
`prefers-reduced-motion: no-preference`; Play only changes which commit is on show, so it works without motion. No live region speaks while it plays or follows.

## 5. The Sandbox
- The page compiles `renderMapCore.ts` (read as text) with the TypeScript it has already loaded and puts it into the run script as one more module. In the
  frame, only the learner's file gets a `react` whose eight hooks and `memo` also report to the map, and a JSX runtime that wraps its components. If this set-up fails, the code runs
  without the map.
- Recording is on for each run. The frame sends the map only while the panel is open: the page posts `{ type: 'watch', on }`, the frame answers with
  `map` messages, at most ten in a second, with at most 50 commits and 2,000 renders.
- The frame is not trusted. `readMapSnapshot` checks every field, cuts every text and rebuilds the object; a parent must be older than its child, so a
  forged tree cannot make a loop. A bad message is dropped. Names are shown as text. The sandbox attributes and the CSP do not change.

## 6. Measured
Chrome, development React, 1440 px, 40 actions each, 2026-12-31: milliseconds from the action to the next free moment, median / 90th percentile.

| Demo and action | Before (Timeline open) | Now (Timeline open) | Now (map open) |
|---|---|---|---|
| o06 memo rows (1,500), Show again | 8.4 to 16.1 / 28.5 to 47.1 | 12.5 to 13.7 / 32.9 to 34.6 | 16.7 / 39.6 |
| o06 memo rows, type a letter | 5.6 / 18.6 | 7.1 / 20.3 | 7.7 / 20.0 |
| o06 all rows, type a letter | 8.5 / 23.4 | 8.5 / 23.2 | 8.6 / 20.9 |
| a02 new props, type a letter | 5.3 / 8.2 | 5.3 / 8.2 | 5.5 / 6.4 |
| i06 passed through, Reset | 2.4 / 3.0 | 2.2 / 2.8 | 4.5 / 5.9 |

So recording costs 1 to 2 ms with 1,500 memo rows and is not measurable in the other demos. That is why it stays on.

The Timeline and the text of the demos were also compared, before and now, in all 189 lesson variants with the same actions, with StrictMode off and on (about 2,600 lines each): no
difference except measured times, random values and races that also differ between two runs of the old version.

Props of the panel's components never hold the map itself. React's development build compares changed props deeply for the browser's Performance panel, and with 20,000 records that took 250 ms.

**Known, older than the map:** a *build* made on Windows holds `lab/jsx-runtime.ts` twice (the plugin in `vite.config.ts` gives a path with `\`, the normal import one with `/`). Then hooks of child components are
not traced there, so their `setState`, effect and State & leaks lines are missing. The dev server, which is how the app is used, is not affected, nor is the map: both copies share its recorder.
