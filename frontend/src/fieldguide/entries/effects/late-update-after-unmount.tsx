// Field Guide entry: a request that writes state after its component has
// unmounted (docs/architecture/lesson-spec.md section 11). Lesson b18 shows the
// setState line after the unmount line in the Timeline.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'late-update-after-unmount',
  symptom:
    'A slow response updates state after the component that started the request has unmounted',
  plainSymptom: 'Update arrives after unmount',
  category: 'effects',
  causes: [
    {
      cause: 'The async work is neither cancelled nor ignored',
      howToConfirm: [
        {
          tool: 'Timeline (lesson b18)',
          steps: [
            'Select "Bad: late update after unmount" and drag the Slow network slider to the right to keep the request in flight.',
            'Click Unmount, then wait for the request to finish.',
            'A setState line appears after the unmount line: the response still called setLaps.',
          ],
        },
        {
          tool: 'State & leaks',
          steps: [
            'Read the Alive resources list while the request is pending.',
            'The request entry is owned by Clock; after Unmount it is either still pending or it resolves with nothing left to update.',
          ],
        },
      ],
      fix: 'Abort the request in the effect cleanup with an AbortController, or keep an `ignore` flag that the cleanup sets to true and the promise checks before calling a setter.',
    },
  ],
  concepts: ['ownership'],
  lessons: ['b18', 'b19', 'r05'],
  learnMore: `I am learning React (beginner level). Explain how to stop an async request from updating state after unmount. I understand effects, cleanup and promises.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
