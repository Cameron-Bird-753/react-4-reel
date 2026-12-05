// Field Guide entry: an error boundary does not catch the error after all
// (lesson i10, docs/architecture/lesson-spec.md section 11). Errors thrown in
// event handlers and in async callbacks run after the render, so the boundary
// never sees them; the handler needs its own try/catch. The lesson's Bad
// boundary-misses-handler demo shows the event-handler case.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'boundary-does-not-catch',
  symptom:
    'A widget is wrapped in an error boundary, but clicking its button (or a failing request) still logs an uncaught error and the fallback never appears',
  plainSymptom: "Error boundary doesn't catch it",
  category: 'errors',
  causes: [
    {
      cause:
        'The error is thrown in an event handler such as onClick. Handlers run after React has rendered and committed the screen, so the error is outside the render that the boundary guards and escapes to the browser. Lesson i10\'s Bad boundary-misses-handler demo shows this.',
      howToConfirm: [
        {
          tool: "Console and lesson i10's demo",
          steps: [
            'Reproduce the error and read the Console: the message is not followed by the boundary fallback, and the stack starts in your handler rather than in the component render.',
            'In lesson i10 select "Bad: the boundary misses a click-handler error" and click "Send the message": the fallback stays empty and the demo line says "Reached window, not the boundary: The message could not be sent."',
            'Compare the Good composer in the same lesson: its handler catches the same kind of throw with try/catch and shows the message inside the widget.',
          ],
        },
        {
          tool: 'Sources breakpoint',
          steps: [
            'Set a breakpoint on the line that throws inside the handler and click the button.',
            'Step back through the call stack: it goes from the button event to your handler, not through a render of the boundary, which is why the boundary was never asked to catch it.',
          ],
        },
      ],
      fix: 'Wrap the handler body in try/catch, show the message in state next to the button, and let the boundary keep guarding render errors. A boundary cannot replace the handler\'s own error handling.',
    },
    {
      cause:
        'The error comes from async work: a rejected promise, an await, or a timer callback. The boundary stopped guarding when its render finished, so the rejection is unhandled unless the async code catches it.',
      howToConfirm: [
        {
          tool: 'Console',
          steps: [
            'Read the Console: an unhandled promise rejection or a timer error appears without a boundary fallback, usually seconds after the click that started the work.',
            'Check whether the failing work sits inside an async function or a then callback; the boundary only sees synchronous render errors.',
          ],
        },
        {
          tool: 'Network panel and Sources',
          steps: [
            'In the Network panel find the failing request, then read the response or error it produced.',
            'Put a breakpoint in the catch path of the async function (or add one) to confirm the rejection reaches your code rather than the boundary.',
          ],
        },
      ],
      fix: 'Catch the rejection where the async work happens: await inside try/catch, or .catch on the promise, then put the message in state so the widget can show it. Reserve the boundary for render errors.',
    },
  ],
  concepts: [],
  lessons: ['i10'],
  learnMore: `I am learning React (intermediate level). Explain which errors an error boundary catches and which it does not, and how to handle the ones it misses. I understand components, rendering, state, event handlers and promises.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an error thrown in a click handler, and one from async work), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
