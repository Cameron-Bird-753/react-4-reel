# Lesson specs for battle r4r-m6-beginner (b05, b06, b07, b08, b09, b10, b11, b12)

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

## b05 The DOM
- Folder `beginner/b05-dom`, after `b04`; lab `clock` (the vanilla JS counter that later becomes React); controls `mount`, `strict`. Plain JS.
- The vanilla code builds its nodes with `document.createElement` inside a `div` the demo owns through a ref, adds listeners with `addEventListener`, and removes nodes and listeners in the effect cleanup (b18 pattern), so React owns only the empty container.
- Good `VanillaCounter.good.tsx`: one variable `count` and one function `paint()` that writes both places that show it (a badge "Count: N" and the big number); buttons "+1", "-1", "Reset" each change `count` and call `paint()`. A row of three buttons inside one `ul` uses event delegation: one listener on the `ul`, an on-screen log line per click shows `event.target` text and `event.currentTarget` tag (bubbling made visible).
- Bad `two-places-drift.bad.tsx`: "+1" updates the big number and the badge by hand; "-1" updates only the big number; "Reset" only the badge. After "+1, +1, -1" the badge says 2 and the number says 1.
- Tests: Good after +1, +1, -1 shows 1 in both places; Bad shows badge 2 and number 1; the delegation log names the clicked button.
- Terms: dom, node, element, event-listener, bubbling, event-delegation, focus.
- Plain picture: a scoreboard with two displays; if two people update them separately, they disagree.
- spotIt: Elements panel (select the node, watch it change), "Break on > subtree modifications", Console `$0`.
- Troubleshooting: describe, locate, order.
- Versions: `versions.same`: plain DOM, no React 18/19 difference; source https://react.dev/learn/manipulating-the-dom-with-refs.
- Field Guide: `state/two-displays-disagree` (plain symptom "Two places on the page show different numbers for the same thing"; cause: two code paths each update their own copy by hand; demo: b05 Good and Bad).
- Concept: none (link `ownership`).
- E2E wrong result: Bad variant after +1, +1, -1 shows badge 2 and number 1.

## b06 Debug kit 1: browser DevTools and the troubleshooting method
- Folder `beginner/b06-debug-kit-1`, after `b05`; lab `clock`; controls `mount`, `slowNetwork`. Plain JS.
- Good `OrderTotal.good.tsx`: a small order list ("Tea", "Bread", "Jam"; prices in a fixture) with "Add" buttons and a total; "Load prices" fetches the price list with `fakeApi` (status line "loading", "loaded at <ms>"). Every click writes a `console.log` line and an on-screen log line.
- Bad `typo-crashes-add.bad.tsx`: the "Add jam" button looks up the price with a misspelled id, so `price` of `undefined` is read; the demo catches the error and shows its message and the first lines of `error.stack` in a box "What the Console shows". Bad `stale-price-list.bad.tsx`: "Load prices" is clicked twice with the slow network; the total uses the first response that arrives (a b04 reminder) and the on-screen log shows the order.
- The lesson's `troubleshooting` notes fill all seven steps for b05's Bad variant (the drifting badge) as a worked example; `whatBreaks` walks the 7 steps once for `typo-crashes-add`.
- Tests: Good total is correct after adds; `typo-crashes-add` shows the error box with "Cannot read properties of undefined" (or the jsdom wording; assert on "undefined"); the page does not crash.
- Terms: devtools, console, breakpoint, stack-trace, network-tab, troubleshooting-method.
- Plain picture: a mechanic who first listens, then looks, then changes one part at a time.
- spotIt: Console (error text, click the file link), Sources (breakpoint on the line, step over, Scope pane), Network (status, timing, throttling), reading a stack trace top-down to the first frame in your own files.
- Troubleshooting: all seven steps.
- Versions: `versions.same`: tools, not React; source https://react.dev/learn/react-developer-tools.
- Field Guide: `errors/stack-trace-reading` (plain symptom "The error points into code you never wrote"; cause: the bug is further up the stack in your own file; how to confirm: read the stack to the first frame in your files, "Pause on exceptions"; demo: b06 Good and `typo-crashes-add`). Existing `errors/cannot-read-properties-of-undefined`: add `b06` to its `lessons`.
- Concept: none.
- E2E wrong result: `typo-crashes-add` shows the error box after "Add jam".

## b07 JSX becomes DOM
- Folder `beginner/b07-jsx-to-dom`, after `b06`; lab `clock` (the counter becomes React); controls `mount`, `strict`. Plain JS.
- Good `ReactCounter.good.tsx`: a `Counter` component used as `<Counter label="Cups" />` twice; under it an on-screen "Element view" that prints the element object of one `<Counter />` (type name, props, key) as text, beside the matching `createElement` call as text.
- Bad `zero-on-screen.bad.tsx`: `{items.length && <List />}` with an empty cup list shows a stray "0" on the page (JSX renders the number 0; a highlight note explains why `false` would not show). Bad `component-called-as-function.bad.tsx`: the parent calls `{showCounter && Counter({ label: 'Cups' })}` so the counter's hooks belong to the parent; the "Show counter" toggle changes the hook count and React throws; an error boundary inside the demo file shows the message.
- Tests: Good two counters count independently; `zero-on-screen` shows the text "0" when the list is empty; `component-called-as-function` shows the boundary message after toggling.
- Terms: jsx, react-element, component, props, create-element, hook.
- Plain picture: a recipe card (JSX) vs the cooked meal (DOM): React reads the card and cooks.
- spotIt: Console warnings (read the component stack), React DevTools Components tree (a called function never appears as its own component).
- Troubleshooting: locate, inspect, prevent (lint rule `react-hooks/rules-of-hooks`).
- Versions: `versions.same`: JSX and `createElement` work the same in 18 and 19; source https://react.dev/learn/writing-markup-with-jsx and https://react.dev/learn/your-first-component.
- Field Guide: `errors/hooks-count-changed` (plain symptom "Error: rendered fewer or more hooks than expected"; causes: a component called as a function, a hook in a condition (i08 later); demo: b07 Good and `component-called-as-function`); `rendering/zero-on-screen` (seed "`0` appears on screen", demo: b07 Good and `zero-on-screen`). The lesson text also mentions `className` vs `class` (React warns in development) without a demo.
- Concept: none (link `pure-render` only if it exists; otherwise none).
- E2E wrong result: `zero-on-screen` shows a stray "0".

## b08 Props and the tree (TypeScript starts here)
- Folder `beginner/b08-props-and-types`, after `b07`; lab `shop` (product list); controls `mount`. TypeScript from here: typed props, no `any`.
- Good `ProductList.good.tsx`: `type Product = { id: string; name: string; price: number }`; parent owns the list and a "cart total"; `ProductCard` gets `product` and `onDiscount(id)`; the discount runs in the parent and creates a new product object; card and total agree.
- Bad `mutates-prop.bad.tsx`: the card does `product.price = product.price * 0.9` on "Apply 10% discount"; the card shows 9.00 only after an unrelated re-render while the total stays 10.00. Bad `string-price.bad.tsx`: prices come from `JSON.parse` of a text fixture (`price: "12"`); `JSON.parse` returns `any`, so the typed prop accepts a string and the total shows "01212" instead of 24. A highlight note: "Typed directly as `price: '12'`, TypeScript would refuse this; `any` from JSON.parse slips through."
- Tests: Good discount changes card and total to 9.00 and 9.00; `mutates-prop` shows card 9.00 and total 10.00 after a toggle; `string-price` total text is "01212".
- Terms: props, one-way-data-flow, typescript, type-annotation, any, json.
- Plain picture: a parcel label: the receiver reads it, they do not rewrite the sender's address book.
- spotIt: TypeScript error in the editor / `npm run typecheck`, React DevTools props of the card, Console `typeof price`.
- Troubleshooting: locate, find the owner, inspect, prevent (a type at the data border).
- Versions: `versions.same`; note React 19 removed `propTypes` checks for function components (source https://react.dev/blog/2024/04/25/react-19-upgrade-guide); set `newIn19: false`.
- Field Guide: `typescript/ts-happy-app-crashes` (plain symptom "TypeScript shows no error, but the app shows nonsense or crashes"; causes: `any` from JSON, `as` casts, `!`; demo: b08 Good and `string-price`).
- Concept: `data-flow` (model 2: data flows down, events flow up; Visual: parent above children with arrows down for props and up for callbacks).
- E2E wrong result: `string-price` shows total "01212".

## b09 Ownership: who owns what
- Folder `beginner/b09-ownership`, after `b08`; lab `shop` (cart); controls `mount`, `strict`. TypeScript.
- Good `Cart.good.tsx`: `ShopPage` owns `cart: CartItem[]`; `Header` shows the count from props; `ProductRow` calls `onAdd(id)`; `CartPanel` lists items from props.
- Bad `two-cart-counts.bad.tsx`: `Header` and `CartPanel` each keep their own `useState` count; adding from the product rows updates only `CartPanel`, so the header says 0 and the panel says 2. Bad `child-pushes-parent-array.bad.tsx`: `ProductRow` gets `items` and does `items.push(...)`; nothing re-renders, the count stays old until an unrelated state change.
- Tests: Good header and panel agree after two adds; `two-cart-counts` shows header 0 and panel 2; `child-pushes-parent-array` keeps the old count after the add.
- Terms: owner, state, single-source-of-truth, lifting-state-up, callback-prop.
- Plain picture: one shared shopping list on the fridge vs everyone keeping their own list.
- spotIt: React DevTools Components "rendered by" chain and hooks of each component; the State tab (two separate count hooks in two components); troubleshooting step 3 (walk up to the owner).
- Troubleshooting: describe, locate, owner (filled with the component names), inspect, prevent.
- Versions: `versions.same`; source https://react.dev/learn/sharing-state-between-components.
- Field Guide: `state/two-places-different-values` (seed "Two places show different values for the same thing", demo: b09 Good and `two-cart-counts`). Existing `state/two-displays-disagree` (b05): add a link in text only if natural; do not merge files.
- Concept: link `ownership` and `data-flow`.
- E2E wrong result: `two-cart-counts` shows header 0 and panel 2.

## b10 Render and commit
- Folder `beginner/b10-render-commit`, after `b09`; lab `clock`; controls `mount`, `strict`. TypeScript.
- Good `TicketDesk.good.tsx`: a "ticket number" made once with a `useState` initializer; a name input; a "Sent events" list written in the click handler of "Send"; the Timeline shows render then commit.
- Bad `side-effect-in-render.bad.tsx`: render pushes "page viewed" into a module-level `sentEvents` array (shown on screen; reset when the demo mounts); typing a name adds a line per keystroke, and with StrictMode on two per render. Bad `random-in-render.bad.tsx`: the ticket number is `Math.random()` in render; it changes on every keystroke in the name field. The demos do not touch `document.title` (it belongs to the app).
- Tests: Good ticket number stays after typing; `side-effect-in-render` sent list grows with typing (assert growth, not a count); `random-in-render` ticket text changes after typing (compare before/after, no fixed random value).
- Terms: render, commit, pure-function, side-effect, strict-mode.
- Plain picture: a cook who reads the recipe (render) and then plates the food (commit); reading the recipe must not send a bill.
- spotIt: Timeline (render / commit order, dev-only re-run lines), StrictMode on/off, React DevTools "Highlight updates when components render".
- Troubleshooting: order, hypothesis, prevent (StrictMode).
- Versions: `versions.same`: StrictMode double render in development in both; source https://react.dev/reference/react/StrictMode and https://react.dev/learn/keeping-components-pure.
- Field Guide: `rendering/renders-twice-in-dev` (seed "Component renders twice in dev"); `rendering/random-values-every-render` (seed, demo: b10 Good and `random-in-render`).
- Concept: `pure-render` (model 3; Visual: inputs props + state -> render -> output, with side effects drawn outside the box).
- E2E wrong result: `side-effect-in-render` shows more sent events than clicks after typing.

## b11 Fighting React: touching the DOM yourself
- Folder `beginner/b11-touching-the-dom`, after `b10`; lab `clock`; controls `mount`, `strict`. TypeScript.
- Good `Panel.good.tsx`: an "open" state drives the panel's `className` and label; a ref is used only to focus the input when the panel opens.
- Bad `react-overwrites.bad.tsx`: the label renders "Clicked {count} times"; "Make red" sets the label's text to "Done!" and its colour to red through `document.getElementById`. The next click on the counter makes React write the label text again (its own output changed), so "Done!" is gone, while the colour stays (React never owned the `style` it did not render). React compares with its last render, not with the DOM. Bad `remove-react-node.bad.tsx`: "Remove banner" calls `.remove()` on a node React rendered; then "Hide banner" asks React to remove it again and React throws (a `removeChild` / `NotFoundError` style error). An error boundary inside the demo shows the message; if jsdom does not route the error to the boundary, the test asserts the console error instead and the demo shows "Check the Console". Bad `class-toggle-drift.bad.tsx`: `classList.toggle('open')` on click while React state keeps its own `open`; the label says "Closed" while the panel is visible.
- Tests: Good focus moves to the input on open; `react-overwrites`: after "Make red" and one counter click the label text is "Clicked 1 times" again and the colour is still red; `class-toggle-drift` shows the mismatch.
- Terms: ref, imperative, declarative, reconciliation, not-found-error.
- Plain picture: two people repainting the same wall; the one with the plan repaints over the other.
- spotIt: the DOM panel (who changed which node), Elements panel attribute flashes, Console error text.
- Troubleshooting: locate, owner (React owns the node), order, prevent.
- Versions: `versions.same`; note that ref callbacks may return a cleanup in 19 (link b18); source https://react.dev/learn/manipulating-the-dom-with-refs.
- Field Guide: `dom-refs/dom-change-undone` (seed "Your DOM change gets undone", demo: b11 Good and `react-overwrites`); `dom-refs/removechild-crash` (seed).
- Concept: link `ownership`.
- E2E wrong result: `class-toggle-drift` shows "Closed" with the panel visible.

## b12 useState
- Folder `beginner/b12-usestate`, after `b11`; lab `clock` (counter); controls `mount`, `strict`, `step`. TypeScript.
- Good `Counter.good.tsx`: "+3" calls `setCount(c => c + 1)` three times; a todo list adds with `setItems([...items, item])`; a profile form updates one field with `setProfile({ ...profile, name })`.
- Bad `plus-three-is-one.bad.tsx`: "+3" calls `setCount(count + 1)` three times and the count goes up by 1. Bad `mutate-array.bad.tsx`: `items.push(item); setItems(items)`; the list does not change on screen. Bad `replace-loses-fields.bad.tsx`: `setProfile({ name })` drops the email field.
- Tests: Good "+3" adds 3, list grows, email kept; each Bad shows its wrong result (count +1, list unchanged, email empty).
- Terms: use-state, state-snapshot, updater-function, re-render, immutable-update, batching.
- Plain picture: a photo of the scoreboard: writing "+1" on the same old photo three times still gives one more.
- spotIt: Timeline setState from -> to lines (with Pause), the State tab, React DevTools hooks.
- Troubleshooting: inspect, order, hypothesis.
- Versions: `versions.same`: updates are batched in both; automatic batching outside event handlers since 18; source https://react.dev/learn/queueing-a-series-of-state-updates and https://react.dev/learn/updating-arrays-in-state.
- Field Guide: `rendering/value-one-step-behind` (seed, demo: b12 Good and `plus-three-is-one`); `rendering/nothing-updates-after-change` (seed, demo: b12 Good and `mutate-array`); `state/nested-object-loses-fields` (seed "Updating nested object loses other fields").
- Concept: `snapshot` (model 4; Visual: three renders as three photos, each with its own count).
- E2E wrong result: `plus-three-is-one` shows 1 after one click on "+3".
