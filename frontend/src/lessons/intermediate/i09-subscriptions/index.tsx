// Lesson i09: Subscriptions (docs/architecture/curriculum.md, Intermediate
// track; docs/architecture/lessons-m14-spec.md section i09).
//
// Step 1 of this task registers the lesson so the demo tests and the lesson
// registry can be checked together. The lesson text below is a placeholder;
// step 2 replaces it with the Plain, Technical, whatBreaks, spotIt,
// troubleshooting, versions, review and learnMore content the section asks for.
import type { Lesson } from '../../../engine/types';
import { i09Variants } from './variants';

function Pending() {
  return (
    <p>
      Lesson text follows in step 2 of the i09 task.
    </p>
  );
}

export const i09Lesson: Lesson = {
  id: 'i09',
  track: 'intermediate',
  lab: 'chat',
  title: 'Subscriptions',
  plainGoal:
    'Open a subscription in an effect, close it in the cleanup, and keep one socket per room.',
  variants: i09Variants,
  controls: ['mount', 'strict', 'step'],
  Plain: Pending,
  Technical: Pending,
  whatBreaks: Pending,
  spotIt: [
    {
      tool: 'State & leaks',
      steps: ['Watch the alive subscriptions while switching rooms.'],
    },
  ],
  versions: {
    same: 'Subscriptions and effect cleanup work the same way in React 18 and React 19.',
    source: 'https://react.dev/learn/synchronizing-with-effects#subscribing-to-events',
  },
  review: [
    {
      snippet: `useEffect(() => {
  const unsubscribe = socket.subscribe(setMessages);
  return unsubscribe;
}, [room]);`,
      question: 'What does the returned function do?',
      choices: [
        'It runs before the next effect and on unmount, closing the subscription',
        'It runs after every render, opening a new subscription',
        'Nothing until the component throws an error',
      ],
      answer: 0,
      why: 'An effect may return a cleanup function; React calls it before the next run of the effect and when the component unmounts.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain how subscriptions belong in an effect with a cleanup. I understand effects, the dependency array and cleanup.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['effects-sync', 'ownership'],
  pitfalls: ['handler-fires-many-times', 'memory-grows'],
};
