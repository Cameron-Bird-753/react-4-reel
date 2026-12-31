// Field Guide entry: memory grows over time because listeners, timers and
// subscriptions are never cleaned up (docs/architecture/lesson-spec.md section
// 11; seed "Memory grows over time"). Lesson b18 shows the leaked timer and
// listener; lesson i09 shows the leaked room subscription.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'memory-grows',
  symptom:
    'The tab uses more and more memory over time, and old components keep doing work after you leave them',
  plainSymptom: 'Memory grows over time',
  category: 'performance',
  causes: [
    {
      cause:
        'A subscription is opened in an effect and never closed, so every room or screen change leaves another socket open',
      howToConfirm: [
        {
          tool: 'State & leaks (lesson i09)',
          steps: [
            'Select "Bad: no cleanup: sockets pile up" and switch the room twice.',
            'Open the State & leaks panel: three "socket room ..." subscriptions are alive under the same component.',
            'Wait a second: one line arrives for each open subscription, rooms you left included, and after Unmount the entries say LEAK: owner unmounted.',
          ],
        },
        {
          tool: 'Browser DevTools Memory panel',
          steps: [
            'Take a heap snapshot, switch rooms a few times in the Bad variant, then take a second snapshot.',
            'Compare the subscription and listener objects: the old ones are still reachable because the effect that opened them never returned a cleanup.',
          ],
        },
      ],
      fix: 'Return the unsubscribe function from the effect and list the room in its dependency array. React then closes the old subscription before opening the new one and on unmount, so at most one socket is open and the old listener objects can be collected.',
    },
    {
      cause:
        'A timer or an event listener is added on every render or mount and never removed',
      howToConfirm: [
        {
          tool: 'State & leaks (lesson b18)',
          steps: [
            'Open the "clock runs faster" or "resize listeners pile up" Bad variant and mount it more than once.',
            'With the listener variant, resize the window: the Timeline logs one setState line for each mount so far.',
            'Click Unmount and read the Alive resources list: what the last mount started still says LEAK: owner unmounted.',
          ],
        },
        {
          tool: 'Timeline',
          steps: [
            'Click Unmount and read the Timeline: an effect that started an interval or listener has no matching cleanup or stop line.',
            'A cleanup line appears only if the effect returned a function that stops what it started.',
          ],
        },
      ],
      fix: 'Return a cleanup that calls clearInterval(handle) or removeEventListener with the same function and options. React runs it before the next effect and on unmount, so each mount has at most one timer or listener.',
    },
  ],
  concepts: ['ownership', 'effects-sync'],
  lessons: ['b18', 'i09'],
  learnMore: `I am learning React (intermediate level). Explain why a timer, event listener or subscription that is not cleaned up makes memory grow. I understand effects, cleanup and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a subscription with no cleanup, and a timer or listener added on every mount), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
