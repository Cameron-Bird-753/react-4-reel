// Glossary: docs/architecture/engine-spec.md section 11 and
// docs/architecture/lesson-spec.md section 10. Entries are written by the
// content tasks; the format is `{ term, plain, technical }` keyed by term id:
//
//   'stale-closure': {
//     term: 'Stale closure',
//     plain: 'A function that still remembers an old value.',
//     technical: 'A closure captured in an earlier render; it reads that render’s snapshot.',
//   }
//
// A test renders every lesson's Technical section and every concept card's
// Technical section and fails when a <Term id> has no entry here.

export type GlossaryEntry = {
  // Display name, usually the term as it is written in prose.
  term: string;
  // One plain sentence, shown by <Term> on focus and hover.
  plain: string;
  // One technical sentence for the glossary page.
  technical: string;
  // The animation that shows the term (an id of visuals/scenes.ts).
  scene?: string;
};

export const GLOSSARY: Record<string, GlossaryEntry> = {
  effect: {
    term: 'Effect',
    plain: 'Code React runs after it has put the result on screen, for work outside React like timers or requests.',
    technical:
      'A function passed to useEffect that runs after the commit phase; if it returns a cleanup, React runs that later.',
  },
  'use-effect': {
    term: 'useEffect',
    plain: 'The hook that lets a component run code after it appears on screen and keep it in step with the outside world.',
    technical:
      'A React hook that registers a function to run after the commit phase and re-runs it when an entry of its dependency array changes by Object.is; it returns nothing, and the callback may return a cleanup.',
  },
  'effect-run': {
    term: 'Effect run',
    plain: 'One execution of the code inside an effect, with the reason React ran it.',
    technical:
      'One call of an effect callback after a commit, labelled in the Timeline as a first run, a run whose dependency indexes changed, or a run of an effect with no dependency array.',
  },
  cleanup: {
    term: 'Cleanup',
    plain: 'The small function an effect returns, so the effect can undo what it started.',
    technical:
      'The function an effect returns; React calls it before the next run of that effect and on unmount.',
  },
  mount: {
    term: 'Mount',
    plain: 'Putting a component on the screen for the first time.',
    technical:
      'The first render of a component instance into the tree; React creates the instance and runs its effects after the commit.',
  },
  unmount: {
    term: 'Unmount',
    plain: 'Removing a component from the screen.',
    technical:
      'React removing a component instance from the tree: it runs the effect cleanups and discards the state.',
  },
  interval: {
    term: 'Interval',
    plain: 'A timer that runs the same function again and again, every few milliseconds.',
    technical:
      'setInterval(callback, delay) schedules a callback repeatedly; the handle it returns is passed to clearInterval to stop it.',
  },
  'strict-mode': {
    term: 'StrictMode',
    plain: 'A development-only wrapper that runs your code twice so mistakes show up sooner.',
    technical:
      'In development, StrictMode double-invokes render and runs effect setup, cleanup and setup again; production builds are unaffected.',
  },
  'dependency-array': {
    term: 'Dependency array',
    plain: 'The list after an effect that tells React when the effect has to run again.',
    technical:
      'The second argument to useEffect: React re-runs the effect when one of the values changes by Object.is, and an empty array means it never re-runs.',
  },
  'exhaustive-deps': {
    term: 'exhaustive-deps rule',
    plain: 'A lint rule that points out a value an effect reads but forgot to put in its dependency array.',
    technical:
      'react-hooks/exhaustive-deps, part of eslint-plugin-react-hooks: it compares the values an effect callback reads with its dependency array and reports a missing dependency or an unnecessary one.',
  },
  commit: {
    term: 'Commit',
    plain: 'The moment React writes the rendered result to the screen.',
    technical:
      'The commit phase applies a finished render to the DOM, then runs layout effects and passive effects.',
    scene: 'render-commit',
  },
  render: {
    term: 'Render',
    plain: 'The step where React asks a component what the page should look like, using its props and state.',
    technical:
      'The render phase calls component functions to build an element tree; React may call them more than once and throw a result away before committing it.',
  },
  'render-output': {
    term: 'Render output',
    plain: 'What a component returns for one render: the JSX that React turns into the page.',
    technical:
      'The element tree a component returns from one render, built from that render\'s props and state; React reconciles it with the previous tree and commits the differences.',
  },
  'pure-function': {
    term: 'Pure function',
    plain: 'A function with no surprises: the same inputs always give the same output, and calling it changes nothing else.',
    technical:
      'A function that returns the same result for the same arguments and has no side effects; React requires a component render to be pure.',
  },
  'side-effect': {
    term: 'Side effect',
    plain: 'A change outside the calculation itself, such as writing a log, sending data or changing the page by hand.',
    technical:
      'Any observable change outside a function return value, such as a write, a request or a read of the clock; in React it belongs in an event handler or an effect, not in render.',
  },
  module: {
    term: 'Module',
    plain: 'One file of code whose names other files can use.',
    technical:
      'A file with its own scope; its top-level bindings can be exported and imported by other modules.',
  },
  import: {
    term: 'Import',
    plain: 'The line that brings a name from another file into this one.',
    technical:
      'An import declaration binds a name that another module exports; the imported binding is read-only.',
  },
  export: {
    term: 'Export',
    plain: 'The keyword that lets other files use something this file defines.',
    technical:
      'An export declaration exposes a module binding: a named export is imported by name, a default export as the module default.',
  },
  function: {
    term: 'Function',
    plain: 'A named block of code that does one job when it is called.',
    technical:
      'A function declaration or expression; calling it runs the body and returns the value of its return statement, or undefined.',
  },
  return: {
    term: 'Return',
    plain: 'The word that hands a result back from a function.',
    technical:
      'A return statement ends the current function call and gives its value to the caller; a component returns its JSX.',
  },
  jsx: {
    term: 'JSX',
    plain: 'HTML-like code inside JavaScript that says what should appear on screen.',
    technical:
      'JSX is expression syntax that the build turns into React element creation calls.',
  },
  'react-element': {
    term: 'React element',
    plain: 'A small object that describes one thing to show; React turns it into DOM nodes later.',
    technical:
      'The { type, props, key } object returned by createElement or the jsx runtime: a description of UI, not a DOM node.',
  },
  'create-element': {
    term: 'createElement',
    plain: 'The function that makes an element object; JSX is a shorter way to call it.',
    technical:
      'React.createElement(type, props, ...children) builds one element object; the automatic jsx runtime call does the same job for JSX.',
  },
  component: {
    term: 'Component',
    plain: 'A function that returns the elements for one part of the screen.',
    technical:
      'A function component receives props and returns an element tree; React gives each element with that type its own instance and hook list.',
  },
  props: {
    term: 'Props',
    plain: 'The values a component is given from outside.',
    technical:
      'The read-only inputs passed to a component as one object; the parent owns them, so a component must not mutate them.',
  },
  'one-way-data-flow': {
    term: 'One-way data flow',
    plain: 'Data goes down from parent to child; messages about changes go back up.',
    technical:
      'Values travel down as props and changes travel up as callback calls; only the component that owns the state writes it.',
  },
  owner: {
    term: 'Owner',
    plain: 'The one component that keeps a value and is allowed to change it.',
    technical:
      'The component that calls useState for a value; it writes the value and passes it to the components below it through props.',
  },
  state: {
    term: 'State',
    plain: 'Values a component remembers between renders, such as a cart or a counter.',
    technical:
      'Data held by a component instance through useState or useReducer; a setter schedules a render, and the value belongs to that component.',
  },
  'derived-value': {
    term: 'Derived value',
    plain: 'A value you work out from other values, instead of storing a second copy.',
    technical:
      'A value calculated during render from props or state, such as a total or a filtered list; keeping it in state adds a second owner that can drift.',
  },
  'derived-state': {
    term: 'Derived state',
    plain: 'A value worked out from other values while the screen is drawn, not kept as a second copy.',
    technical:
      'A value calculated during render from props or state, such as a total, a count or a filtered list; storing it in useState adds a second owner that an effect has to keep in sync.',
  },
  'effect-chain': {
    term: 'Effect chain',
    plain: 'One effect changes a value, which makes the next effect run, and so on.',
    technical:
      'A series of effects whose setState changes another effect’s dependency, so one action causes a cascade of extra renders and commits.',
  },
  'use-callback': {
    term: 'useCallback',
    plain: 'A hook that keeps one function for as long as its inputs stay the same.',
    technical:
      'useCallback(fn, deps) returns the same function reference until a dependency changes by Object.is; it is used to keep a callback stable for a memoised child or as an effect dependency.',
  },
  'use-memo': {
    term: 'useMemo',
    plain: 'A hook that remembers the result of an expensive calculation until its inputs change.',
    technical:
      'useMemo(factory, deps) caches the factory’s result between renders and recomputes it only when a dependency changes by Object.is; it is a performance tool, not a way to keep a value correct.',
  },
  'use-state': {
    term: 'useState',
    plain: 'The React hook that gives a component a value it remembers between renders, plus a setter to change it.',
    technical:
      'useState(initial) returns the current value and a setter; the setter queues an update and schedules a re-render, and the next render receives the new value.',
  },
  'use-reducer': {
    term: 'useReducer',
    plain: 'The React hook that keeps a value and changes it by sending actions to a reducer.',
    technical:
      'useReducer(reducer, initialState) returns the current state and a dispatch function; dispatch(action) asks React to call reducer(state, action), and the value it returns becomes the state of the next render.',
  },
  reducer: {
    term: 'Reducer',
    plain: 'A function that takes the current state and an action and returns the next state, without changing the old one.',
    technical:
      'A pure function (state, action) => newState: it returns a new state object for the action and leaves the received state untouched, so React can compare the references and decide whether to render.',
  },
  action: {
    term: 'Action',
    plain: 'A function React runs when a form is submitted, or a small object that says what just happened to a reducer.',
    technical:
      'In React 19, a function passed to a form’s action prop: React calls it with the FormData on submit and keeps the browser from navigating. In a reducer, an object whose type field selects the transition and whose other fields carry the data, such as { type: "failed", message }.',
  },
  'discriminated-union': {
    term: 'Discriminated union',
    plain: 'A type made of several object shapes that share one label field, so only one shape is true at a time.',
    technical:
      'A union of object types with a common literal discriminant property, such as status; TypeScript narrows the union when the discriminant is checked, and each branch exposes only its own fields.',
  },
  'impossible-state': {
    term: 'Impossible state',
    plain: 'A combination of values that should never happen, such as loading and error showing at the same time.',
    technical:
      'A state combination the screen cannot sensibly represent, usually produced by independent boolean flags; one union value with a single status makes the combination unrepresentable.',
  },
  'state-snapshot': {
    term: 'State snapshot',
    plain: 'The values a render sees, frozen for that render: a later change does not alter the photo the current code is reading.',
    technical:
      'The state values of one render; a setter called during that render does not change them, so the render, its handlers and its effects keep reading the same snapshot.',
    scene: 'snapshot',
  },
  'updater-function': {
    term: 'Updater function',
    plain: 'A function you give a setter instead of a value, so React works out the next value from the latest one.',
    technical:
      'The function form of a setter, such as setCount((value) => value + 1); React calls queued updaters in order with the previous result, instead of storing a value computed from the current render.',
  },
  're-render': {
    term: 'Re-render',
    plain: 'React running a component again, with the new props and state, to work out what the page should look like.',
    technical:
      'A render scheduled by a state update, a parent render or a context change; React builds a new element tree and commits only the differences to the DOM.',
  },
  'immutable-update': {
    term: 'Immutable update',
    plain: 'Making a new copy of an array or object with the change in it, instead of changing the original.',
    technical:
      'An update that creates a new array or object from the previous one, such as [...items, item] or { ...profile, name }, so the reference changes and React renders while the old value stays untouched.',
  },
  batching: {
    term: 'Batching',
    plain: 'React collecting several updates from one action and rendering once with all of them.',
    technical:
      'React grouping state updates made in the same tick into a single render; event-handler updates are batched in 18 and 19 alike, and automatic batching outside event handlers has applied since React 18.',
    scene: 'batching',
  },
  'automatic-batching': {
    term: 'Automatic batching',
    plain: 'React collecting updates from a timer or a promise into one render, without you asking for it.',
    technical:
      'Batching that applies to every update queued in a tick, not only updates made in a React event handler; React 18 extended it to timeouts and promise continuations.',
  },
  'flush-sync': {
    term: 'flushSync',
    plain: 'A call that tells React to render and update the screen right now instead of waiting for the rest of the event.',
    technical:
      'A react-dom function that flushes the updates queued inside its callback, rendering and committing before it returns; it is meant for the rare case where the next line must read the updated DOM, and during render, in an effect or in a class lifecycle method it does not flush: React logs a warning and renders later as usual.',
  },
  transition: {
    term: 'Transition',
    plain: 'An update React is allowed to do after the urgent work, such as the typing that started it.',
    technical:
      'An update scheduled inside startTransition or a useTransition startTransition callback; React renders it in the background, may interrupt or discard that render, and keeps the previous UI until it commits.',
  },
  'css-transition': {
    term: 'CSS transition',
    plain: 'A rule that makes the browser draw the steps between the old look and the new look of an element.',
    technical:
      'When a style with a transition changes on an element that was already drawn, the browser animates between the two values; React renders once and does not draw the frames. An element that is new, for example after a key change, or that was display: none has no old value to start from, so it does not animate without @starting-style.',
    scene: 'page-moves',
  },
  'deferred-value': {
    term: 'Deferred value',
    plain: 'A copy of a value that React may show a little late while the expensive part of the screen catches up.',
    technical:
      'The value returned by useDeferredValue: during an urgent update it is the previous value, and React then re-renders in the background with the new one, so consumers can use the old result without blocking the urgent commit.',
  },
  'concurrent-rendering': {
    term: 'Concurrent rendering',
    plain: 'React preparing the next screen in the background while the current one stays usable.',
    technical:
      'The renderer working on updates that it can interrupt, restart or throw away before commit; transitions and deferred values opt work into it in React 18 and 19, but the JavaScript still runs on the main thread.',
  },
  'is-pending': {
    term: 'isPending',
    plain: 'A true/false flag that says a non-urgent update is still on its way.',
    technical:
      'The boolean returned by useTransition; it is true from the start of its transition until the transition result commits, so the UI can show a pending hint while keeping the previous content.',
  },
  'single-source-of-truth': {
    term: 'Single source of truth',
    plain: 'One place keeps a value, and every display reads that one place.',
    technical:
      'A design rule that stores each piece of data in exactly one owner and derives every display from it, so copies cannot drift apart.',
  },
  'lifting-state-up': {
    term: 'Lifting state up',
    plain: 'Moving a value to the parent that both children share.',
    technical:
      'Moving state to the closest common ancestor of the components that need it, so the parent owns it and passes it down as props.',
  },
  'callback-prop': {
    term: 'Callback prop',
    plain: 'A function a parent passes down, so a child can ask the parent to change something.',
    technical:
      'A function-valued prop such as onAdd(id) that a child calls to report an event; the parent owning the state runs its setter.',
  },
  handler: {
    term: 'Handler',
    plain: 'A function that runs after an event, such as a click or a keystroke.',
    technical:
      'An event handler or a function passed down as a prop, called after the user acts; it reports the event, and the component that owns the state makes the change.',
  },
  typescript: {
    term: 'TypeScript',
    plain: 'JavaScript with a checker that reads the types before the code runs.',
    technical:
      'A typed superset of JavaScript whose compiler checks values against their declared types and erases those types in the build output.',
  },
  'type-annotation': {
    term: 'Type annotation',
    plain: 'The label that says what kind of value something is.',
    technical:
      'Syntax such as `price: number` or `type Product = {...}` that declares the type the checker enforces; annotations are erased at runtime.',
  },
  any: {
    term: 'any',
    plain: 'A type that turns the checker off for a value.',
    technical:
      'The TypeScript type that is compatible with every other type and allows every operation, so a value typed any is not checked until a test narrows it.',
  },
  json: {
    term: 'JSON',
    plain: 'Text that stores data in a fixed, readable shape.',
    technical:
      'A text format for objects, arrays, strings, numbers, booleans and null; JSON.parse returns any because the text is not checked against a TypeScript type.',
  },
  'union-type': {
    term: 'Union type',
    plain: 'A type that allows one of a few exact values.',
    technical:
      "A type written as 'idle' | 'loading' | 'error' | 'done', or a union of object types; the checker accepts only a member of the union and narrows it after a test.",
  },
  generic: {
    term: 'Generic',
    plain: 'A function or component written once for many item types, with the item type filled in at the call.',
    technical:
      'A declaration with a type parameter, such as List<T>, that the call site instantiates with a concrete type; TypeScript checks the body for every valid T.',
  },
  'type-assertion': {
    term: 'Type assertion',
    plain: 'Telling the checker to treat a value as a type it has not proved.',
    technical:
      'The as T syntax, which removes a type error by declaring a conversion the runtime does not perform; it is erased with the other annotations.',
    scene: 'label-and-box',
  },
  'non-null-assertion': {
    term: 'Non-null assertion',
    plain: 'A promise that a value is not null or undefined, written with a ! after it.',
    technical:
      "The postfix ! operator, which removes null and undefined from a value's type without a runtime check; it is erased and does not catch a missing value.",
  },
  'event-type': {
    term: 'Event type',
    plain: 'The type of the event object a handler receives, such as a change on a text input.',
    technical:
      "A React event type such as ChangeEvent<HTMLInputElement> or MouseEvent<HTMLButtonElement> that types the event's properties, including its target and currentTarget.",
  },
  'type-guard': {
    term: 'Type guard',
    plain: "A check that proves at runtime what a value's type is, so the checker can narrow it.",
    technical:
      "A function whose return type is a type predicate, such as value is Order, or a built-in check like typeof value === 'string', after which TypeScript narrows the value in that branch.",
    scene: 'label-and-box',
  },
  hook: {
    term: 'Hook',
    plain: 'A function such as useState that gives a component memory or another React feature.',
    technical:
      'A function whose call is recorded in the component instance’s ordered hook list; the count and order must match on every render.',
  },
  undefined: {
    term: 'Undefined',
    plain: 'A value JavaScript uses when nothing is there.',
    technical:
      "The value of a declared but unassigned binding, and of a missing property read; typeof undefined is 'undefined'.",
  },
  typeerror: {
    term: 'TypeError',
    plain: 'An error that says a value is not the kind the code expected.',
    technical:
      'A built-in error thrown when an operation is applied to a value of the wrong type, such as reading a property of undefined.',
  },
  'stack-trace': {
    term: 'Stack trace',
    plain: 'The list of function calls that led to an error, newest first.',
    technical:
      'The call stack printed with an error: each frame names a function and a file:line, and the throwing frame comes first.',
    scene: 'error-stack',
  },
  'component-stack': {
    term: 'Component stack',
    plain: 'The list of React components an error passed through, from the component that failed up to the top of the page.',
    technical:
      'The component tree React reports for an error thrown while rendering (React 19 passes it as info.componentStack; React 18 also printed it in the Console): entries name a component and its source location, from the failed component up through its parents, and they are separate from the JavaScript call stack.',
  },
  primitive: {
    term: 'Primitive',
    plain: 'A simple value, like a number, a string or a true/false flag, that a box holds itself.',
    technical:
      'A JavaScript primitive (string, number, boolean, null, undefined, symbol, bigint) is copied by value; strict equality compares two primitives by their value.',
  },
  reference: {
    term: 'Reference',
    plain: 'A way to find an object, not the object itself; two boxes can hold the same reference.',
    technical:
      'The value a variable holds when it points at an object, array or function; assigning or passing it copies the reference, so both names reach the same object.',
  },
  'strict-equality': {
    term: 'Strict equality',
    plain: 'The === check: for objects it asks whether two names point at the same object.',
    technical:
      'Strict equality (===) compares primitives by value and objects by reference; it does not convert types first, and Object.is differs only for NaN and -0.',
  },
  spread: {
    term: 'Spread',
    plain: 'The three-dot syntax that writes a new outer object or array from an existing one.',
    technical:
      'Object spread ({ ...value }) and array spread ([...value]) create a new top-level object or array; nested values are still shared references.',
    scene: 'list-pipeline',
  },
  'shallow-copy': {
    term: 'Shallow copy',
    plain: 'A copy of the outer object that still shares the things inside it.',
    technical:
      'A shallow copy creates a new outer object or array whose nested objects and arrays are the same references as in the original.',
  },
  'deep-copy': {
    term: 'Deep copy',
    plain: 'A copy that also copies everything inside, so the two share nothing.',
    technical:
      'A deep copy duplicates the whole object tree; structuredClone(value) is the browser built-in; it throws on a function and turns a class instance into a plain object.',
  },
  identity: {
    term: 'Identity',
    plain: 'Which particular object something is; two names share an identity when they point at the same object.',
    technical:
      "An object's identity is its place in memory: === and Object.is compare identity, so two objects with equal contents have different identities.",
  },
  'arrow-function': {
    term: 'Arrow function',
    plain: 'A short way to write a function: the part after the arrow runs when the function is called.',
    technical:
      'A function expression written with =>; it has no own this, and an expression body returns that expression.',
  },
  destructuring: {
    term: 'Destructuring',
    plain: 'Opening an object or array and taking the parts you need out into names.',
    technical:
      'A binding pattern that reads properties or elements into variables; it can appear in declarations, parameters and assignments.',
  },
  'template-literal': {
    term: 'Template literal',
    plain: 'Text written with backticks, where the holes between ${ and } are filled by values.',
    technical:
      'A string literal delimited by backticks; it supports ${expression} interpolation and can span lines.',
  },
  scope: {
    term: 'Scope',
    plain: 'The part of the code where a name can be seen.',
    technical:
      'The region where a binding is visible: a block, a function or a module; a closure keeps its outer scope alive.',
  },
  closure: {
    term: 'Closure',
    plain: 'A function that carries a backpack of the variables around it when it was made.',
    technical:
      'A function together with the lexical environment it captured; it can read those outer bindings when it is called later.',
  },
  'stale-closure': {
    term: 'Stale closure',
    plain: 'A function whose backpack still holds an old value.',
    technical:
      'A closure that captured a binding or value from an earlier scope or render, so it keeps reading the captured snapshot instead of the current value.',
    scene: 'stale-closure',
  },
  promise: {
    term: 'Promise',
    plain: 'An object that stands for an answer that will arrive later.',
    technical:
      'An object with a settled state (fulfilled or rejected) and then/catch/finally handlers; the handlers run as microtasks, not immediately.',
  },
  'async-function': {
    term: 'Async function',
    plain: 'A function that always hands back a promise and can pause at await.',
    technical:
      'A function declared with async; it always returns a promise, and an exception thrown inside it becomes a rejected promise.',
  },
  await: {
    term: 'Await',
    plain: 'The keyword that pauses an async function until the promise has an answer.',
    technical:
      'await yields the async function until the promise settles, then resumes with its value or throws its rejection; it is only allowed inside async code.',
  },
  'event-loop': {
    term: 'Event loop',
    plain: 'The queue that runs waiting callbacks when the current code is finished.',
    technical:
      'The host loop that takes one task at a time and runs every waiting microtask before the next task; promise continuations are microtasks, so they run before the next timer.',
    scene: 'event-loop',
  },
  'race-condition': {
    term: 'Race condition',
    plain: 'A bug where the result depends on which of two events happens first.',
    technical:
      'A timing-dependent bug in which concurrent operations read or write shared state in an order the code did not control.',
    scene: 'race',
  },
  'stale-response': {
    term: 'Stale response',
    plain: 'An answer to an older request that is no longer the one we want.',
    technical:
      'A response that a later request has superseded; writing it to state shows data for an earlier query or pick.',
  },
  'abort-controller': {
    term: 'AbortController',
    plain: 'The browser tool that lets you cancel a request you no longer need.',
    technical:
      'A DOM API whose AbortSignal is passed to fetch or fakeApi; calling abort() rejects the pending request with an AbortError and clears its timer.',
  },
  'loading-state': {
    term: 'Loading state',
    plain: 'A value that tells the screen a request is still on its way.',
    technical:
      'A state value, usually one member of a status union, set before a request starts and cleared when it settles, so the render can show progress instead of an empty list.',
  },
  'error-state': {
    term: 'Error state',
    plain: 'A value that tells the screen a request failed, so it can say so.',
    technical:
      'A state value set when a request rejects, so the render shows a message instead of an unchanged or empty view.',
  },
  dom: {
    term: 'DOM',
    plain: 'The tree of boxes the browser builds from the page; code can add, remove and change them.',
    technical:
      'The Document Object Model: an in-memory tree of Node objects that represents the document, with each element as one kind of node.',
  },
  node: {
    term: 'Node',
    plain: 'One box in the page tree.',
    technical:
      'Node is the base interface for every item in the DOM tree: elements, text, comments and the document itself.',
  },
  element: {
    term: 'Element',
    plain: 'A node that is a tag, such as a button or a paragraph.',
    technical:
      'An Element is a Node with a tag name, attributes and children; document.createElement makes one before it is attached to the tree.',
  },
  'event-listener': {
    term: 'Event listener',
    plain: 'A function that waits for a click or another event on an element.',
    technical:
      'A callback registered with addEventListener(type, listener); removeEventListener removes it, and it must be the same function reference that was added.',
  },
  bubbling: {
    term: 'Bubbling',
    plain: 'An event travels from the element that was clicked up through its parents.',
    technical:
      'The bubble phase of event dispatch calls listeners on the target and then on each ancestor; event.target stays the clicked node while event.currentTarget is the node whose listener is running.',
    scene: 'click-bubbles',
  },
  portal: {
    term: 'Portal',
    plain: 'A way to draw part of a component somewhere else on the page while keeping it part of that component.',
    technical:
      'The result of createPortal(children, domNode): the DOM nodes are inserted under domNode, but the elements stay in the React tree of the component that called createPortal, so React events from them bubble to that component\'s React ancestors.',
  },
  'event-bubbling': {
    term: 'Event bubbling',
    plain: 'A click travels from the thing you clicked up to its parents, and React sends it up its own component tree as well.',
    technical:
      'The bubble phase of DOM event dispatch, plus React\'s synthetic events, which propagate from the target up the React tree; a portal renders elsewhere in the DOM but still bubbles to the React parent that rendered it, so the DOM parent chain and the React parent chain can differ.',
  },
  'event-delegation': {
    term: 'Event delegation',
    plain: 'One listener on a parent handles clicks from many children.',
    technical:
      'A pattern that attaches one listener to an ancestor and reads event.target to find the clicked child, so children added later are handled too.',
  },
  focus: {
    term: 'Focus',
    plain: 'The element that receives keyboard input right now.',
    technical:
      'A document has one focused element at a time; natively focusable elements such as buttons take part in the Tab order and show a focus indicator.',
  },
  ref: {
    term: 'Ref',
    plain: 'A handle to one thing, usually a page node, so code can act on it directly.',
    technical:
      'A mutable { current } object from useRef, or a ref callback, that points at a DOM node or another value; changing it does not trigger a render, and in React 19 a ref callback may return a cleanup function.',
  },
  imperative: {
    term: 'Imperative',
    plain: 'Code that tells the page exactly what to change, step by step.',
    technical:
      'An imperative DOM API changes a node directly, such as textContent, classList or remove(); React\'s declarative render describes the result and works out the changes instead.',
  },
  declarative: {
    term: 'Declarative',
    plain: 'Saying what the page should look like and letting the tool work out how to change it.',
    technical:
      'A declarative component returns elements for its props and state; React reconciles the new tree with the previous one and applies the resulting DOM changes.',
  },
  reconciliation: {
    term: 'Reconciliation',
    plain: 'React comparing the new description of the page with the last one to decide what to change.',
    technical:
      'The algorithm that compares the new element tree with the tree from the previous render; the differences it finds drive the DOM operations of the commit.',
  },
  'element-type': {
    term: 'Element type',
    plain: 'The kind of thing an element describes: a built-in tag like section, or a component function.',
    technical:
      'The type field of a React element: the string tag for a host element or the function or class for a component; reconciliation compares it with the previous element at the same position to decide whether to reuse an instance.',
  },
  position: {
    term: 'Position',
    plain: 'The slot an element occupies among its siblings in the tree.',
    technical:
      'An element index among its siblings under the same parent; with the element type it forms the identity of an unkeyed component, so an element that moves one slot along takes over whatever instance of the same type was in that slot, or mounts anew.',
  },
  key: {
    term: 'Key',
    plain: 'The name tag React uses to match each row of a list from one render to the next.',
    technical:
      'The key prop on an element in an array: a stable, sibling-unique identifier that reconciliation uses to match the previous row to the new one; React reads it and does not pass it to the component.',
    scene: 'keys',
  },
  'list-rendering': {
    term: 'List rendering',
    plain: 'Turning an array of data into one row of elements per item, usually with map.',
    technical:
      'Rendering an array with array.map so each item returns one element; React needs a key on each returned element to match the rows across renders.',
  },
  'component-identity': {
    term: 'Component identity',
    plain: 'What tells React that the component on screen now is the same one as before, so it keeps its state.',
    technical:
      'React compares the element type and its position in the tree, or the explicit key, to decide whether to reuse a component instance and its state or to unmount it and mount a new one.',
  },
  'conditional-rendering': {
    term: 'Conditional rendering',
    plain: 'Showing part of the page only when a condition is true, by rendering nothing when it is false.',
    technical:
      'Returning an element or null from a condition such as `{show && <Form />}`; when the element is not rendered, its subtree unmounts and its state is discarded.',
  },
  'key-reset': {
    term: 'Key reset',
    plain: 'Changing a component\u2019s key on purpose, so React throws its old state away and starts fresh.',
    technical:
      'A different key at the same position makes React treat the element as a new instance: the old component unmounts, its state is discarded, and a new one mounts with its initial state.',
  },
  'not-found-error': {
    term: 'NotFoundError',
    plain: 'An error that says the node the code tried to remove is not under its parent any more.',
    technical:
      'The DOMException that removeChild throws when the node is not a child of the given parent; React\'s commit raises it when code removed a node React still renders.',
  },
  devtools: {
    term: 'DevTools',
    plain: "The browser's built-in workshop: panels that show the page's elements, messages, code and requests.",
    technical:
      'The browser developer tools, opened with F12 or the page context menu; separate panels inspect the DOM, the Console, Sources, the Network and performance.',
  },
  console: {
    term: 'Console',
    plain: 'The panel where the page prints messages and errors.',
    technical:
      'The DevTools panel that records console API calls and uncaught errors, each with a file:line link; console.log writes a line without stopping the page.',
  },
  breakpoint: {
    term: 'Breakpoint',
    plain: 'A marker on a code line that pauses the page just before that line runs.',
    technical:
      'A Sources debugger stop point: execution pauses before the line, the Scope pane shows the local bindings, and stepping runs one line or one call at a time.',
  },
  'network-tab': {
    term: 'Network panel',
    plain: 'The panel that lists the requests the page makes and how long each answer takes.',
    technical:
      'The DevTools panel that records each request with its status, size, timing and response; throttling simulates a slow connection.',
  },
  'troubleshooting-method': {
    term: 'Troubleshooting method',
    plain: 'A fixed order of steps for finding a bug instead of guessing.',
    technical:
      'The seven steps of the curriculum: describe, locate, find the owner, inspect, check the order, test one hypothesis with one change, then prevent.',
    scene: 'seven-steps',
  },
  'react-devtools': {
    term: 'React DevTools',
    plain: 'A browser extension that shows the React components on the page, each one\u2019s hooks and who rendered it.',
    technical:
      'The browser extension that reads the React fiber tree and adds the Components and Profiler panels; it works with React 18 and 19 and shows hooks, component props and the owner chain.',
  },
  profiler: {
    term: 'Profiler',
    plain: 'The React DevTools panel that records a session and lists each render pass with the components that took part in it.',
    technical:
      'The React DevTools Profiler records commits during an interaction and lists the components that rendered in each commit, with timings and a ranked view of the slowest ones.',
  },
  'render-cost': {
    term: 'Render cost',
    plain: 'The work React does every time it runs a component to work out what the screen should show.',
    technical:
      'The work of one render: calling the component function, reading props and state, running the calculations in its body and building the element tree; the cost that matters is that work multiplied by the number of renders an action causes.',
  },
  'hot-path': {
    term: 'Hot path',
    plain: 'The code that runs again every time someone does the same common action, such as typing a character.',
    technical:
      'The part of the code on the path of a frequent action; a cost there is paid once per repetition, so its total is the cost per run times how often the action happens and how large the data can grow.',
  },
  profiling: {
    term: 'Profiling',
    plain: 'Recording what React did during an interaction, so a guess about the expensive part can be checked instead of trusted.',
    technical:
      'Recording an interaction with the React DevTools Profiler and reading the commits, the flamegraph and "Why did this render?"; it confirms a cost read from the code and shows any cost the read missed.',
  },
  'profiler-flamegraph': {
    term: 'Profiler flamegraph',
    plain: 'The chart of one render pass, where each bar is a component and a wider bar means that component took longer.',
    technical:
      'The React DevTools Profiler view of one commit: the component tree with a bar per component, grey for those that did not render, and wider for those that took longer to render (children included).',
  },
  'why-did-this-render': {
    term: 'Why did this render?',
    plain: 'A React DevTools panel that says what changed just before a component rendered.',
    technical:
      'The React DevTools Profiler panel for a selected component and commit; it lists the changed props, state, context value or hooks that caused that component to render.',
  },
  'render-cause': {
    term: 'Render cause',
    plain: 'The reason a component rendered: new props, new state, a context change, or a parent that rendered.',
    technical:
      'The input change React reports for a commit: changed props or state, a context whose identity changed, or a parent render; the Profiler "Why did this render?" panel names it.',
  },
  'highlight-updates': {
    term: 'Highlight updates',
    plain: 'A React DevTools setting that draws a box around a component each time it renders.',
    technical:
      'A React DevTools option that paints a box around a component when it renders, so an unexpected parent render or a render loop is visible without a console log.',
  },
  'error-message': {
    term: 'Error message',
    plain: 'The text a program prints when something fails; the first line names the failure and the next lines show where it happened.',
    technical:
      'The message and stack printed for an uncaught exception: the first line names the error type and detail, and the frames below name a function and file:line, newest first.',
  },
  'minified-error': {
    term: 'Minified error',
    plain: 'A short error code that a production build shows instead of the long message, with a link that explains it.',
    technical:
      'A production build replaces long React error text with a short code (for example "Minified React error #...") and a react.dev link, because the full message is removed to keep the bundle small.',
  },
  'source-map': {
    term: 'Source map',
    plain: 'A file that tells the browser which original line a minified or compiled line came from.',
    technical:
      'A JSON file that maps generated or minified positions back to the original source file, line and column; DevTools uses it in Sources so a production frame can be opened at the code that was written.',
  },
  'error-decoder': {
    term: 'Error decoder',
    plain: 'The react.dev page that explains a short production error code in full.',
    technical:
      'The page at https://react.dev/errors/<code> that expands a minified React error code into the full error message and its cause, since the production build keeps only the code to save bundle size.',
  },
  'controlled-input': {
    term: 'Controlled input',
    plain: 'An input whose text comes from state, with a handler that writes every keystroke back into that state.',
    technical:
      'A form field with a value prop supplied by state and an onChange handler that calls the setter; React owns the displayed value, so the field and the state stay identical.',
  },
  'uncontrolled-input': {
    term: 'Uncontrolled input',
    plain: 'An input that keeps its own text in the page, with React only setting a starting value.',
    technical:
      'A form field without a value prop (optionally a defaultValue) whose text the DOM owns; React reads the value on demand, such as a FormData read on submit.',
  },
  'on-change': {
    term: 'onChange',
    plain: 'The handler React calls after the text of an input changes.',
    technical:
      'The change event prop on a form field; React passes a synthetic event whose currentTarget is the field, and passing event.currentTarget.value to the setter keeps a controlled input in sync.',
  },
  'prevent-default': {
    term: 'preventDefault',
    plain: 'The call that stops the browser from doing its usual action, such as reloading the page on submit.',
    technical:
      'The event method that cancels the browser’s default action for that event, such as the form submission navigation, before the handler does its own work.',
  },
  'form-submit': {
    term: 'Form submit',
    plain: 'The event a form raises when the user presses its submit button or Enter.',
    technical:
      'The submit event a form dispatches; its default action navigates with the fields unless preventDefault is called, while a React 19 form action receives the FormData instead.',
  },
  'event-object': {
    term: 'Event object',
    plain: 'The small package of information React hands a handler about what just happened.',
    technical:
      'React’s synthetic event wrapper for a browser event; it carries target and currentTarget. React 17 and later do not reuse the object, but currentTarget is only set while the handler runs, so read it there.',
  },
  'semantic-html': {
    term: 'Semantic HTML',
    plain: 'Choosing elements that already say what they do, like a button for an action or a label for an input.',
    technical:
      'HTML that uses an element for its meaning and built-in behaviour, so the role, focus stop and keyboard handling come from the element instead of being rebuilt in script.',
  },
  accessibility: {
    term: 'Accessibility',
    plain: 'Making a page usable by people who use a keyboard, a screen reader or another input instead of a mouse.',
    technical:
      'The property that content and controls are perceivable and operable through every supported input method and assistive technology.',
  },
  'accessible-name': {
    term: 'Accessible name',
    plain: 'The name a screen reader reads for a control, such as "Add to cart".',
    technical:
      'The name computed for an element by the accessibility API from its content, an associated label, or aria-label and aria-labelledby.',
  },
  'modal-dialog': {
    term: 'Modal dialog',
    plain: 'A dialog that takes over the page until the user closes it, so the controls behind it cannot be used.',
    technical:
      'A dialog that is modal: role="dialog" with aria-modal="true", a labelled title, focus moved inside it, Tab kept inside it, Escape to close and focus returned to the opener; the ARIA attributes describe the state, and the focus behaviour is application code.',
  },
  'aria-modal': {
    term: 'aria-modal',
    plain: 'A note to screen readers that the page behind this dialog is inactive while the dialog is open.',
    technical:
      'The aria-modal="true" attribute on an element with role="dialog"; it tells assistive technology that content outside the dialog should be treated as inert, but it does not move focus, trap Tab or hide the rest of the page from the keyboard.',
  },
  role: {
    term: 'Role',
    plain: 'The kind of thing the browser tells assistive technology an element is, such as button or link.',
    technical:
      'The semantic category exposed in the accessibility tree (button, link, textbox, generic) that determines how an element is announced and operated.',
  },
  'focus-outline': {
    term: 'Focus outline',
    plain: 'The visible ring that shows which control has keyboard focus.',
    technical:
      'The focus indicator the browser draws on the focused element, usually an outline or a :focus-visible style; suppressing it makes keyboard focus invisible.',
  },
  'screen-reader': {
    term: 'Screen reader',
    plain: 'Software that reads the page aloud and lets a blind or low-vision person navigate by controls and text.',
    technical:
      'Assistive technology that reads the accessibility tree and follows commands; it relies on roles, names and states rather than the visual layout.',
  },
  'accessibility-tree': {
    term: 'Accessibility tree',
    plain: 'The simplified map of roles, names and states that the browser gives assistive technology.',
    technical:
      'A tree built from the DOM with non-semantic and hidden nodes pruned, exposing roles, accessible names, states and relationships to assistive technology.',
  },
  'package-json': {
    term: 'package.json',
    plain: 'The file that lists a project’s packages and the commands that start, build and test it.',
    technical:
      'The npm manifest at the project root; its dependencies and devDependencies name the packages and version ranges, and its scripts name the shell commands a developer runs.',
  },
  'entry-point': {
    term: 'Entry point',
    plain: 'The file the browser loads first, which starts the app.',
    technical:
      'The module referenced by the HTML script tag, usually src/main.tsx, which creates the React root and renders the top component.',
    scene: 'which-file',
  },
  dependency: {
    term: 'Dependency',
    plain: 'A package a project uses, listed with its version in package.json.',
    technical:
      'A package named in package.json dependencies for runtime or devDependencies for build and test; the lockfile pins the exact installed version.',
  },
  route: {
    term: 'Route',
    plain: 'The rule that decides which component appears for a URL path.',
    technical:
      'A mapping from a path pattern to the element a router renders when the current URL matches it.',
  },
  tsconfig: {
    term: 'tsconfig.json',
    plain: 'The file that tells the TypeScript checker how to read the project.',
    technical:
      'The TypeScript project configuration: compilerOptions such as strict and jsx, plus the include and exclude globs that select the files.',
  },
  xss: {
    term: 'XSS',
    plain: 'A way for text from someone else to run as code in your page.',
    technical:
      "Cross-site scripting: an attacker's text becomes HTML or script that the browser executes in the page's origin, with the page's access to cookies, storage and the DOM.",
  },
  sanitise: {
    term: 'Sanitise',
    plain: 'Clean a piece of HTML so only safe tags and attributes are left.',
    technical:
      'Run untrusted HTML through a trusted sanitizer that parses it and removes scripts, event handlers and dangerous URLs before the markup is inserted.',
  },
  'dangerously-set-inner-html': {
    term: 'dangerouslySetInnerHTML',
    plain: 'An escape hatch that puts a string into the page as HTML instead of text.',
    technical:
      'A React prop whose __html value is assigned to the DOM innerHTML, so the browser parses it as markup; React performs no escaping or sanitising of that string.',
    scene: 'text-or-markup',
  },
  'javascript-url': {
    term: 'javascript: URL',
    plain: 'A link address that is really a piece of code, run when the link is followed.',
    technical:
      'A URL with the javascript: scheme, whose remaining text is executed as script in the page context; react-dom replaces it with a throwing URL when it appears in an href.',
  },
  secret: {
    term: 'Secret',
    plain: 'A key or password that lets its holder use a service, so it must stay private.',
    technical:
      'A credential such as an API key or token that grants access to a service; in a browser app it must stay on the server and never be included in the downloaded bundle.',
  },
  bundle: {
    term: 'Bundle',
    plain: 'The JavaScript file the build produces and every visitor downloads.',
    technical:
      'The output file a bundler such as Vite builds from the modules; it contains the client code, including any constant or environment value written into it, and is readable by every visitor.',
  },
  'generated-code': {
    term: 'Generated code',
    plain: 'Code written by an AI tool instead of by hand.',
    technical:
      'Source produced by an AI coding tool; it can be syntactically valid and type-check clean while still missing cleanup, stable keys, semantic elements or a runtime data check, so it is reviewed like any other code.',
  },
  'code-review': {
    term: 'Code review',
    plain: 'Reading code with questions in mind before it is accepted, instead of trusting that it works.',
    technical:
      'The practice of reading a change for correctness, ownership, effects, accessibility, types and security, and recording each finding with the evidence that supports it.',
  },
  checklist: {
    term: 'Checklist',
    plain: 'A short list of questions answered in the same order every time, so none is skipped.',
    technical:
      'A fixed list of review questions derived from the Field Guide categories; each item is answered with evidence from the code, and a missing answer becomes a finding.',
  },
  'expected-actual': {
    term: 'Expected vs actual',
    plain: 'What you thought would happen next to what really happened.',
    technical:
      'The two halves of a bug report: the intended behaviour (expected) and the observed behaviour (actual), stated separately so the difference between them is visible.',
  },
  'reproduction-steps': {
    term: 'Steps to reproduce',
    plain: 'The exact clicks and typing that make the problem happen, in order.',
    technical:
      'The shortest ordered list of actions and inputs, with the starting state, that reliably produces the bug, so another person can follow it and see the same result.',
  },
  'minimal-example': {
    term: 'Minimal example',
    plain: 'The smallest piece of code that still shows the problem.',
    technical:
      'A reduced, self-contained reproduction with the least code, data and setup needed to trigger the bug, so unrelated code does not hide the cause.',
  },
  'lift-state-up': {
    term: 'Lift state up',
    plain: 'Move a value to the parent that both children share, so one place keeps it.',
    technical:
      'Move state to the closest common ancestor of the components that need it, pass the value down as a prop, and pass changes back up through a callback.',
  },
  'prop-drilling': {
    term: 'Prop drilling',
    plain: 'Passing a value down through several components that do not use it.',
    technical:
      'The chain of props from an owner to a deep consumer through intermediate components that only forward the value; composition or context can shorten it.',
  },
  context: {
    term: 'Context',
    plain: 'A value React keeps for a whole part of the page, so components can read it without receiving it as a prop.',
    technical:
      'An object made by createContext with a default value; a provider sets a value for the tree below it, and useContext returns the value of the nearest provider above the calling component.',
  },
  provider: {
    term: 'Provider',
    plain: 'The component that sets a context value for everything below it.',
    technical:
      'The component form of a context: <Ctx.Provider value={...}> in React 18 and <Ctx value={...}> in React 19; the nearest provider above a consumer supplies its value, and a consumer with no provider above it gets the default.',
  },
  'default-value': {
    term: 'Default value',
    plain: 'The starting value a context uses when no provider is above the component.',
    technical:
      'The argument to createContext, returned by useContext only when there is no provider above the consumer; it is fixed when the context is created and is not used when a provider passes undefined.',
  },
  composition: {
    term: 'Composition',
    plain: 'Building a screen by passing pieces into a layout, instead of teaching the layout about each piece.',
    technical:
      'Passing elements, usually as children, so a component places them without knowing their data; it replaces prop drilling when the intermediate component only controls layout and does not read the value.',
  },
  memo: {
    term: 'memo',
    plain: 'A wrapper that lets React skip a component when its props are the same as last time.',
    technical:
      'memo(Component) returns a component that shallow-compares the next props with the previous ones using Object.is and reuses the previous render output when they are equal; changed state, changed context or a different position still renders it.',
  },
  memoisation: {
    term: 'Memoisation',
    plain: 'Keeping a result so the same inputs reuse it instead of doing the work again.',
    technical:
      'Caching the result of a calculation or an object with useMemo; React reuses the cached value while its dependencies are unchanged by Object.is, and computes a new one as soon as a dependency changes.',
  },
  'react-compiler': {
    term: 'React Compiler',
    plain: 'A build tool from the React team that adds the memoisation you would otherwise write by hand.',
    technical:
      'An opt-in build step that rewrites components and hooks following the Rules of React with caches for the values and JSX they produce; it supports React 17, 18 and 19, and is not installed in this app.',
  },
  'auto-memoisation': {
    term: 'Automatic memoisation',
    plain: 'A tool remembering a result for you instead of you wrapping each value in useMemo or each function in useCallback.',
    technical:
      'The caches the React Compiler inserts for values, JSX and callbacks, keyed by the inputs they read; it replaces manual memo, useMemo and useCallback in code that follows the Rules of React, and is an optimisation rather than a correctness guarantee.',
  },
  virtualisation: {
    term: 'Virtualisation',
    plain: 'Rendering only the rows that are on screen instead of the whole long list.',
    technical:
      'A list technique that keeps a moving window of visible rows plus a small overscan and renders placeholders for the rest, so the number of mounted rows stays bounded as the data grows.',
  },
  'context-splitting': {
    term: 'Context splitting',
    plain: 'Using several small contexts instead of one big one, so a component reads only the part it needs.',
    technical:
      'Dividing one context into one context per value so consumers subscribe only to the value they read; a consumer still re-renders when the context it reads changes, but no longer when an unrelated context changes.',
  },
  'referential-equality': {
    term: 'Referential equality',
    plain: 'Two names count as the same value only when they point at the same thing, not when they look alike.',
    technical:
      'Comparing identities with === or Object.is rather than comparing contents: React uses Object.is to decide whether a context value or an effect dependency changed, so a new object literal with equal fields counts as a change.',
  },
  'custom-hook': {
    term: 'Custom hook',
    plain: 'A function you write that follows the same recipe as React\'s hooks, so several components can reuse the same logic.',
    technical:
      'A function whose name starts with use that calls other hooks and returns values or callbacks; React runs its hooks as part of the calling component, so every call gets its own hook slots and state.',
  },
  'rules-of-hooks': {
    term: 'Rules of hooks',
    plain: 'The rules that keep every render calling the same hooks in the same order.',
    technical:
      'Hooks must be called unconditionally at the top level of a component or custom hook, never inside conditions, loops, nested functions or after an early return, so the hook list is the same on every render.',
  },
  'rules-of-react': {
    term: 'Rules of React',
    plain: 'The rules that let React and the compiler predict what a component will do: render is pure, and props and state are read-only.',
    technical:
      'The rules react.dev documents for components and hooks: render is a pure calculation of props and state, props and state are read-only, and hooks are called unconditionally in the same order; the compiler uses them to decide whether a component can be cached.',
  },
  'hook-order': {
    term: 'Hook order',
    plain: 'The order in which a component calls its hooks, which React uses to find the state that belongs to each call.',
    technical:
      'React stores an instance\'s hook state in a list in call order; on each render the nth hook call reads the nth slot, so skipping or adding a hook shifts every slot after it and changes the hook count React compares.',
  },
  'controlled-component': {
    term: 'Controlled component',
    plain: 'A component whose value comes from its parent and whose changes go back to the parent.',
    technical:
      'A component that renders a value from props and reports every change through a callback prop instead of storing the value in its own state.',
  },
  cache: {
    term: 'Cache',
    plain: 'A store that keeps an answer so the next reader does not have to ask again.',
    technical:
      'A store keyed by request (for example the path) that holds a promise or its result; a reader for a key with an entry reuses that entry instead of sending a new request.',
  },
  deduplication: {
    term: 'Deduplication',
    plain: 'Making several askers share one answer instead of asking once each.',
    technical:
      'When a request for a key is already pending, a later reader for the same key receives the existing promise instead of starting a second request.',
  },
  'promise-cache': {
    term: 'Promise cache',
    plain: 'A small store that keeps the promise for a request so every render and every retry can reuse it.',
    technical:
      'A map keyed by request (for example the path) that holds the promise for that key; the first render starts the request, and later renders and Suspense retries read the same promise, so use does not restart the work.',
  },
  suspense: {
    term: 'Suspense',
    plain: 'React\'s way to show a stand-in while part of the screen is waiting, instead of freezing the whole page.',
    technical:
      'A React component that catches a child\'s thrown promise during render, shows its fallback while the promise is pending, and retries the subtree when it settles; one boundary per independent part keeps the ready parts visible.',
  },
  lazy: {
    term: 'lazy',
    plain: 'A way to load a component\'s code only when it is first needed, instead of with the rest of the page.',
    technical:
      'React.lazy takes a function that returns a dynamic import of a module with a default export; the component suspends while the code loads, so it needs a Suspense boundary with a fallback above it.',
  },
  'use-api': {
    term: 'use (the hook)',
    plain: 'The hook that reads a promise while a component is rendering.',
    technical:
      'The use hook reads a promise: it throws the pending promise to the nearest Suspense boundary, then returns the resolved value when React retries; the promise must be stable across renders, or every retry starts new work.',
  },
  retry: {
    term: 'Retry',
    plain: 'Trying a failed request again, a limited number of times.',
    technical:
      'Running a failed request again up to a fixed attempt limit; between attempts the caller stays in its loading state, and it shows an error state only after the final attempt fails.',
  },
  backoff: {
    term: 'Backoff',
    plain: 'Waiting a little longer before each new try, so a busy service is not hit non-stop.',
    technical:
      'Increasing the wait between retries, for example doubling it after each failure, so repeated attempts do not overload a service that is already struggling.',
  },
  'fetching-library': {
    term: 'Fetching library',
    plain: 'A ready-made package that keeps fetched data, shares requests, retries failures and knows when an answer is out of date.',
    technical:
      'A package that adds a cache, request deduplication, retry with backoff, cache invalidation and loading/error state handling around a fetch call, instead of each component building them by hand.',
  },
  'use-ref': {
    term: 'useRef',
    plain: 'The hook that gives a component a small box that keeps its value between renders, without redrawing the screen when the value changes.',
    technical:
      'A React hook that returns the same mutable object, { current }, on every render; writing current does not schedule a render, and the object is kept for the life of the component instance.',
  },
  'dom-ref': {
    term: 'DOM ref',
    plain: 'A ref attached to an element so the component can reach the real DOM node, for things like focus or measuring.',
    technical:
      'A ref passed to a host element\'s ref prop; React assigns the DOM node to current after the commit that mounts the element and sets it back to null when the element is removed, so current is null during render.',
  },
  'focus-management': {
    term: 'Focus management',
    plain: 'Deciding where the keyboard focus goes when the screen changes, so keyboard users are not left behind.',
    technical:
      'Moving focus on purpose at each step of an interaction: into a dialog when it opens, around its controls while it is open, and back to the opener when it closes.',
  },
  'focus-trap': {
    term: 'Focus trap',
    plain: 'A rule that keeps Tab inside an open dialog so focus cannot wander to the page behind it.',
    technical:
      'A keydown handler that intercepts Tab and Shift+Tab at the last and first focusable elements of a container and wraps focus around, so the container keeps focus while it is open.',
  },
  'mutable-value': {
    term: 'Mutable value',
    plain: 'A value kept in a ref that can change without redrawing the screen.',
    technical:
      'A value stored on a ref object and changed by assigning current; it survives renders but, unlike state, a write does not schedule a render, so it must not be part of the output.',
  },
  subscription: {
    term: 'Subscription',
    plain: 'A standing request for updates from somewhere else, which keeps sending until you cancel it.',
    technical:
      'A resource outside React that delivers events until it is closed, such as a fake socket subscription; the effect that opens it returns the function that closes it as its cleanup.',
  },
  unsubscribe: {
    term: 'Unsubscribe',
    plain: 'The function that stops a subscription so no more updates arrive.',
    technical:
      'The function returned by subscribe; calling it removes the listener and clears the socket interval, and React runs it from the effect cleanup before the next effect and on unmount.',
  },
  websocket: {
    term: 'Websocket',
    plain: 'A connection that stays open in both directions, so the other side can send news whenever it has some.',
    technical:
      'A long-lived, full-duplex connection opened with a handshake; unlike a request it does not finish on its own, so it needs an explicit close when the component that opened it unmounts.',
  },
  'resource-leak': {
    term: 'Resource leak',
    plain: 'Something the page started and never stopped, so it keeps using memory and work after it is no longer needed.',
    technical:
      'A timer, listener, request or subscription that is still alive after its owner unmounted; the State & leaks panel marks it LEAK: owner unmounted.',
  },
  'error-boundary': {
    term: 'Error boundary',
    plain: 'A wall around part of the screen that shows a small broken panel instead of letting a crash take down everything.',
    technical:
      'A class component implementing static getDerivedStateFromError (and optionally componentDidCatch); React renders its fallback instead of the subtree whose descendant threw during render, in a lifecycle method or in a constructor.',
  },
  fallback: {
    term: 'Fallback',
    plain: 'The stand-in UI React shows while the real content is not ready: a message while a Suspense boundary waits, or a small panel after an error boundary catches a crash.',
    technical:
      'The UI a Suspense boundary renders while its children suspend, or the UI an error boundary renders after catching an error; a Suspense fallback is replaced by the children when their promise settles, while an error boundary keeps its own state so a reset can mount the children again.',
  },
  'render-error': {
    term: 'Render error',
    plain: 'A crash that happens while React is working out what the screen should show.',
    technical:
      'An error thrown during render, in a lifecycle method or in a constructor; React unwinds to the nearest error boundary, which is the only kind of error a boundary handles.',
  },
  'event-handler-error': {
    term: 'Event-handler error',
    plain: 'A crash that happens after a click, when the handler code runs; a wall around the widget does not catch it.',
    technical:
      'An error thrown inside an event callback such as onClick; it runs after React has committed the render, so it bypasses error boundaries and reaches the browser, where the handler needs its own try/catch.',
  },
  'use-layout-effect': {
    term: 'useLayoutEffect',
    plain: 'The effect hook that runs after React updates the screen but before the browser draws it, so a measurement can still change what the user sees.',
    technical:
      'A React hook that runs its function after the DOM is updated and before the browser paints; a state update made inside it is processed before the paint, so the correction never appears as a visible frame, and its dependency array and cleanup behave like useEffect.',
  },
  paint: {
    term: 'Paint',
    plain: 'The moment the browser draws the page on the screen.',
    technical:
      'The browser step that draws the styled and laid-out boxes to the screen; work that runs before it can change what the user sees, while work that runs after it leaves the previous frame visible first.',
  },
  layout: {
    term: 'Layout',
    plain: 'The browser working out where each box goes and how big it is, before it draws anything.',
    technical:
      'The browser step that turns the styled DOM into boxes with positions and sizes; a layout effect runs after React has mutated the DOM and before the browser recalculates and paints, so it can read and change those boxes.',
  },
  flicker: {
    term: 'Flicker',
    plain: 'A quick jump or flash you see when something appears in one place and moves a moment later.',
    technical:
      'A visible frame in which the UI shows an intermediate or wrong placement and then corrects it; a measurement that changes what is painted must run before the paint, in useLayoutEffect, to avoid it.',
  },
  'use-action-state': {
    term: 'useActionState',
    plain: 'The hook that wraps a form action and keeps its result and error, so the form can show what happened after the submit.',
    technical:
      'useActionState(action, initialState) returns [state, formAction, isPending]: the action receives the previous state and the FormData and returns the next state; formAction is passed to the form’s action prop and runs in a transition, and isPending is true while it runs.',
  },
  'use-form-status': {
    term: 'useFormStatus',
    plain: 'The hook that tells a button inside a form whether that form is still submitting.',
    technical:
      'A react-dom hook returning { pending, data, method, action } for the closest form above the calling component; it must be read inside the form, for example in a submit button child, and pending is true from submit until the form action settles.',
  },
  'use-optimistic': {
    term: 'useOptimistic',
    plain: 'The hook that shows a guess at the new value while a save is running, and drops the guess if the save fails.',
    technical:
      'useOptimistic(committedValue, update?) returns the value to show and a setter to call during an action: the temporary value lasts while the action is pending and React discards it when the action settles, unless a new committed value was returned.',
  },
  'form-data': {
    term: 'FormData',
    plain: 'The browser object that carries a form’s fields and their values to the code that handles the submit.',
    technical:
      'The object a React 19 form action receives; formData.get(name) returns the field value as a string or File, and null when the field is absent, so the handler reads it instead of a submit event.',
  },
  'external-store': {
    term: 'External store',
    plain: 'State that lives outside React, like a live feed or a small module of your own, which tells React when it changes.',
    technical:
      'State held outside React that exposes a subscribe function (listener -> unsubscribe) and a snapshot function; useSyncExternalStore connects a component to it, reads the snapshot during render and re-checks it before committing.',
  },
  subscribe: {
    term: 'Subscribe',
    plain: 'The function that says “tell me when this store changes” and returns the way to stop being told.',
    technical:
      'A store function that registers a listener and returns an unsubscribe function; useSyncExternalStore calls it in an effect and calls the returned function in the cleanup, the same cleanup shape as an effect.',
  },
  'snapshot-function': {
    term: 'Snapshot function',
    plain: 'The function a store gives React to read its current value.',
    technical:
      'The getSnapshot argument of useSyncExternalStore; React calls it during render and again before committing, and it must return the same value with Object.is until the store changes.',
  },
  tearing: {
    term: 'Tearing',
    plain: 'Two parts of one screen showing different values of the same live data at the same moment.',
    technical:
      'A commit in which two components show different versions of one external store; useSyncExternalStore prevents it by re-reading the snapshot before committing and re-rendering if the store moved.',
    scene: 'tearing',
  },
  'use-id': {
    term: 'useId',
    plain: 'The hook that gives a component its own unique id, so a label and its input can share a name without colliding with other copies.',
    technical:
      'A React hook returning a stable string id for the component instance, meant for accessibility attributes such as htmlFor, id and aria-describedby; two instances of the same component get different values, and the value is not a list key.',
  },
  'use-imperative-handle': {
    term: 'useImperativeHandle',
    plain: 'The hook that decides which few methods a parent may call on a child through a ref.',
    technical:
      'useImperativeHandle(ref, createHandle, deps) sets ref.current to the object createHandle returns, so the parent calls only the exposed methods instead of receiving the child’s DOM node; when deps change, React creates the handle again.',
  },
  'ref-as-prop': {
    term: 'Ref as a prop',
    plain: 'React 19’s way of passing a ref to a function component like any other prop, without an extra wrapper.',
    technical:
      'A React 19 change: a function component declares ref in its props, so JSX ref={...} reaches the component as a regular prop; forwardRef, which supplied the ref as a second argument in React 18, is no longer needed.',
  },
  'forward-ref': {
    term: 'forwardRef',
    plain: 'The React 18 wrapper that let a function component receive a ref from its parent.',
    technical:
      'An API that wraps a function component so the parent’s ref is passed as a second argument: forwardRef((props, ref) => ...). React 19 receives ref as a prop instead; react.dev says forwardRef will be deprecated in a future release.',
  },
  idempotent: {
    term: 'Idempotent',
    plain: 'Doing the same action twice has the same result as doing it once.',
    technical:
      'An operation is idempotent when repeating it leaves the same state: an effect that sends a page view under a stable id, or removes the listener it added in cleanup, survives StrictMode running its setup twice.',
  },
  migration: {
    term: 'Migration',
    plain: 'Moving an app from one version of a library to the next, and changing the code the new version no longer accepts.',
    technical:
      'The work of upgrading a React app to React 19: replace removed APIs such as ReactDOM.render and string refs, move ignored props to supported forms (defaultProps to default parameters, propTypes to TypeScript), and test with StrictMode on.',
  },
  'legacy-root-api': {
    term: 'Legacy root API',
    plain: 'The old way of starting a React app, with ReactDOM.render.',
    technical:
      'React 18’s deprecated ReactDOM.render and ReactDOM.hydrate, removed in React 19 in favour of createRoot and hydrateRoot from react-dom/client; unmountComponentAtNode is replaced by root.unmount().',
  },
  'code-review-comment': {
    term: 'Code review comment',
    plain: 'A short note on someone else’s code that says what you saw, where it happens and what would fix it.',
    technical:
      'One actionable finding in a review: the symptom, the evidence that locates it (a component, a panel value, a request), the cause, and the smallest fix, with one finding per comment so the owner can act on it.',
  },
  severity: {
    term: 'Severity',
    plain: 'How much a finding matters, so the owner knows what to fix first.',
    technical:
      'The priority of a review finding on a small scale such as low, medium and high; it reflects user impact, not the size of the code change, so a wrong number users act on is high while a duplicated id that breaks label focus is medium.',
  },
  'testing-library': {
    term: 'Testing Library',
    plain: 'Helpers that find parts of the screen the way a user does, by role and label, and fire real events at them.',
    technical:
      'React Testing Library renders a component into a DOM and exposes queries by accessibility role, name and text; its events go through the DOM, so a test exercises React updates instead of calling component internals.',
  },
  'query-by-role': {
    term: 'Query by role',
    plain: 'Asking for a part of the screen by what it is, such as a button or a list, and by its name.',
    technical:
      'getByRole(name) finds elements by their accessibility role and accessible name, the pair assistive technology and a keyboard user rely on; it fails when the element is not exposed with that role or name.',
  },
  assertion: {
    term: 'Assertion',
    plain: 'The line in a test that says what must be true, such as "the cart says 1 item".',
    technical:
      'An expect(...).to... call that checks an observed value against the expected result; a test that calls code without asserting its visible result cannot fail when that result is wrong.',
  },
  'mutation-test': {
    term: 'Mutation test',
    plain: 'Deliberately breaking the code to see whether a test notices.',
    technical:
      'Introducing a small change that should break a behaviour and running the suite: a test that still passes does not execute or assert that behaviour.',
    scene: 'what-a-test-proves',
  },
  diff: {
    term: 'Diff',
    plain: 'A line-by-line list of what changed between two versions of the code.',
    technical:
      'A unified diff with file headers and @@ hunks: a line starting with - was removed, a line starting with + was added and a leading space is unchanged context, so one hunk shows the change with the lines around it.',
    scene: 'read-a-diff',
  },
  'pull-request': {
    term: 'Pull request',
    plain: 'A request to merge one branch into another, with the diff and a place to discuss it first.',
    technical:
      'A pull request (merge request) proposes a branch for review: it shows its commits and the diff against the base branch, collects review comments and checks, and merges only when the change is accepted.',
  },
  'review-comment': {
    term: 'Review comment',
    plain: 'A short note on a line of a change that says what you expect and what you would check.',
    technical:
      'A review comment is attached to a file and line of a diff: it states one finding or question, the evidence in the hunk (an effect, a key, a dependency) and the smallest change that would settle it, so the author can answer it in place.',
  },
  'review-summary': {
    term: 'Review summary',
    plain: 'The short verdict at the top of a review: what the code does, what must change and what can wait.',
    technical:
      'A review summary states what was reviewed, the blocking findings, the non-blocking ones and what was checked but found sound, each with its evidence; it is not a list of everything looked at, and never “looks fine”.',
  },
  finding: {
    term: 'Finding',
    plain: 'One problem a reviewer records, with where it is and what would fix it.',
    technical:
      'A finding is one review comment: the symptom, the file and line as evidence, the cause, the Field Guide category and the smallest fix; one finding per comment keeps the review actionable.',
  },
  category: {
    term: 'Field Guide category',
    plain: 'The kind of bug a finding belongs to, such as effects and cleanup or accessibility.',
    technical:
      'A category is one id of ENTRY_CATEGORIES (rendering, state, effects, async, lists, dom-refs, forms, a11y, context, performance, errors, typescript, security, testing, react-19); it turns the Field Guide checklist into the question asked of each file.',
  },
  framework: {
    term: 'Framework',
    plain: 'A package that supplies the routing, server rendering and build setup around React.',
    technical:
      'A framework builds on React and owns the entry point, the routing, the server rendering and the build: its config file at the root, a pages or app folder whose files become routes, and a server entry are the files that spot it in a code base.',
  },
  router: {
    term: 'Router',
    plain: 'The part that decides which page shows for a URL and swaps it without a full page reload.',
    technical:
      'A router maps a URL to a route and renders that route, intercepting internal links and the history API: a framework supplies its own file-based router, or the app imports a router library and declares a routes array.',
  },
  'server-rendering': {
    term: 'Server rendering',
    plain: 'Building the page as HTML on a server before the browser gets it.',
    technical:
      'Server rendering runs React components in a server environment with react-dom/server and sends the resulting HTML in the response, so the page paints before the JavaScript arrives; the client then hydrates that HTML.',
  },
  hydration: {
    term: 'Hydration',
    plain: 'React taking over the HTML a server already rendered, so the page becomes interactive without being rebuilt.',
    technical:
      'Hydration is hydrateRoot attaching React to server-rendered HTML: React renders the same tree in the browser, reuses the existing DOM nodes and attaches event handlers instead of creating them, so the first client render must match the server output.',
  },
  'server-components': {
    term: 'Server Components',
    plain: 'Components that run on the server and send their output, not their code, to the browser.',
    technical:
      'React Server Components render only on the server or at build time and send a serialised result to the client; they can be async and read server data, cannot use client hooks, and a \u2018use client\u2019 directive at a module boundary marks where browser code starts. Stable in React 19, with a framework or bundler needed to run them.',
  },
};

export function glossaryEntry(id: string): GlossaryEntry | undefined {
  return GLOSSARY[id];
}

export type GlossaryRow = { id: string; entry: GlossaryEntry };

// Sorted by display term (the glossary page order).
export function glossaryEntries(glossary: Record<string, GlossaryEntry> = GLOSSARY): GlossaryRow[] {
  return Object.entries(glossary)
    .map(([id, entry]) => ({ id, entry }))
    .sort((a, b) => a.entry.term.localeCompare(b.entry.term));
}
