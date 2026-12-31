# Lesson check, 2026-12

The batches so far cover beginner lessons b01-b20, intermediate lessons i01-i12 and advanced lessons a01-a12.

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

Field Guide entries function-shows-old-value, ts-happy-app-crashes, old-results-appear and hooks-count-changed repeated errors found in b03, b04, b07 and b08; fixed too. For b13, the entries number-input-gives-string and uncontrolled-to-controlled were fixed as well.

For b16-b20, too, DevTools panel steps were not clicked through.

b12 follow-up: the text said React does not render after the same array is set again; the Timeline can show one render whose result React drops.

i07-i12: React DevTools, the Memory and Performance panels and Sources breakpoints were not used; claims about them (including which boxes Highlight updates draws) were checked by reading only. React 18 behaviour was not run; the i10 logging note follows the React 19 blog post. Not every quiz snippet was run; the i08 hook-count behaviour was reproduced in the browser with an equivalent component. Open: at a 390px window the long react.dev source links make the i07, i09 and i11 pages scroll sideways (i07 by 95px).

React DevTools was not installed in the test browser, so steps that use it were not exercised.

b11-b15: DevTools panel steps (Elements, Accessibility pane, React DevTools, Lighthouse) were not clicked through; accessibility roles were read from Chrome's accessibility tree and the Lighthouse and lint claims checked against their documentation.

a01-a06: React DevTools, the Performance panel and the browser Network panel were not clicked through; claims about them were checked by reading and, for requests, by the page's resource timing list. The React Compiler is not installed: compiler claims were checked with the compiler lint rules of eslint-plugin-react-hooks 7.1.1 (temporary config, not committed) and react.dev, not by compiling. React 18 was not run. The sandbox was not used and not every quiz or review snippet was run; the a05 deferred-input snippet was reproduced in the browser with an equivalent component. Typing was simulated with DevTools protocol key events. Open: lessons after a06 were not searched thoroughly for Network steps about simulated requests (a12 was fixed).

a07-a12: checked in headless Chrome; the accessibility tree was read through the DevTools protocol. React DevTools, the Elements, Accessibility, Performance and Network panels, and a screen reader were not used, so claims about them were checked by reading. React 18 was not run. Not every quiz or review snippet was run (the a08 getSnapshot snippet, a string ref and ref callbacks in StrictMode were run in the sandbox). Both a12 sandbox exercises were run with their starting code and a solution, StrictMode on and off. Open: at a 390px window the long react.dev source links make the a07 (29px) and a08 (73px) pages scroll sideways.
