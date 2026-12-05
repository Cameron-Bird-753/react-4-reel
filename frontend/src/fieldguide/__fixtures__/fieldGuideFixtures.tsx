// Fixtures for the Field Guide tests: small entries and lessons only, never
// registered (they live outside `fieldguide/entries/`). The task forbids real
// entries here, so these stay deliberately short.

import type { Lesson } from '../../engine/types';
import { fixtureLesson } from '../../lessons/__fixtures__/lessonFixture';
import type { FieldGuideEntry } from '../entries';

function makeLesson(id: string, track: Lesson['track'], title: string): Lesson {
  return { ...fixtureLesson, id, track, title };
}

export const b18Lesson = makeLesson('b18', 'beginner', 'Fixture effect cleanup');
export const b15Lesson = makeLesson('b15', 'beginner', 'Fixture lists and keys');
export const i10Lesson = makeLesson('i10', 'advanced', 'Fixture error boundaries');
export const fixtureLessons = [b18Lesson, b15Lesson, i10Lesson];

const GoodDemo = () => <p>Good fixture demo.</p>;
const BadDemo = () => <p>Bad fixture demo.</p>;

export const clockEntry: FieldGuideEntry = {
  id: 'clock-runs-faster',
  symptom: 'Clock runs faster each time it is reopened',
  plainSymptom: 'Clock runs faster each time',
  category: 'effects',
  causes: [
    {
      cause: 'The interval is never cleared',
      howToConfirm: [
        {
          tool: 'Timeline',
          steps: ['Open the demo', 'Reopen it once', 'Count the effect runs'],
        },
      ],
      fix: 'Return a cleanup that clears the interval before the next effect.',
    },
  ],
  demo: {
    good: {
      id: 'good',
      label: 'with cleanup',
      kind: 'good',
      summary: 'With cleanup the interval is cleared when the component unmounts, so no timer is left behind.',
      Demo: GoodDemo,
      source: 'export const good = true;',
    },
    bad: {
      id: 'bad',
      label: 'no cleanup',
      kind: 'bad',
      summary: 'The interval is never cleared, so every mount starts another timer.',
      Demo: BadDemo,
      source: 'export const good = false;',
    },
  },
  concepts: ['effects-sync'],
  lessons: ['b18'],
  learnMore: 'Explain effect cleanup to me.',
};

export const typedTextEntry: FieldGuideEntry = {
  id: 'typed-text-jumps',
  symptom: 'Typed text jumps to another row after a sort',
  plainSymptom: 'Typed text jumps to another row',
  category: 'lists',
  causes: [
    {
      cause: 'Index keys reorder the input state',
      howToConfirm: [{ tool: 'React DevTools', steps: ['Select the list', 'Read the keys'] }],
      fix: 'Use the item id as the key.',
    },
  ],
  concepts: ['identity'],
  lessons: ['b15'],
  learnMore: 'Explain keys to me.',
};

export const blankPageEntry: FieldGuideEntry = {
  id: 'whole-page-goes-blank',
  symptom: 'Whole page goes blank after a widget throws',
  plainSymptom: 'Whole page goes blank',
  category: 'errors',
  causes: [
    {
      cause: 'An uncaught render error blanks the tree',
      howToConfirm: [{ tool: 'Console', steps: ['Read the error', 'Check the stack'] }],
      fix: 'Wrap the widget in an error boundary.',
    },
  ],
  concepts: [],
  lessons: ['i10'],
  learnMore: 'Explain error boundaries to me.',
};

export const fixtureEntries = [clockEntry, typedTextEntry, blankPageEntry];
