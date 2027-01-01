// Field Guide entry: a window listener added on every mount and never removed
// (docs/architecture/lesson-spec.md section 11). Lesson b18 shows it live with
// a listener; lesson i09 shows the same missing cleanup with a subscription.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'handler-fires-many-times',
  symptom:
    'An event handler fires two times, then three, then more after the component is shown again',
  plainSymptom: 'Event handler fires many times',
  category: 'effects',
  causes: [
    {
      cause: 'The listener is added on every mount and never removed',
      howToConfirm: [
        {
          tool: 'Timeline (lesson b18)',
          steps: [
            'Select "Bad: resize listeners pile up", click Unmount and then Mount twice, and resize the window once.',
            'Open the Timeline: each mount added another listener, and one resize logs a setState Clock line for each listener.',
            'Click Unmount and read the Alive resources list: the listener says "LEAK: owner unmounted". The list starts again at each Mount, so it shows only the latest one.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Add a console.log inside the handler.',
            'Mount, unmount and mount again, then trigger the event once.',
            'The log prints once per mount that never removed its listener.',
          ],
        },
      ],
      fix: 'Return a cleanup that calls removeEventListener with the same type, function and capture flag that addEventListener received. React runs that cleanup before the next effect and on unmount.',
    },
  ],
  concepts: ['ownership'],
  lessons: ['b18', 'i09', 'i12'],
  learnMore: `I am learning React (beginner level). Explain why an addEventListener call in an effect needs a matching removeEventListener. I understand effects and cleanup.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
