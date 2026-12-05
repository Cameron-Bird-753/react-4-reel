// Field Guide entry: the same request sent again and again (lessons b19 and
// i03, docs/architecture/lesson-spec.md section 11 and the seed line "Same
// request sent many times -> fetch in render or unstable deps"). No demo: the
// count in the Network panel is the evidence. i03 adds the case where several
// components each fetch the same page because nothing is shared.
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
    {
      cause:
        'Several components that need the same page each fetch it in their own effect, and no shared cache lets one request serve them all. Each component owns a separate request with its own loading and error state, so the same path is sent once per component.',
      howToConfirm: [
        {
          tool: 'Network',
          steps: [
            'Open the Network panel, clear it, and load the page once.',
            'Count the rows for the same path: one row per component that fetches means the components do not share a request.',
          ],
        },
        {
          tool: "the i03 demo's Requests counter and Timeline",
          steps: [
            'Select the i03 Bad "one request per component" variant: the "Requests" line reaches 3 and three loading lines appear before any part fills in.',
            'Read the Timeline from the mount lines down: each component runs its effect and then starts its own request resource.',
            'Switch to the Good variant and repeat: one request resource appears and the "Requests" line stays at 1, because the other readers join the same promise.',
          ],
        },
      ],
      fix: 'Keep one cache keyed by the request path (or let a fetching library do it). The first reader starts the request and stores its promise; every other reader for that path returns the same promise, so one request serves all of them and they share its loading, error and data states.',
    },
  ],
  concepts: ['effects-sync'],
  lessons: ['b19', 'i03'],
  learnMore: `I am learning React (beginner level). Explain why the same request is sent many times. I understand effects, the dependency array and promises.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
