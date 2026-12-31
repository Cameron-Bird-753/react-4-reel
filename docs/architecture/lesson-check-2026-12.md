# Lesson check, 2026-12

This batch covers beginner lessons b01-b10 only.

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

Field Guide entries function-shows-old-value, ts-happy-app-crashes, old-results-appear and hooks-count-changed repeated errors found in b03, b04, b07 and b08; fixed too.

React DevTools was not installed in the test browser, so steps that use it were not exercised.
