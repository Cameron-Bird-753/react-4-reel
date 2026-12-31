# Lesson check, 2026-12

The batches so far cover beginner lessons b01-b20 and intermediate lessons i01-i06.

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

Field Guide entries function-shows-old-value, ts-happy-app-crashes, old-results-appear and hooks-count-changed repeated errors found in b03, b04, b07 and b08; fixed too. For b13, the entries number-input-gives-string and uncontrolled-to-controlled were fixed as well.

For b16-b20, too, DevTools panel steps were not clicked through.

b12 follow-up: the text said React does not render after the same array is set again; the Timeline can show one render whose result React drops.

React DevTools was not installed in the test browser, so steps that use it were not exercised.

b11-b15: DevTools panel steps (Elements, Accessibility pane, React DevTools, Lighthouse) were not clicked through; accessibility roles were read from Chrome's accessibility tree and the Lighthouse and lint claims checked against their documentation.
