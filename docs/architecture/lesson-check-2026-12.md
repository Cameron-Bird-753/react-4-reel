# Lesson check, 2026-12

The batches so far cover beginner lessons b01-b20, intermediate lessons i01-i12, advanced lessons a01-a12 and Reading & Reviewing lessons r01-r12.

| Lesson | Checked in browser | Problems found | Fixed |
| --- | --- | --- | --- |
| b01 | yes | Plain text said Good and Bad differ in one line; Diff vs Good also marks the header comment. | yes |
| b02 | yes | None. | no |
| b03 | yes | A line-number breakpoint pauses when the label maker is created, not inside it. | yes |
| b04 | yes | Network and Console steps described requests and log lines the demo does not produce; "wrong about half the time" was stated for all code. | yes |
| b05 | yes | The subtree breakpoint pauses twice per display, not once. | yes |
| b06 | yes | "One Console line per click" is wrong for Load prices; debugger and Console steps expected an uncaught error that the demo catches. Open: the stack in the demo box shows line numbers of the served code (57), not of the code viewer (49); the step now says so. The page log and the frame order were also described wrongly. | yes (the box itself: no) |
| b07 | yes | The hook error fires on the first "Show counter" click; the counter never appears. | yes |
| b08 | yes | `typeof price` does not read the prop; a mutated card was said to look updated without a render; React 19 dropped propTypes checks for all components, not only function components. | yes |
| b09 | yes | Text said props pass a copy and do not share the value. | yes |
| b10 | yes | The Good variant's state initializer changed a module counter, so it was not pure (StrictMode skipped ticket numbers), in a lesson about pure rendering. | yes |
| b11 | yes | A review question said the bar shows "Saved!"; React overwrites it before it can be seen. | yes |
| b12 | yes | Text said the list never shows the pushed todo; it shows on the next render. | yes |
| b13 | yes | `null` was offered as a way to keep an input controlled; "type 2" gives "121", not "21". | yes |
| b14 | yes | A div was said to take focus by mouse; outline: none was said to affect other elements; Chrome reports role link for the anchor without href; Lighthouse and jsx-a11y were said to report a removed outline (Lighthouse also a div click handler). | yes |
| b15 | yes | The DOM panel shows a row move as removed and added; the filter field keeps focus with random keys. | yes |
| b16 | yes | The State tab keeps the unmounted draft; the DOM panel's flash timers showed up as demo timeouts in the Timeline (panel fix with a test); Field Guide steps expected effect runs the demo does not have. | yes |
| b17 | yes | An effect loop was said to end in a thrown error (React only logs an error); StrictMode re-run lines were described as always present. | yes |
| b18 | yes | A remounted clock was said to tick twice as fast with StrictMode off; DevTools was said to show interval handles. Open: leaked intervals keep logging in the Timeline after switching variants. | yes (the open item: no) |
| b19 | yes | Typing "shoe" sent its first, slow request for "s", so the described race and the prediction answer did not happen (the search now starts at three letters); Network and slider steps were wrong. | yes |
| b20 | yes | The Good app was said to be the same shop but has no discount; discount symptom needed an item first; "rendered by" and Highlight updates claims; a quiz snippet used an undefined setter; Field Guide steps pointed at demos without the bug. Open: the Slow network slider does nothing in this lesson. | yes (the open item: no) |
| i01 | yes | Troubleshooting said a child hook stays at the mount-time value in both Bad variants; the two-selections variant has no selection prop. | yes |
| i02 | yes | The Timeline says effect run #1, not #2; the lint rule was misdescribed; a Field Guide step said DevTools shows the old total after the action. Open: with StrictMode on the "Old total was on screen" counter counts 2 per click. | yes (the open item: no) |
| i03 | yes | Network steps described requests the simulated service does not send; retries were said to show as new request resources; a quiz snippet would have crashed on its null page. Open: the Timeline and State & leaks tabs do not record retry attempts. | yes (the open item: no) |
| i04 | yes | Chrome does not restart Tab at the top of the page after the dialog is removed (also in i12 and a Field Guide entry); the Good demo reads a ref in render, against the lesson rule, without saying so; a Field Guide step logged a ref from the Console. | yes |
| i05 | yes | The Timeline shows a render and a commit after a dispatch that returns the same object, the text said neither; the panel marked later renders "(dev-only re-run)" with StrictMode off (engine fix with a test); a Field Guide step said a failed request leaves both flags true. | yes |
| i06 | yes | A new field on the user was said to need changes in all five forwarding components. | yes |
| i07 | yes | A quiz snippet rendered RoomList inside Board, so it re-rendered whatever the context did, and used an undefined `user`; a Timeline step compared renders that never happen ("type nothing"); the Timeline has no "composer" line. | yes |
| i08 | yes | The first quiz snippet did not throw (a component that called no hook before does not get the hook-count error); the lint rule is off in `*.bad.tsx`, so the lesson folder shows no squiggle; DevTools and stack steps asked for things that are gone after the crash. Open: the lab wrapper adds "change in the order of Hooks" and "final argument" Console errors to the Bad hook-in-condition demo (also in i12 and the Field Guide). | yes (the open item: no) |
| i09 | yes | Each leaked socket writes its own message, not a copy; State & leaks does not list sockets opened during render; one quiz list could never grow and another described a warning React does not print. | yes |
| i10 | yes | React 19 and 18 Console output was misdescribed; "render errors are the only kind" a boundary sees; DevTools steps started from the unmounted widget; a Bad heading read like the Good variant; two code highlights were off. | yes |
| i11 | yes | The bug never showed: the tooltip fitted above the message in both variants. The Good variant also read the parent ref before React attached it, so its first tooltip stayed in the wrong place. The heavy loop took about 10 ms (now about 300 ms here). A quiz answer claimed an endless render chain. A demo test did not wait for a passive effect. | yes |
| i12 | yes | The Bad room list displayed the draft, so it had to re-render; the Profiler flamegraph was described as one row per commit (also in the glossary); Highlight updates and hook-list claims were wrong. Open: the Good chat has no reactions widget or draft-box button (the text now says so). | yes (the open item: no) |
| a01 | yes | The Timeline writes the unmount line after the commit, not before the render; a view switch does not change the input, and a move shows the row as removed and added; the State tab keeps the unmounted note; a quiz choice said a new Panel was mounted. | yes |
| a02 | yes | A review snippet built the style inside the row, so its question did not test what it asked; the compiler was called a React 19 feature; useMemo was said to save the work on every keystroke; Highlight updates and highlight-note wording. | yes |
| a03 | yes | Cards show the value from one keystroke earlier, not "no filter"; the compiler does not cache each row of a .map(), and the ref render counters would make it skip the Good components; lint preset and lint step wording. Open: at 390px the page scrolls sideways by 321px (also before this check). | yes (the open item: no) |
| a04 | yes | flushSync outside a handler was said to do nothing (the callback runs, it only does not flush); the scroll button renders twice against "once per action"; a review question did not say the values change. | yes |
| a05 | yes | With the input in a transition (or fed a deferred value) fast typing loses letters, which the text called late or batched; the delay meter does not climb; the blocking filter commits twice per keystroke and there is no chart component to sort in the Profiler; async transitions need startTransition again after await. Open: at 390px the page scrolls sideways by 17px. | yes (the open item: no) |
| a06 | yes | Network steps described requests the simulated service does not send (also in a12 and the suspends-forever entry); the loading line stays up, it does not keep coming back; React 19 sibling pre-warming was missing from the 18 vs 19 note. | yes |
| a07 | yes | Text, spotting steps and the demo sent the learner to the Network panel for simulated requests; the Timeline has no "request effects"; a code highlight missed useFormStatus. | yes |
| a08 | yes | A review snippet without a delay could not show two different numbers (the updates are batched); the endless getSnapshot snippet ends in "Maximum update depth exceeded"; the Field Guide said one commit per store update. | yes |
| a09 | yes | After a click on plain text in the Good dialog, Escape did nothing and Shift+Tab left the dialog; in the plain-div variant Tab first goes into the overlay; "rendered by" does not name a settings card component; a highlight pointed at the wrong lines. | yes |
| a10 | yes | forwardRef was called deprecated (react.dev: will be deprecated later); the Elements panel shows for, not htmlFor; a review snippet used an undefined value; the hand-written heading stays until the point count changes, not until the next render. | yes |
| a11 | yes | The Bad Timeline has no cleanup line; the Good demo also sends again after a remount; propTypes is ignored on every component; ref callbacks in StrictMode were missing (the Field Guide said they are called twice; without a cleanup there are three calls). | yes |
| a12 | yes | There is no delay meter or felt lag in the filter; the Timeline does not list the Suspense retries and the Console stays quiet; the Good dashboard lacks the revenue widget; Escape stopped working after a text click or a save; several highlights were off; the sandbox hint asked for a cleanup with nothing to clean. Open: the filter bug cannot be observed with eight rows. | yes (the open item: no) |
| r01 | yes | The Shop files used routes with no router (the app would crash) and a test with no test imports; DevTools picker and "rendered by" steps asked the reader to click a badge that is not rendered; the grep output in a review question did not contain the word; long demo code widened the page (also r02, r04, r05 and a03; CSS fix with a test). | yes |
| r02 | yes | After Remove the tangled total never updates, which the text did not say; its coupon did nothing; DevTools and Timeline steps described a CartPanel that does not run; the Good panel never showed its total and kept "Removing ..." for ever. | yes |
| r03 | yes | A type guard alone was said to stop the crash; a review answer said the data did not fit the type; "top frame says undefined". Field Guide: FormEvent (deprecated in the installed React types) and the type of event.target. | yes |
| r04 | yes | None in the text. | no |
| r05 | yes | The checklist passed "Async and data" although the Bad code lets an old answer replace a newer one, and missing error handling and the cleared search were not listed (now a fifth finding); panel steps described code that does not run; the Slow network slider did nothing. | yes |
| r06 | yes | The reader was told to write notes into the read-only troubleshooting card; the seven form fields were called the seven troubleshooting steps (they cover six); Copy before Build copied an empty string. | yes |
| r07 | yes | The Bad tests would have failed, not passed: the component shown had no onAdd prop, test ids or Load cart. Both fixture test files lacked imports and cleanup (3 of 4 Good tests failed with "multiple elements"). The demo is stacked, not left and right. | yes |
| r08 | yes | Both fixture diffs had wrong hunk line counts; the "clean" diff used two names it never imported; the text said the panels show the leaked interval, but nothing runs. | yes |
| r09 | yes | The error texts were React 18 shaped and one frame did not exist; the TypeScript column was wrong; "no code runs until it is fixed" is false with Vite; production frames name the app bundle. Errors drill: a boundary's miss of a click error does not blank the app. | yes |
| r10 | yes | The hydration message shows the two texts as a diff, not in its first line; suppressHydrationWarning keeps the server text; onRecoverableError is not new in React 19; a Field Guide step asked for a browser breakpoint on the server render. | yes |
| r11 | yes | A review snippet had no input to type in; the context fix was unclear; a 2,000-row claim was overstated; "2 render". | yes |
| r12 | yes | Findings described behaviour the code lacks (the counter does not speed up without StrictMode, rows hold no draft, typing does not render the chat provider, a script tag does not run); the minus div was unlisted; the chosen quantity was ignored and a failed search was not handled in either code base; the checks and troubleshooting steps used panels for code that never runs. | yes |

Field Guide entries function-shows-old-value, ts-happy-app-crashes, old-results-appear and hooks-count-changed repeated errors found in b03, b04, b07 and b08; fixed too. For b13, the entries number-input-gives-string and uncontrolled-to-controlled were fixed as well.

For b16-b20, too, DevTools panel steps were not clicked through.

b12 follow-up: the text said React does not render after the same array is set again; the Timeline can show one render whose result React drops.

i07-i12: React DevTools, the Memory and Performance panels and Sources breakpoints were not used; claims about them (including which boxes Highlight updates draws) were checked by reading only. React 18 behaviour was not run; the i10 logging note follows the React 19 blog post. Not every quiz snippet was run; the i08 hook-count behaviour was reproduced in the browser with an equivalent component. Open: at a 390px window the long react.dev source links make the i07, i09 and i11 pages scroll sideways (i07 by 95px).

React DevTools was not installed in the test browser, so steps that use it were not exercised.

b11-b15: DevTools panel steps (Elements, Accessibility pane, React DevTools, Lighthouse) were not clicked through; accessibility roles were read from Chrome's accessibility tree and the Lighthouse and lint claims checked against their documentation.

a01-a06: React DevTools, the Performance panel and the browser Network panel were not clicked through; claims about them were checked by reading and, for requests, by the page's resource timing list. The React Compiler is not installed: compiler claims were checked with the compiler lint rules of eslint-plugin-react-hooks 7.1.1 (temporary config, not committed) and react.dev, not by compiling. React 18 was not run. The sandbox was not used and not every quiz or review snippet was run; the a05 deferred-input snippet was reproduced in the browser with an equivalent component. Typing was simulated with DevTools protocol key events. Open: lessons after a06 were not searched thoroughly for Network steps about simulated requests (a12 was fixed).

a07-a12: checked in headless Chrome; the accessibility tree was read through the DevTools protocol. React DevTools, the Elements, Accessibility, Performance and Network panels, and a screen reader were not used, so claims about them were checked by reading. React 18 was not run. Not every quiz or review snippet was run (the a08 getSnapshot snippet, a string ref and ref callbacks in StrictMode were run in the sandbox). Both a12 sandbox exercises were run with their starting code and a solution, StrictMode on and off. Open: at a 390px window the long react.dev source links make the a07 (29px) and a08 (73px) pages scroll sideways.

r01-r06: checked in headless Chrome, each variant with StrictMode off and on. The code in r01, r02, r03 and r05 is shown as text and never runs: the changed r02 and r05 behaviour was reproduced with equivalent components in jsdom, and the r02 and r05 fixture files were type-checked with strict settings; the r01 Shop project was not installed, built or run. React DevTools and the Elements, Sources and Network panels were not used, so claims about them were checked by reading. React 18 was not run. The sandbox was not used and not every quiz snippet was run. The a03 page no longer scrolls sideways at 390px (the demo code fix); a05 (17px), a07 (29px), a08 (73px) and i07 (95px) still do. Open: the b13, a07 and a12 demos still type form submits as FormEvent, which the installed React types mark as deprecated.

r07-r12: checked in headless Chrome, each variant with StrictMode off and on, at 1440px and 390px for sideways scroll. The r07 test files were run in vitest against the component they test, mutated and not, with stand-ins for the jest-dom matchers (jest-dom is not installed). The r09 render, click, minified and TypeScript errors and the r10 hydration message were reproduced with React 19.3.1 in throwaway files; the network error was not. The r09 frame positions are examples. Both r12 code bases were type-checked with strict settings and partly run in jsdom (quantity, timers, StrictMode). The r08 diffs were checked by counting lines, not applied with git. React DevTools and the Elements, Sources, Network and Accessibility panels were not used; React 18 was not run; not every quiz or review snippet was run. The demo code wrapping from dd2a10f was checked on r01, r02, r05 and a03 at 1440px and 390px: no sideways scroll, code readable. Open at the time: see the list below.

## Field Guide, concepts, glossary and practice

Scope: the 73 Field Guide entries, the eight concept cards, the glossary, the troubleshooting card, the 30 spot-the-bug drills, the variant predictions, the How React updates page and the sandbox starters. There is no separate break-it text: the button reuses the variant labels and entry symptoms.

React 19.3.1 console output, reproduced in headless Chrome: an error caught by a boundary logs the error, "The above error occurred in the <Name> component." and the boundary's name; an uncaught one logs the error and "An error occurred in the <Name> component."; neither prints a component stack in the message text. For a removeChild error the name is the host element (`<div>`), not a component. The key warning says "Check the render method of `Name`."; the uncontrolled-to-controlled warning names no field. Chrome does list the owner components (React's owner stack) under the message.

| Area | What was wrong | Fixed |
| --- | --- | --- |
| Component stack | b07, b11, b15, i10 and five entries told the learner to read a component stack in the Console. | yes |
| Field Guide pages | Entry demos had no Mount/Unmount button although steps use it (now added, with a test); long react.dev links widened an entry page at 390px (CSS, with a test). | yes |
| Concepts and glossary | The accessibility tree was said to drive the focus outline and Tab order; a screen reader was said to read "nothing" for a clickable div; wrong event loop order, pooled event objects, "copies" passed as props, identity by position, `any` and `structuredClone`. | yes |
| Accessibility entries | A placeholder was said to give no accessible name (Chrome uses it as the name); returning focus before the dialog closed was said to fail. | yes |
| Other entries | Steps named variants that the entry page does not have (copy, javascript: URL) or a demo that does not exist (widget); resize and memory steps needed a remount and Alive resources restarts at each Mount; a render line can follow the mutated-array click; random list rows do not appear in the Timeline; duplicate keys can show both rows at first; a controlled input is restored without a render; ref is in props whether or not it is read; pausing on a caught error needs the caught-exceptions box; the async-effect message was misdescribed and one of its examples would not compile. | yes |
| Drills | The placeholder question's correct answer was false; in the context question memoising could not stop the renders; small wording and type errors. | yes |
| How React updates | "Open the DOM tab" after the click shows no change, because the panel logs only while it is open. | yes |
| Predictions and sandbox starters | None found (read only). | no |

What was run: all 40 entries with a demo and 9 without one were opened in headless Chrome (38 of the demos were also driven through a variant; several steps were run on the lesson they name). The other 24 entries, the drills' answers, the predictions and the starters were checked by reading. The Field Guide, concepts, glossary, drills and How React updates pages loaded at 1440px and 390px with no console errors and no sideways scroll. React DevTools, the Elements, Sources, Network, Performance and Accessibility panels and a screen reader were not used; steps that need them were checked by reading (accessible names were read from Chrome's accessibility tree). React 18 was not run.

## Open items batch

Fixed:

- b20: the Slow network slider now adds its wait to every search answer (test).
- i12: the slider did nothing here either, because the chat only uses sockets; the control is removed from the lesson and its spec.
- b18 and every other leak demo: Reset, a StrictMode change, another variant or another page now stops leaked intervals, listeners and sockets. Unmount and Mount still keep them running, because that is the bug the lesson shows (tests).
- Resource tracker, found on the way: a late stop from an older session could mark a new resource with the same number as stopped (test).
- i02: "Old total was on screen" counts one per click with StrictMode on and off (test).
- i08, i12 and the Field Guide: the lab wrapper no longer adds "change in the order of Hooks" and "final argument" errors to the Bad hook-in-condition demo (test).
- a05, a07, a08, i07, i09, i11: long source links wrap, no sideways scroll at 390px (CSS, with a test).
- b13, a07, a12: form submits are typed as SubmitEvent.
- r12: a failed search shows a message in both code bases, so it no longer looks like no matches.

Left as they are, because the lesson text already tells the learner:

- b06: the stack box shows line numbers of the served code, not of the code viewer.
- i03: retry attempts are not listed in the Timeline and State & leaks tabs; the "Requests" line counts them.
- i12: the Good chat has no reactions widget or draft-box button.
- a12: the filter bug is too short to feel with eight rows.
- r08: the rename diff shows one file only.
- r12: main.tsx has no StrictMode.

What was run: the full test suite, and headless Chrome for the 390px and 1440px widths, the i08 Console output, the b18 leak after Unmount and after a variant switch, and the b20 slider at 0 and 2000 ms. The b07 Console output was compared in jsdom before and after the wrapper change and is the same. The two r12 search boxes were type-checked with strict settings, not run. React DevTools was not used and React 18 was not run.

## Findings of the review after the merge (2026-12-31)

Fixed: r12's search kept an old "failed" message for a word that later worked (both code bases); the i09 "subscribe in render" sockets kept running after a change of variant or page (test); an old timeout could stop the record of a new resource with the same number (test); b20's text gave the delays without the slider time.

## Review of the open items batch (2026-12-31)

Each claim of the batch was run again: in headless Chrome with real counts of intervals and listeners (b18: Unmount, Mount, Reset, another variant, another page), answer times with the slider at 0 and 2000 ms (b20), painted frames (i02), the Console of the development build (i08), all 62 lesson pages at 390px and 1440px, and the two r12 search boxes compiled from their text and run in a test.

Fixed: i02's counter said "Old total was on screen", but it counts commits. After a click the browser painted the old total in about half of the tries, so the counter is now "Commits with the old total" and the text says that the user may see it (also two Field Guide entries); the text also showed `useState(0)`, which the demo does not use. r12's finding 3 did not say that a late failure of an older request empties the newer list without a message. b05 scrolled sideways by 6px at 390px (a long line in a how-to-spot-it step). Also r09, found while drawing its scene: the Plain text said that the lines below your own line are the library that called you, and that the lines above show how the code was reached; the Technical text had it right. The Field Guide entry stack-trace-reading had the same mistake. Everything else was right.

Not checked: React DevTools, React 18 and a screen reader, as before.
