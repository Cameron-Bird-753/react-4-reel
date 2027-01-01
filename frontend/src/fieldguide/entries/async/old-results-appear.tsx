// Field Guide entry: old search results appear (lesson b04,
// docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good colour search and its last-response-wins Bad variant, so the learner
// sees the slow, older answer overwrite the newer one.
import {
  goodColorSearchVariant,
  lastResponseWinsVariant,
} from '../../../lessons/beginner/b04-async-order/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'old-results-appear',
  symptom: 'Old search results appear',
  plainSymptom: 'Old search results appear',
  category: 'async',
  causes: [
    {
      cause:
        'The responses arrive out of order and nothing checks which request is the latest, so the last answer to arrive writes the results even when it belongs to an earlier query or pick.',
      howToConfirm: [
        {
          tool: 'Network',
          steps: [
            'In a real app (this demo simulates its requests with a timer, so the Network tab lists nothing for them), open the browser DevTools Network tab, throttle the connection so one response is slow, then repeat the search or pick twice quickly.',
            'Read the request list: the older request finishes after the newer one, so the response order is not the request order.',
          ],
        },
        {
          tool: 'This entry\'s demo and its Timeline',
          steps: [
            'Select the Bad variant, set Delays to "First request slower" and click "Pick red, then blue".',
            'The demo log shows "arrived blue" before "arrived red", and the results end as red items under "You picked: blue".',
            'The Timeline shows a setState ColorSearch event per answer; the last setState carries the data of the older request.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Log a timestamp before and after await in the load function and repeat the action.',
            'The two responses resume in the order their delays finish, not in the order the requests were sent.',
          ],
        },
      ],
      fix: 'Tag each request with an increasing id and ignore a response whose id is no longer the latest. Inside an effect, also ignore responses after cleanup or abort the request with an AbortController; lesson b19 shows both in an effect.',
    },
  ],
  demo: { good: goodColorSearchVariant, bad: lastResponseWinsVariant },
  concepts: ['async-order'],
  lessons: ['b04', 'b19', 'r12', 'r05'],
  scene: 'race',
  learnMore: `I am learning React (beginner level). Explain why old search results appear after I type or pick something newer. I understand promises, async functions and await.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
