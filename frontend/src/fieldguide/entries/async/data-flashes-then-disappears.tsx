// Field Guide entry: data shows briefly and then disappears (lesson b19,
// docs/architecture/lesson-spec.md section 11 and the seed line "Data shows
// briefly then disappears -> two fetches racing, or effect cleanup resetting
// state"). No demo: the Timeline and the Network panel show the two causes.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'data-flashes-then-disappears',
  symptom:
    'Data shows briefly and then disappears: the list fills in, then a later answer or a cleanup empties it again, so the user sees a flash instead of the results.',
  plainSymptom: 'Data flashes then disappears',
  category: 'async',
  causes: [
    {
      cause:
        'Two requests are in flight and the older answer arrives last. It overwrites the newer data with an empty or out-of-date payload, so the results that were on screen are replaced.',
      howToConfirm: [
        {
          tool: 'Network',
          steps: [
            'Open the Network panel, throttle the connection and repeat the action that loads the data.',
            'Read the finishing order: if the older request finishes last, its response is the one the screen shows last.',
          ],
        },
        {
          tool: 'Timeline (lesson b19)',
          steps: [
            'Select "Bad: last response wins", set Delays to "First request slower", clear the Timeline and type "shoe" in the Search box.',
            'Each answer adds setState lines; the last ones carry the older request\'s data, which is why the list changes back.',
          ],
        },
      ],
      fix: 'Ignore or abort a response that a newer request has replaced: keep an ignore flag set in the effect cleanup, or abort the old request with an AbortController, so only the current answer writes state.',
    },
    {
      cause:
        'The effect cleanup resets the state. A cleanup that calls a setter with an empty value, or a component remount that starts from empty state, runs after the data arrived and wipes it again; in development StrictMode\'s extra setup and cleanup can make this easy to see.',
      howToConfirm: [
        {
          tool: 'Timeline',
          steps: [
            'Read the order of the effect cleanup, the request response and the setState lines.',
            'A cleanup that runs after the successful answer, followed by a setState with an empty value, is the wipe; StrictMode labels its extra run "dev-only re-run".',
          ],
        },
        {
          tool: 'React DevTools > Components',
          steps: [
            'Select the component and watch its state in the Hooks panel while the data loads.',
            'If the state goes from filled to empty without a new request, the cleanup is resetting it rather than a response.',
          ],
        },
      ],
      fix: 'Do not reset data in a cleanup; abort or ignore the request instead. Keep the data state while the component stays mounted, and start from empty state only when a new owner or a real query change needs it.',
    },
  ],
  concepts: ['async-order', 'effects-sync'],
  lessons: ['b19'],
  learnMore: `I am learning React (beginner level). Explain why data shows briefly and then disappears. I understand effects, cleanup, promises and state.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
