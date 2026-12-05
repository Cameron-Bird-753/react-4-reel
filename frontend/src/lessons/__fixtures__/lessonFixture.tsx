// Fixture lesson for the lesson page tests (docs/architecture/engine-spec.md
// section 10): one good and two bad variants, demo sources imported with
// `?raw`, and the section content the page needs. It is not in the registry;
// tests pass it to the app or the page directly.

import type { Lesson } from '../../engine/types';
import badIndexKeySource from './lessonBadIndexKey.tsx?raw';
import badNoCleanupSource from './lessonBadNoCleanup.tsx?raw';
import goodSource from './lessonGood.tsx?raw';
import { LessonBadIndexKeyDemo } from './lessonBadIndexKey';
import { LessonBadNoCleanupDemo } from './lessonBadNoCleanup';
import { LessonGoodDemo } from './lessonGood';

export const FIXTURE_LESSON_ID = 'b99';

function Plain() {
  return <p>Fixture plain: an effect keeps a subscription alive until it is cleaned up.</p>;
}

function Technical() {
  return <p>Fixture technical: the cleanup closure runs before the next effect and on unmount.</p>;
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: no cleanup</h3>
      <p>Fixture breaks: the demo keeps writing after it should have stopped.</p>
    </div>
  );
}

export const fixtureLesson: Lesson = {
  id: FIXTURE_LESSON_ID,
  track: 'beginner',
  lab: 'clock',
  title: 'Fixture lesson',
  plainGoal: 'A fixture goal for the lesson page tests.',
  variants: [
    {
      id: 'good',
      label: 'with cleanup',
      kind: 'good',
      summary:
        'Clicking Add one raises the Good demo count, and the count lives in React state rather than in a variable outside the component.',
      Demo: LessonGoodDemo,
      source: goodSource,
      highlights: [{ lines: [7, 7], note: 'the count lives in React state' }],
    },
    {
      id: 'bad-no-cleanup',
      label: 'no cleanup',
      kind: 'bad',
      summary:
        'Clicking Add one still changes the Bad demo count, but the effect writes a data attribute after every render and never cleans it up.',
      Demo: LessonBadNoCleanupDemo,
      source: badNoCleanupSource,
    },
    {
      id: 'bad-index-key',
      label: 'index keys',
      kind: 'bad',
      summary:
        'The list shows Alpha and Beta, and each row is keyed by its array index instead of a stable item id.',
      Demo: LessonBadIndexKeyDemo,
      source: badIndexKeySource,
    },
  ],
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools',
      steps: ['Open Components', 'Select the demo', 'Read the hook values'],
    },
  ],
  versions: {
    same: 'Effects and cleanup work the same way in React 18 and 19.',
    changed: {
      r18: 'React 18: a missing cleanup stays registered after unmount.',
      r19: 'React 19: the same missing cleanup still stays registered after unmount.',
      note: 'The warning text in development changed, the behaviour did not.',
    },
    newIn19: true,
    source: ['https://react.dev/reference/react/useEffect', 'https://react.dev/blog/2024/12/05/react-19'],
  },
  review: [
    {
      snippet: 'useEffect(() => {\n  setInterval(tick, 1000);\n}, []);',
      question: 'What is missing in this effect?',
      choices: ['A cleanup function', 'A dependency array'],
      answer: 0,
      why: 'The interval is never cleared, so it keeps running after unmount.',
    },
    {
      snippet: 'items.map((item, index) => <li key={index}>{item}</li>)',
      question: 'Why is the index a weak key?',
      choices: ['Keys must be strings', 'The index changes when the list is reordered'],
      answer: 1,
      why: 'A reordered list keeps the old index keys and React reuses the wrong nodes.',
    },
  ],
  learnMore:
    'I am learning React (beginner level). Explain effect cleanup to me. I understand state and rendering.',
  troubleshooting: {
    describe: 'The fixture clock keeps ticking after it is closed, and each reopen ticks faster.',
    locate: 'The fixture clock shows the wrong count.',
    owner: 'The clock component owns the interval.',
    inspect: 'DevTools > Components > Clock > hooks: more than one interval after reopening.',
    order: 'Timeline: the effect runs twice and the cleanup never runs.',
    hypothesis: 'A missing cleanup; add one and reopen the clock.',
    prevent: 'A test that unmounts the clock, plus StrictMode.',
  },
  concepts: [],
  pitfalls: [],
};
