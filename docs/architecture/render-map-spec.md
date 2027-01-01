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
| A component was called | The wrapper runs. Calls that belong to one render (StrictMode's second call, the extra call after `setState` while rendering) count once: they come at once, in the same turn, with no other component and no commit in between. |
| It rendered **in this commit** | `useInsertionEffect` without dependencies. React runs it in the commit phase, only for a component that was called and committed. A call whose result React threw away never gets there. Insertion effects are not repeated by StrictMode and not by Suspense or Activity when they show a hidden part again. |
| It left the tree | The cleanup of an insertion effect, in the commit that removes it. The box stays as long as a kept commit shows it; its props, values and output are let go at once. |
| Where one commit ends | React never mixes the two phases in one root: between two commits with a traced component there is always a call of a traced component. So the next call ends the open commit; else the end of the turn (a microtask) does. |
| Its place in the tree | After each call the recorder walks through what the component returned (elements, arrays, `children`, portals) and notes which components it finds there. So the parent is the nearest component **on the map** above it. Only the output of committed renders counts. When nobody saw it, when two components show the same element, or when more boxes came for an element than its one known place has room for (a class shows it too), the place is "not known". A parent always has a lower number than its child. (A context would also work, but it would add a row for every component to React DevTools.) |
| The top of the tree | DemoLab and the Sandbox name the element they start with. When that is a class there is no top: what is inside it has no known place. |
| The order of boxes | The order in that same output, per commit, so a moved box moves on the map. When one box of a parent cannot be found for certain, or a type without a box decides where it goes, the old order stays. |
| Who wrote the element | The lab's JSX runtime notes which render of which component made `<Child />`. So an element from an earlier render (kept in `useMemo`, or used later because Suspense or Activity waited) is told apart from one written in this commit. |
| Its state and context values | The traced `useState`, `useReducer` and `useContext` of that render, in call order. |

**Components in `memo`.** The Timeline does not list them, and that stays so: lessons say it and their numbers must not change. The
map has them. `memo` of `@lab/react` gives React's own `memo` a *quiet* wrapper around the function: it tells the map, and nothing goes to the Timeline or to State & leaks.
The result is the type that the demo uses, so `<Row />.type === Row` stays true. The compare rule is the demo's own, so a skipped render stays skipped, and a compare function is called
exactly when React calls it, never by the map. The wrapper has the function's own name, so React's messages and component stacks stay readable.

### Reasons
A render can have more than one. Each is checked against the last **committed** render of the same component.
- `first`: the component has no earlier commit. React made it new. (No other reason is given then.)
- `state`: the value of a traced `useState` or `useReducer` is different (`Object.is`). With the hook number, and from and to when both are
  simple values; objects and functions are only called "a new object". When two long texts differ only after the part that is kept (40 characters), the map says that.
- `state`, while rendering: the component set its own state while it rendered (`if (p !== v) setP(v)`), seen because the value differs between the first and the last call of one
  render. It always comes last and is never called the cause; when it is alone, the cause is "not known".
- `context`: the value of a traced `useContext` is different.
- `props`: the props object is a new one, so some component rendered and wrote the element again. With the name of that component when
  it was seen writing it (often the parent; for `children` from above it is another one), and the names of the
  props that are different. When that component wrote it in an earlier render, the map says so
  ("new props" in the box) and does not claim that it rendered now. For `memo` only when the comparison really failed.
- none of these: the map says **Cause not known**. This happens with `useSyncExternalStore`, `useTransition`, `useActionState`,
  `useOptimistic`, `useDeferredValue`, `use` and hooks that do not come from `@lab/react`: they work as normal, but nobody reports them.

### Boxes that did not render
When the box around it did render, the map says why this one did not, but only with evidence from that commit:
- **the same element**: the new output holds the very element that the box already has.
- **`memo`**: the new element was found (one with that name and `key`), only HTML elements, fragments and providers are around it, and the props are the same by `memo`'s own
  rule; for a compare function, its answer was "the same".
- else **not known**. A class with `shouldComponentUpdate`, Suspense and a hidden `<Activity>` can all keep React away, and public React does not tell which.

### Bounds
At most 200 commits and 20,000 records (renders, boxes that did not render for another cause than `memo`, and the places in a changed order) are kept (the newest commit always); older ones are dropped and the panel says how many. Counts
stay right, because each component keeps its total. Components that left the tree are forgotten with the last commit that shows them. One output is searched up to 20,000
elements, `children` first; the `value` of a provider is not searched. A new session starts with no knowledge about elements from before.

### Cost
In the lessons recording is always on, so that the learner can open the tab *after* a click and still see that click. The panel reads and draws only
while its tab is open. Measured numbers: section 6.

## 2. What is drawn (`panels/RenderMapPanel.tsx`, `panels/mapTree.ts`)
- **Actions**: Pause map (`aria-pressed`), Back, Next, Play slowly / Stop, Newest. All stay in place; one with nothing to do is `aria-disabled`, so the focus is never lost. The map follows the newest commit until the learner pauses or
  steps. Then the demo keeps running and recording, the map stays, and a line says how many newer commits wait. Play moves on every 1.5 s and
  stops at the last commit; from the newest commit it starts at the first one. The chosen commit lives in DemoLab, so a change of tab keeps it.
- **Commit line**: `Commit 3 of 5: 2 of 9 components rendered.` and what was added and removed. It is not a live region.
- **Tree**: nested lists. Each box is a button: name, `(2)` for the second of that name (the same number as in the Timeline), `key`, `memo`, `3x` (commits in
  which it rendered, up to the commit on show) and the state in words: `rendered: own state` or `not rendered`. Rendered boxes have a thick
  accent border and a filled mark; the others a thin dashed border and an empty mark. Small siblings share a row, so the tree fits a narrow column.
- **Groups**: more than 12 boxes of the same name beside each other are one box `Row: 500 of them` with the counts per reason. It opens to the first 30.
  At most 150 boxes are drawn, and the map says how many are left out.
- **Selected box**: the full sentences, under the scrolling tree, so they are in sight wherever the box is. For example "Why: FilteredGrid, the component around it, rendered and wrote it again. Different props:
  onSelect (a new function). So memo did not skip it." They also say when React called the component without a commit. A chosen box that is not drawn now: "inside a closed group or
  not drawn", or "not in the tree" in this commit.
- **Not drawn** (always in view when there are any): the names of classes, `lazy` and `forwardRef` components the demo writes.
- **What this map cannot show**: a closed `<details>` with the limits of section 3.

## 3. Limits (shown to the learner)
- Classes, `forwardRef`, `lazy`, `React.createElement`, and components that helper files outside the demo write, have no box. What is inside them hangs from the next
  box above.
- "Hook 2" counts the eight traced hooks only (`useState`, `useReducer`, `useContext`, `useRef`, `useMemo`, `useCallback`, `useEffect`, `useLayoutEffect`).
- A wrapper sits around each component. So `<Tab />.type === Tab` is false for a component without `memo`. In the lessons that was so before the map (the Timeline needs it); in the Sandbox only while
  the map is on.
- Two `flushSync` updates directly after each other, where the first changes nothing: the map can say that the state was set while rendering. Public React does not show that the first render was
  thrown away.
- HTML elements, fragments, providers and Suspense have no box. A part that Suspense hides keeps its box.
- Boxes beside each other are in page order only when the map is certain of it; else they stay in the order in which they came.
- A commit in which no box rendered or left is not in the list.
- "Rendered" means that React called the function and committed. It does not mean that the page changed.
- The map counts commits. The Timeline counts calls, so it also lists calls whose result React threw away and StrictMode's second calls.

## 4. Accessibility
Plain buttons and nested lists, in reading order. Left and Right step while the focus is on an action or a box. State is always in words, and by border style
and mark, never by colour alone. Text is at least 12 px. Colours are tokens from `index.css`. The short flash on a lit box runs only with
`prefers-reduced-motion: no-preference`; Play only changes which commit is on show, so it works without motion. One hidden status line speaks: the new commit
after a step, the sentences after a press. It does not change by itself, also not when the demo goes on or while it plays. When a step leaves no box under the focus, the panel takes the focus.
Under 40rem the steps to the right are smaller, and a box is at least 7rem wide.

## 5. The Sandbox
- The page compiles `renderMapCore.ts` (read as text) with the TypeScript it has already loaded and puts it into the run script as one more module. In the
  frame, only the learner's file gets a `react` whose eight hooks and `memo` also report to the map, and a JSX runtime that wraps its components. If this set-up fails, the code runs
  without the map.
- **Only on demand.** A run has the recorder only when the map is open at that moment. The page says that opening the map runs the code again. To close it only stops the messages; the next Run is without the
  recorder. A frame that hangs is not started again by opening the map.
- The frame sends the map only while the panel is open: the page posts `{ type: 'watch', on }`, the frame answers with `map` messages, at most ten in a second, with at most 50 commits and 2,000 records.
- The frame is not trusted. `readMapSnapshot` checks every field, cuts every text and rebuilds the object; a parent must be older than its child, so a
  forged tree cannot make a loop. All lists of one
  map together have at most 50,000 items, because a small message can name one long list many times. A bad message is dropped. Names are shown as text. The sandbox attributes and the CSP do not change.

## 6. Measured
Chrome, development React, 1440 px, 40 actions each, 2027-01-01: milliseconds from the action to the next free moment, median / 90th percentile. Two values: two runs.

| Demo and action | Before the map (Timeline open) | Now (Timeline open) | Now (map open) |
|---|---|---|---|
| o06 memo rows (1,500), Show again | 8.4, 8.6 / 27.1, 29.4 | 12.3, 12.6 / 32.6, 34.2 | 15.3, 15.5 / 36.5, 37.0 |
| o06 memo rows, type a letter | 5.4 / 18.3, 19.1 | 7.3 / 20.1, 21.2 | 7.4, 7.9 / 19.5, 20.1 |
| o06 all rows, type a letter | 8.0, 8.4 / 22.4, 22.6 | 8.1, 8.5 / 22.8, 22.9 | 7.8, 8.1 / 20.0, 20.1 |
| a02 new props, type a letter | 4.5, 5.2 / 7.7, 8.0 | 4.6, 4.7 / 7.7, 7.8 | 4.8, 5.0 / 5.5, 5.8 |
| i06 passed through, Reset | 2.2, 2.3 / 2.8, 2.9 | 2.3 / 2.8, 3.0 | 4.0, 4.1 / 5.2, 5.6 |

So recording costs about 4 ms when 1,500 memo rows appear at once, about 2 ms for a keystroke with them, and is not measurable in the other demos. That is why it stays on in the lessons.

The Timeline and the text of the demos were also compared, before and now, in all 189 lesson variants with the same actions, with StrictMode off and on (about 2,770 lines each): no
difference except measured times, file addresses, random values, races, and how far an endless retry (a06) had come. These also differ between two runs of the old version.

Props of the panel's components never hold the map itself. React's development build compares changed props deeply for the browser's Performance panel, and with 20,000 records that took 250 ms.
