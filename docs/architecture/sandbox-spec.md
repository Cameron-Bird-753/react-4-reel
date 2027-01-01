# Sandbox spec: a local code editor sandbox (TypeScript compiler + locked iframe)

Status: accepted (owner, at approval of battle r4r-m21-sandbox). Campaign `sandbox`, battle `r4r-m21-sandbox`. Decision: `docs/decisions/editor-sandbox.md`.

## 0. Goal and rules for every order

The curriculum's a12 line ends with "plus the editor sandbox". Learners write or change a small React component and run it, to try a fix they found in a review. Sandpack is not used: it loads the preview from CodeSandbox servers, fetches React from CDNs and posts telemetry (ADR). This sandbox runs fully on the learner's computer:

- the app page compiles the learner's TSX to JavaScript with the already installed `typescript` package (`ts.transpileModule`, no type check);
- the code runs only inside an `<iframe sandbox="allow-scripts allow-forms" srcdoc=...>` with an opaque origin and a deny-all Content-Security-Policy, using the installed React 19.3.1 development builds, read as text at build time;
- the app and the frame talk only through `postMessage`.

Rules (every order):
- **No new packages, no installs, no network.** `frontend/node_modules` is a read-only shared folder; `package.json` and `package-lock.json` stay unchanged. `typescript` stays a devDependency (Vite bundles it; the section does not matter for a static app).
- The learner's code never runs in the app page: no `eval`, `new Function` or inline `<script>` with learner code outside the frame (tests may use `new Function` to run a built script, section 3).
- Text from the frame (console lines, error messages) is shown as text, never as HTML.
- Plain CSS in `engine/engine.css`; every colour is a token from `index.css` (`src/theme.test.ts`). State shown by colour is also shown in words.
- Keyboard and screen reader: real buttons, labels, visible focus, `aria-pressed` for toggles.
- Tests exist for each behaviour (vitest + Testing Library, quiet output). jsdom does not run `srcdoc` frames: test the pure modules directly and simulate the frame's messages in component tests (section 5).
- New code lives in `frontend/src/sandbox/`. Each order adds its part to `engine-spec.md` section 13 "Editor sandbox (`sandbox/`)" (order r4r-1110 creates the section).

## 1. Compiler: `sandbox/compile.ts` (order r4r-1110)

- `compile(source: string): Promise<CompileResult>` with
  `type CompileError = { line: number; column: number; message: string }` (1-based; `0, 0` for an error that has no position) and
  `type CompileResult = { ok: true; code: string } | { ok: false; errors: CompileError[] }`.
- TypeScript is loaded with `import('typescript')` on the first call and the promise is kept (one load per page). It is a CommonJS package: use the module's `default` export when present, else the namespace. Nothing imports `typescript` as a value statically outside tests (`import type` is fine).
- Transpile with exactly: `compilerOptions: { target: ES2022, module: CommonJS, jsx: ReactJSXDev }`, `fileName: 'App.tsx'`, `reportDiagnostics: true`. Do not set `esModuleInterop` (TypeScript 6 reports `false` as deprecated, code 5107). The output is CommonJS that calls `require("react")`, `require("react/jsx-dev-runtime")` and sets `exports.default`.
- Errors, in this order; any error means `ok: false` and no code:
  1. Source longer than 20,000 characters: `The sandbox takes at most 20,000 characters.` (0, 0).
  2. Syntax: every diagnostic of `transpileModule`; line and column from `file.getLineAndCharacterOfPosition(start)` (+1 each); message from `ts.flattenDiagnosticMessageText(messageText, ' ')`. A diagnostic without a file gets (0, 0).
  3. Imports: `ts.preProcessFile(source, true, true).importedFiles`; any name other than `react`, `react-dom`, `react-dom/client` gives `Only react, react-dom and react-dom/client can be imported here (no packages, no network): "<name>".` at the import's position.
  4. Default export: parse with `ts.createSourceFile('App.tsx', source, ES2022, true, TSX)`; if no statement is an `ExportAssignment` (not `export =`) and none has both `export` and `default` modifiers: `Export the component to show with export default, for example: export default function App() { ... }` (1, 1).
- Tests (`compile.test.ts`): a TSX component with a type alias, a generic `useState<number>` and `satisfies` compiles with `ok: true` and its code contains `require("react/jsx-dev-runtime")` and `exports.default`; an unclosed tag gives a syntax error with its line and column; `import x from 'lodash'` gives the import error at line 1; a file without a default export gives the export error; 20,001 characters give the size error; a valid file gives no error without a position (guards the option list).

## 2. React for the frame: Vite plugin and `sandbox/reactSources.ts` (order r4r-1110)

- An inline plugin in `vite.config.ts` next to `labJsxRuntime()`, named `react-4-reel:sandbox-react`, serves the virtual module `virtual:r4r-sandbox-react` (resolved id `'\0virtual:r4r-sandbox-react'`; it resolves no other id). Comment: why (the frame needs React as text; no CDN) and that the `cjs/` files are not in the packages' `exports`, so they are read from disk beside each resolved `package.json`.
- Files (module id -> file), resolved with `createRequire(import.meta.url).resolve('<pkg>/package.json')` and `path.dirname`; `scheduler` is resolved from react-dom's `package.json` (`createRequire(<react-dom package.json>)`):

| Module id | File |
|---|---|
| `react` | `react/cjs/react.development.js` |
| `react/jsx-runtime` | `react/cjs/react-jsx-runtime.development.js` |
| `react/jsx-dev-runtime` | `react/cjs/react-jsx-dev-runtime.development.js` |
| `react-dom` | `react-dom/cjs/react-dom.development.js` |
| `react-dom/client` | `react-dom/cjs/react-dom-client.development.js` |
| `scheduler` | `scheduler/cjs/scheduler.development.js` |

- `load` returns `export const reactSources = { "<id>": <JSON.stringify(text)>, ... }; export const reactVersion = "<version of react/package.json>";`. Read the files in `load` (not at config time).
- `src/sandbox/virtual-react.d.ts` declares the module: `export type SandboxModuleId = 'react' | 'react/jsx-runtime' | 'react/jsx-dev-runtime' | 'react-dom' | 'react-dom/client' | 'scheduler'`, `reactSources: Record<SandboxModuleId, string>`, `reactVersion: string`.
- `sandbox/reactSources.ts`: `loadReactSources(): Promise<{ sources: Record<SandboxModuleId, string>; version: string }>` with a dynamic `import('virtual:r4r-sandbox-react')`, kept after the first load (the 1.3 MB of text is a separate chunk, loaded only by the sandbox page).
- Tests (`reactSources.test.ts`): `version` equals `version` exported by `react` (the app's React); all six sources are non-empty; `react` contains `exports.version = "<version>"`. The existing `lab/jsx-runtime.test.tsx` checks of `vite.config.ts` still pass.

## 3. Run script: `sandbox/runScript.ts` (order r4r-1110)

- `buildRunScript(input: { sources: Record<SandboxModuleId, string>; code: string; strict: boolean }): string` (pure). The result is one classic script, run inside the frame (section 4), shaped like this:
  - an IIFE; first line `var process = { env: { NODE_ENV: "development" } };` (the React files test `process.env.NODE_ENV`);
  - a module table: each source and the learner code (`./App`) as `function (module, exports, require) {` + newline + text + newline + `}`; the text is inserted as code, never inside a string;
  - `require(id)`: returns the cached `module.exports`, evaluating the factory on first use; an unknown id throws `Only react, react-dom and react-dom/client can be imported here: <id>`;
  - all of the above, then the start, inside `try { ... } catch (error) { report('error', { message }) }`, where `report` is `window.r4rSandbox.report` (the frame's boot defines it; section 4);
  - start: `App = require('./App').default`; not a function: report `error` `export default must be a component (a function).`; else `createRoot(document.getElementById('root'), { onUncaughtError, onRecoverableError })` (both report `error` with the error message, plus the component stack for `onUncaughtError`), then `require('react-dom').flushSync(() => root.render(strict ? createElement(StrictMode, null, createElement(App)) : createElement(App)))`, then `report('ran', {})` only if no `error` was reported during the start (a `failed` flag set by every `error` report of the run script).
  - Why `flushSync`: a plain `root.render` only schedules the render, so `ran` would be sent before the component runs and an endless loop in a component or effect would never trigger the 5-second timeout (section 5). With `flushSync` the first render and its effects finish before `ran`.
- Tests (`runScript.test.ts`): with sources from `loadReactSources()` and code from `compile()`, add `<div id="root">` to `document.body`, set `window.r4rSandbox = { report: spy }`, run the script with `new Function(script)()` (tests only), then with `waitFor`: a counter renders `Clicked 0` and shows `Clicked 1` after a click; an effect that calls `console.log` logs twice with `strict: true` and once with `strict: false`; code that requires `lodash` (written as CommonJS by hand) reports the import error; code whose default export is a string reports the export error; a component that throws while rendering reports `error` and no `ran`; `ran` is reported once after a successful start. The script stores its root as `window.r4rSandbox.root`; each test unmounts that root and removes its `div`. TypeScript loads once per test file (about a second): use `waitFor` / `findBy` with a 5,000 ms timeout for the first compile.
- The script's React is a second copy, outside Testing Library's `act`: set `globalThis.IS_REACT_ACT_ENVIRONMENT = false` in `beforeEach` of every test file that runs a built script (this one and `starters.test.ts`) and restore the old value in `afterEach`, else that copy prints "not wrapped in act(...)" warnings. Click with `fireEvent.click` or `element.click()`.

## 4. Frame document and protocol: `sandbox/frame.ts`, `sandbox/protocol.ts` (order r4r-1111)

- `FRAME_CSP` (exported constant, exact): `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'`.
- `frameDocument(): string` returns the `srcdoc` HTML: `<!doctype html>`, `<meta charset="utf-8">`, `<meta http-equiv="Content-Security-Policy" content="<FRAME_CSP>">` as the first element of `head`, a `<style>` with the frame's look (dark: the values of `--bg`, `--fg`, `--surface`, `--border`, `--accent` from `index.css`, declared as the same custom properties in the frame's `:root`; system font; 1rem body), `<div id="root"></div>`, and the boot `<script>`. The document contains no `http:` or `https:` URL and no `src=` attribute.
- Boot script (static text, no learner code):
  - `window.r4rSandbox = { report(type, payload) }`: posts `{ source: 'r4r-sandbox', runId, type, ...payload }` to `parent` with target `'*'` (the frame cannot know the parent origin; nothing secret is sent).
  - Console bridge: `log`, `info`, `warn`, `error`, `debug` keep working and also report `console` with `level` (`log` for log/info/debug) and `text`: arguments joined by spaces; strings as they are, other values through `JSON.stringify` in `try` (fallback `String(value)`), functions as `[function <name>]`; cut to 2,000 characters.
  - `error` and `unhandledrejection` listeners report `error` with the message.
  - A capture-phase `click` listener cancels clicks on `a[href]` and reports `console` `warn` `Links are turned off in the sandbox.`.
  - On load it reports `ready` (runId `null`).
  - A `message` listener accepts only `event.source === window.parent`, `data.source === 'r4r-sandbox'`, `data.type === 'run'`, and only the first such message: it stores `data.runId`, creates a `<script>` element, sets its `textContent` to `data.script` and appends it to `body` (allowed by `'unsafe-inline'`; no eval).
- `protocol.ts`: `type FrameMessage = { source: 'r4r-sandbox'; runId: string | null; type: 'ready' | 'ran' | 'error' | 'console'; level?: 'log' | 'warn' | 'error'; text?: string; message?: string; componentStack?: string }`; `isFrameMessage(data: unknown): data is FrameMessage` (checks every field type; extra fields ignored); `acceptFrameMessage(event: { source: unknown; data: unknown }, frameWindow: unknown, runId: string): FrameMessage | null`: null unless `event.source === frameWindow`, `isFrameMessage(data)` and (`type === 'ready'` or `data.runId === runId`). `runMessage(runId, script)` builds the parent's message.
- Tests: `frame.test.ts` (CSP constant exact; CSP meta is the first element of `head` when the string is parsed with `DOMParser`; no `http`, no `src=`; the boot text contains `event.source === window.parent` and `textContent`; the `:root` values equal the ones in `index.css`, read with `readFileSync` as `theme.test.ts` does); `protocol.test.ts` (accepts the right source and runId; rejects another source, another runId, a wrong `source` tag, a non-object, a wrong field type).

## 5. `SandboxFrame` and `SandboxConsole` (order r4r-1111)

- `sandbox/SandboxFrame.tsx`: props `{ runId: string; script: string; onEvent(event: SandboxEvent): void }`, with `type SandboxEvent = { type: 'ran' } | { type: 'error'; message: string; componentStack?: string } | { type: 'console'; level: 'log' | 'warn' | 'error'; text: string } | { type: 'timeout' } | { type: 'left' }`. The parent renders it with `key={runId}`, so every run gets a fresh frame (clean globals).
  - Renders `<iframe title="Sandbox preview" sandbox="allow-scripts allow-forms" srcDoc={frameDocument()} className="sandbox-frame">` (`srcDoc` is React's prop name; the DOM attribute is `srcdoc`): no `src`, no `allow`, never `allow-same-origin`, `allow-popups`, `allow-modals` or `allow-top-navigation` (comment says why).
  - One `message` listener on `window` (added in a layout effect, so it is there before the frame can answer; removed on unmount; StrictMode-safe) passes events through `acceptFrameMessage` with the iframe's `contentWindow`.
  - On `ready`: posts `runMessage(runId, script)` to `contentWindow` with target `'*'`, exactly once per frame, and starts a 5-second timer. `ran` or `error` stops the timer; the timer firing sends `timeout`. Console and error messages are passed on as events.
  - Counts the iframe's `load` events: the first is the sandbox page; a second load means the frame left it: send `left`, stop the timer, never post again. Tests dispatch `load` themselves; if jsdom fires its own `load` when the iframe is inserted, the tests account for it (check once, then write them against what jsdom does), the rule stays "second load = left".
- `sandbox/SandboxConsole.tsx`: props `{ lines: ConsoleLine[]; onClear(): void }` with `ConsoleLine = { level: 'log' | 'warn' | 'error'; text: string }`. A `role="log"` list: each line starts with its level as a word (`log`, `warn`, `error`) and keeps its text as text; at most the last 200 lines, with `N older lines hidden`; empty: `No console output yet.`; **Clear console** button. Error lines use the `--bad` token and the word, warn lines `--warn`.
- CSS (`engine.css`): `.sandbox-frame` (full width of its column, about 20rem high, `--border` border, `--bg` background) and the console list (bounded height, own scroll, monospace).
- Tests (`SandboxFrame.test.tsx`, `SandboxConsole.test.tsx`): the iframe has exactly `sandbox="allow-scripts allow-forms"`, a `srcdoc` with the CSP and no `src`; a `ready` message from the iframe's `contentWindow` (dispatch `new MessageEvent('message', { data, source: iframe.contentWindow })`; if jsdom refuses that `source`, spy on `window.addEventListener` and call the handler with `{ data, source }`) makes it post the run message once (spy on `contentWindow.postMessage`), a second `ready` does not post again; a message from another source or runId is ignored; with fake timers, no `ran` within 5 s sends `timeout`; a second `load` event sends `left` and no further post; console messages reach `onEvent`. Console: level words, 200-line cap with the hidden count, the empty text, Clear calls `onClear`, a text like `<b>x</b>` shows as text.

## 6. Sandbox page: `#/sandbox` (order r4r-1112)

- Route `{ name: 'sandbox'; starter?: string }` from `#/sandbox` and `#/sandbox?starter=<id>`. Top bar: link **Sandbox** (`#/sandbox`) right after "How React updates"; the home page's Reference list gets **Sandbox** as its last item; breadcrumb `Sandbox`.
- `sandbox/starters.ts`: `type Starter = { id: string; title: string; intro: string; code: string; lessonId?: string }` and `STARTERS: Starter[]`, first:
  - `counter` "Counter: state and events": a button that counts clicks with `useState`.
  - `timer-cleanup` "Timer with cleanup": a clock with `setInterval` in an effect and its cleanup, a Stop/Start button, `console.log('tick', n)` each second.
  - `list-keys` "List keys (bad on purpose)": a list with an input per row, rendered with index keys and an "Add to top" button; the intro says to type in a row, add to the top, watch the text move, then fix the key.
  Every starter is self-contained (imports only `react`), uses no storage, `fetch`, `alert` or timers that never stop, and starts with a one-line comment that says what to try.
- `sandbox/drafts.ts`: localStorage key `r4r.sandbox.v1`, JSON `{ "drafts": { "<starterId>": "<code>" } }`; same pattern and fallbacks as `app/uiPrefs.ts` (missing, invalid or unreadable storage gives no drafts; a failed write keeps the value in memory; unknown fields kept). `getDraft(id)`, `setDraft(id, code)` (stores only when it differs from the starter's code, else deletes), `clearDraft(id)`, `resetDrafts()` for tests.
- `sandbox/SandboxPage.tsx`, rendered by `App` for the route:
  - `h1` "Sandbox"; intro: "Write a small React component and run it. Your code runs in a locked frame on this computer: no network, no storage, no pop-ups (use console.log). Of the live panels of the lessons, only the render map works here." (`render-map-spec.md` section 5)
  - **Starter** `<select>` (label "Starter"), one option per starter title; changing it sets `#/sandbox?starter=<id>` (replaceState + hashchange, as `showCycleStep` does) and loads the draft or the starter code. An unknown or missing `starter` shows the first starter. Under it the starter's `intro`, and for a starter with `lessonId` a link "From lesson <id>" to `#/lesson/<id>`.
  - Editor: `<textarea>` labelled "Code (TypeScript and JSX)", `spellCheck={false}`, `wrap="off"`, monospace, with an `aria-hidden` line-number gutter that follows the textarea's scroll; Tab keeps its normal focus behaviour (the help line says "Tab moves focus; indent with spaces"). Each change saves the draft.
  - Buttons: **Run** (also Ctrl+Enter or Cmd+Enter in the textarea), **Reset to starter** (restores the starter code and clears its draft), and the StrictMode toggle `StrictMode on` / `StrictMode off` with `aria-pressed`, reading and writing `strictMode` in the `uiPrefs` store (the same setting as the demos); changing it after a run runs again.
  - Run: status `Compiling...`; `compile()`; errors: status `Compile errors: N` and a list "Compile errors" with one button per error `Line L, column C: <message>` (`Compiler: <message>` for 0, 0) that focuses the textarea and selects that line; success: `buildRunScript` with `loadReactSources()`, a new run id (`crypto.randomUUID()` when present, else a counter), the console cleared, status `Running...`, then `SandboxFrame`. Events: `ran` -> `Ran without errors`; `error` -> `Error: <message>` (also added to the console as an error line); `timeout` -> `The sandbox did not answer in 5 seconds (an endless loop?). Press Reset frame.`; `left` -> `The code tried to open another page; the frame was stopped. Press Reset frame.`, and the frame is removed. **Reset frame** (shown with those two statuses) removes the frame and sets the status `Stopped`.
  - Status line `role="status"`. Layout: editor 60 % left; preview frame and console 40 % right, stacked below 60rem (same breakpoints as `.variant-view`).
- Tests: `router.test.ts` (both URL forms, unknown starter kept as given), `App.test.tsx` (header link order Home, Drills, How React updates, Sandbox; home Reference link; breadcrumb), `drafts.test.ts`, `starters.test.ts` (ids unique; every starter compiles with `ok: true` and imports only `react`; every starter renders through `buildRunScript` + `new Function` as in section 3), `SandboxPage.test.tsx` (starter select and URL; draft kept after a remount; Reset to starter; a compile error lists `Line .., column ..` and focusing works; Run renders a `SandboxFrame` with a new key each run; `ran`, `error`, `timeout` and `left` statuses, simulated by calling the frame's `onEvent` through a mocked `SandboxFrame` module or by messages as in section 5; StrictMode toggle writes the store). Reset `uiPrefs`, drafts and `localStorage` in `afterEach`.

## 7. Lesson a12 and the a12 starters (order r4r-1113)

- Two starters with `lessonId: 'a12'`, added after the general ones:
  - `a12-analytics` "a12: analytics sent twice": a `Dashboard` with an `Analytics` child whose mount effect calls `sendEvent({ name: 'dashboard-opened' })`; `sendEvent` logs `send dashboard-opened` with `console.log`. Intro: "Turn StrictMode on and press Run: the console shows two sends for one page view. Fix it so one page view sends once, also in development (hint: a stable event id kept outside the component, and a cleanup)."
  - `a12-duplicate-id` "a12: two fields, one id": two copies of a `Field` component that hard-code `id="name"` on the input and `htmlFor="name"` on the label. Intro: "Click the second Name label: the focus jumps to the first field. Fix it with useId so each label focuses its own field."
  - Tests (in `starters.test.ts`): both compile and render; `a12-analytics` logs `send dashboard-opened` twice with `strict: true` and once with `strict: false`; in `a12-duplicate-id` both inputs have the id `name`.
- `lessons/advanced/a12-dashboard-capstone/index.tsx`:
  - The Plain paragraph that says the editor sandbox is not installed ("editor: planned") is replaced by: "Try two of the fixes yourself in the Sandbox: the analytics that sends twice and the two fields that share one id. The Sandbox runs your code in a locked frame on this computer." where the link texts are exactly "the analytics that sends twice" (to `#/sandbox?starter=a12-analytics`) and "the two fields that share one id" (to `#/sandbox?starter=a12-duplicate-id`).
  - The last sentence of `versions.same` ("The editor sandbox named in the curriculum is not installed in this app.") becomes "The Sandbox page runs the same React 19 that the app uses."
  - No other lesson text changes. `lesson.e2e.test.tsx` checks the two links (href) and that "editor: planned" is gone.
- Docs: `engine-spec.md` section 13 complete (sections 1-7 of this spec in short); `overview.md` Phases line: "advanced (incl. code editor sandbox, built in campaign `sandbox`)"; `curriculum.md` a12 entry: "plus the editor sandbox." becomes "plus the editor sandbox (Sandbox page, `#/sandbox`)." (the rest of the line unchanged).
