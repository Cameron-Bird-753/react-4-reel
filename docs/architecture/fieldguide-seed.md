# Bug Field Guide: seed entries

Status: accepted (owner, 2026-12-03).

## Rendering
- **Value on screen is one step behind** -> reading state right after `setX`; stale closure -> Timeline, `console.log` placement (L b12) (D)
- **Component renders twice in dev** -> StrictMode (expected) vs real double render -> Timeline "dev-only re-run" (L b10)
- **Random/changing values every render** -> impure render (`Math.random`, `Date.now`) -> StrictMode, highlight updates (L b10)
- **Too many re-renders / infinite loop error** -> `setState` during render; `onClick={handle()}` instead of `onClick={handle}` -> error stack, Timeline (D)
- **Nothing updates after a change** -> mutated state/props; local variable instead of state -> DevTools hooks unchanged (L b12) (D)
- **`0` appears on screen** -> `{items.length && <List/>}` -> Elements panel (D)
- **Whole subtree resets / input loses focus on every keystroke** -> component defined inside component; random keys -> Timeline mount/unmount (L b16, b15) (D)

## State and ownership
- **Two places show different values for the same thing** -> two owners / duplicated state -> DevTools owners chain (L b09) (D)
- **State "leaks" into the wrong item after reorder** -> state at the wrong level + index keys (L b15)
- **State reset when it should persist / persisted when it should reset** -> position/type/key identity (L b16) (D)
- **Updating nested object loses other fields** -> replacing instead of spreading -> DevTools hooks before/after (D)
- **Derived value out of sync** -> storing derived data in state + syncing effect (i02)

## Effects and cleanup
- **Clock runs faster each time / ticks after closing** -> interval without cleanup (L b18) (D)
- **Event handler fires 2x, 3x, ...** -> listener added every render/mount, never removed (L b18) (D)
- **Effect runs on every render** -> no deps array; new object/function in deps (L b17)
- **Effect uses an old value** -> missing dependency; lint disabled (L b17)
- **"Can't perform state update on unmounted component" style bugs / late updates** -> async work not cancelled (L b18, b19)
- **Effect used for something that's just a calculation or an event** -> "you might not need an effect" (i02) (D)
- **Analytics/log sent twice in dev** -> StrictMode remount reveals non-idempotent effect (L b18)

## Async and data
- **Old search results appear** -> out-of-order responses (L b04, b19) (D)
- **Spinner never stops / error never shown** -> missing loading/error states; promise rejection unhandled -> Console, Network (L b19)
- **Same request sent many times** -> fetch in render or unstable deps -> Network tab (D)
- **Data shows briefly then disappears** -> two fetches racing, or effect cleanup resetting state
- **`await` inside `useEffect` callback error / warning** -> async function passed directly to useEffect (D)
- **Optimistic update not rolled back on failure** -> no error path (a07)

## Lists and keys
- **Typed text jumps to another row** -> index keys after sort/delete/insert (L b15) (D)
- **"Each child should have a unique key" warning** -> missing key; key on the wrong element (D)
- **Duplicate key warning, items vanish** -> non-unique ids
- **Whole list flashes on every update** -> random keys (L b15)

## DOM and refs
- **Your DOM change gets undone** -> direct DOM edit React overwrites (L b11) (D)
- **`NotFoundError: removeChild` crash** -> code or a library removed React-owned nodes (L b11)
- **`ref.current` is null** -> read during render / before mount; conditional element (i04) (D)
- **Third-party widget breaks on re-render** -> not isolated in an effect + ref (i04)
- **Browser extension / translation breaks the page** -> external DOM edits (b11 note)

## Forms
- **Input won't let you type** -> `value` without `onChange` (L b13) (D)
- **"Changing an uncontrolled input to be controlled" warning** -> `value` starts `undefined` (L b13)
- **Page reloads on submit** -> missing `preventDefault` (18) / not using form `action` (19 note) (D)
- **Number input gives a string** -> `e.target.value` is always a string; TS type is honest about it (D)

## Accessibility
- **Can't reach a button with Tab / Enter does nothing** -> `div`/`span` with `onClick` (L b14) (D)
- **Screen reader reads "clickable" or nothing** -> missing role/label; icon-only button without label (L b14)
- **Focus lost after closing a dialog / deleting an item** -> no focus management (i04, a09) (D)
- **Focus outline gone** -> `outline: none` without replacement (L b14)
- **Input without label** -> placeholder used as label -> Accessibility pane (D)

## Context
- **Everything re-renders when I type** -> context value is a new object each render; one big context (i07) (D)
- **Context value is the default, not the provided one** -> component outside the provider (i06) (D)

## Performance
- **Typing feels slow** -> heavy render on each keystroke -> Profiler (a05) (D)
- **`memo` doesn't help** -> new object/function props (a02) (D)
- **Huge list is slow** -> rendering thousands of rows; virtualisation idea (a02 note)
- **Memory grows over time** -> leaked listeners/intervals/subscriptions -> Leaks panel, Memory tab (L b18)

## Errors
- **Whole page goes blank** -> uncaught render error, no error boundary (i10) (D)
- **Error boundary doesn't catch it** -> errors in event handlers/async are not caught by boundaries (i10) (D)
- **"Rendered more hooks than during the previous render"** -> conditional hook (i08) (D)
- **"Objects are not valid as a React child"** -> rendering an object/Date (D)
- **"Cannot read properties of undefined"** -> data not loaded yet; optional chaining hiding the real bug (D)

## TypeScript
- **TS happy, app crashes** -> `as` casts, `any`, non-null `!` lying about data (R3) (D)
- **Event handler type errors** -> wrong event type (`ChangeEvent<HTMLInputElement>`) (R3)
- **Impossible state reachable** -> booleans instead of a union (`status: 'idle'|'loading'|'error'|'done'`) (i05)

## Security
- **Script runs from user text** -> `dangerouslySetInnerHTML` with unsanitised input; `javascript:` URLs (R4) (D)
- **Secret visible in the browser** -> API keys in frontend code/env vars bundled (R4)

## React 18 -> 19
- **`forwardRef` everywhere / ref not passed** -> 19 ref as prop (a10)
- **`ReactDOM.render` is not a function** -> removed legacy root API in 19 (verify) (a11)
- **`propTypes`/`defaultProps` on function components ignored** -> removed in 19 (verify) (a11)
- **Effects run twice after upgrading to 18** -> StrictMode remount (a11)
