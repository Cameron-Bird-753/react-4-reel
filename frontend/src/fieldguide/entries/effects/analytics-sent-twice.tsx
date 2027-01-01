// Field Guide entry: analytics or a log is sent twice in development
// (lesson a11, docs/architecture/lesson-spec.md section 11 and the seed line
// "Analytics/log sent twice in dev"). A mount effect that sends an event is not
// idempotent: StrictMode runs its setup, cleanup and setup again in
// development, and a fresh id per run defeats any attempt to drop the
// duplicate.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'analytics-sent-twice',
  symptom:
    'A page view, log line or analytics event is sent twice in development, while the production build sends it once. The second copy appears only when StrictMode runs the effect setup again, and the log shows two entries for one visit.',
  plainSymptom: 'Analytics or a log is sent twice in development',
  category: 'effects',
  causes: [
    {
      cause:
        'The mount effect sends the event on every setup and keeps no record of what it already sent. StrictMode runs effect setup, cleanup and setup again in development, so the analytics service receives the page view twice. Production runs the effect once, which is why the duplicate only appears in development builds and in any later remount.',
      howToConfirm: [
        {
          tool: 'StrictMode on/off (this lesson’s demo)',
          steps: [
            'Open the Good a11 analytics demo with StrictMode on: the counters read two setups, two attempts and one recorded event.',
            'Open the Bad "an analytics effect that is not idempotent" variant with StrictMode on: the log lists two sends. Toggle StrictMode off and the log lists one, which proves the effect is being run twice rather than the click being handled twice.',
            'Keep StrictMode on while fixing the effect: turning it off hides the bug instead of fixing it.',
          ],
        },
        {
          tool: 'Console or the network log',
          steps: [
            'Log the event id at the top of the effect and count the lines after one mount: two lines with the same payload means two sends of one logical event.',
            'Open the Timeline and count the effect lines around the mount: a second "effect run" marked "dev-only re-run" is StrictMode’s double run. A cleanup line comes before it only if the effect returns a cleanup.',
          ],
        },
      ],
      fix: 'Give the event a stable id and record or dedupe it by that id before sending, then return a cleanup that removes anything the effect started. The same payload sent twice should update the same record, not create a second one.',
    },
    {
      cause:
        'The effect builds a fresh id inside itself on every run, for example with crypto.randomUUID() or Date.now(). StrictMode runs the effect twice, so the two sends carry different ids and the analytics service (or any client-side check) sees two different events; dedupe by id can never match.',
      howToConfirm: [
        {
          tool: 'the event payloads',
          steps: [
            'Log the full payload of each send: if the id differs between two otherwise identical sends, the id is generated inside the effect.',
            'Read the effect: an id built with randomUUID, Date.now or a render-scoped counter is new on every run.',
            'Move the id out of the effect (a fixed page-view id, or one created once per visit in a ref) and check that the second send now matches the first.',
          ],
        },
        {
          tool: 'React DevTools',
          steps: [
            'Select the component and inspect its hooks: a ref holding the event id should keep the same value across the StrictMode double run.',
            'If no hook holds the id, the component cannot tell the two sends apart; move the id into a ref or pass it in as a prop.',
          ],
        },
      ],
      fix: 'Create the id once per logical event (a fixed page-view id, or a ref created on the first render) and reuse it for every send of that event. Do not generate an id inside the effect body.',
    },
  ],
  concepts: ['effects-sync'],
  lessons: ['a11', 'a12'],
  versions: {
    same: 'StrictMode runs effect setup, cleanup and setup again in development in React 18 and React 19; production builds run each effect once. The effect has to survive the double run in both versions.',
    source: 'https://react.dev/reference/react/StrictMode',
  },
  learnMore: `I am learning React (advanced level). Explain why an analytics event is sent twice in development and how to make the effect idempotent. I understand effects, dependency arrays, cleanup and StrictMode.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an effect that sends on every setup with no dedupe, and an effect that generates a new event id inside itself), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
