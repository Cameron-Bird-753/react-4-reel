// Field Guide entry: the same request sent again and again (lesson b19,
// docs/architecture/lesson-spec.md section 11 and the seed line "Same request
// sent many times -> fetch in render or unstable deps"). No demo: the count in
// the Network panel is the evidence.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'same-request-many-times',
  symptom:
    'The same request is sent many times: the Network panel fills with identical rows after one render, or a search sends a new request on every keystroke and on every unrelated state change.',
  plainSymptom: 'Same request sent many times',
  category: 'async',
  causes: [
    {
      cause:
        'The request is started in render, or in an effect whose dependency array contains a value that is rebuilt on every render (a new object, array or function). Each render therefore starts the request again, even when the query and the data have not changed.',
      howToConfirm: [
        {
          tool: 'Network',
          steps: [
            'Open the Network panel and clear it, then make one change on the page.',
            'Count the identical request rows: more than one row for one change means the code ran more than once.',
          ],
        },
        {
          tool: 'Timeline (this lab)',
          steps: [
            'Clear the Timeline and change only an unrelated value.',
            'A new effect run for the same query, followed by a new request resource, shows that the effect re-ran without a real input change.',
          ],
        },
        {
          tool: 'React DevTools > Components',
          steps: [
            'Select the component and read the Hooks panel while the request is sent.',
            'If a dependency is a fresh object or function on each render, the effect cannot compare it as unchanged.',
          ],
        },
      ],
      fix: 'Start the request in an event handler, or in an effect that depends only on primitive values (the query string, an id). Create objects and functions inside the effect, or memoise them, so the dependency stays the same between renders.',
    },
  ],
  concepts: ['effects-sync'],
  lessons: ['b19'],
  learnMore: `I am learning React (beginner level). Explain why the same request is sent many times. I understand effects, the dependency array and promises.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
