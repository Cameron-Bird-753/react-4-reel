// Field Guide entry: effects run twice after upgrading (lesson a11,
// docs/architecture/lesson-spec.md section 11 and the seed line "Effects run
// twice after upgrading to 18"). StrictMode's development double run is the
// usual cause: since React 18 it sets up, cleans up and sets up each effect
// again, and an effect that is not idempotent shows the second run as a
// duplicate. React 19 also double-invokes ref callbacks on initial mount in
// development. The demo is the a11 Good effect and its non-idempotent Bad
// copy.
import {
  effectNotIdempotentVariant,
  goodAnalyticsVariant,
} from '../../../lessons/advanced/a11-strictmode-migration/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'effects-run-twice-after-upgrade',
  symptom:
    'After turning on StrictMode or upgrading to React 18 or 19, an effect runs twice on mount in development: two analytics events, two subscriptions, two listeners or two log lines. The production build behaves differently and runs it once.',
  plainSymptom: 'Effects run twice after upgrading',
  category: 'react-19',
  causes: [
    {
      cause:
        'StrictMode runs effect setup, cleanup and setup again in development, on purpose, to surface code that does the same job twice. It has done this since React 18 and is not new in 19. The effect is not idempotent: it sends, subscribes or attaches on every setup without a dedupe key or a cleanup, so the second run shows up as a duplicate.',
      howToConfirm: [
        {
          tool: 'StrictMode on/off (this lesson’s demo)',
          steps: [
            'Open the a11 Good analytics demo with StrictMode on: two setups and two attempts still produce one recorded event, because the event id is deduped.',
            'Select the Bad "an analytics effect that is not idempotent" variant: the same two setups produce two sends. Toggle StrictMode off and the sends drop to one, which confirms the effect, not the click, is running twice.',
            'Open the Timeline: the mount shows two "effect run" lines, the second marked as a development-only re-run. This Bad effect returns no cleanup, so no cleanup line sits between them.',
          ],
        },
        {
          tool: 'Console counts',
          steps: [
            'Put a log line at the top of the effect and one at the top of its cleanup, then mount the component once with StrictMode on.',
            'A setup, cleanup, setup sequence after a single mount is StrictMode’s development double run; production runs the setup once.',
          ],
        },
      ],
      fix: 'Make the effect idempotent: send or subscribe under a stable id and skip a duplicate, and return a cleanup that removes the listener, timer or subscription setup added. Do not turn StrictMode off, and do not treat one run in production as proof the effect is correct.',
    },
    {
      cause:
        'React 19 changes StrictMode further: during development it double-invokes ref callback functions on their initial mount, to simulate a mounted component being replaced by a Suspense fallback. A ref callback that starts a subscription, a timer or a measurement is attached twice; if it neither returns a cleanup nor handles null, the first one is never stopped.',
      howToConfirm: [
        {
          tool: 'the ref callback',
          steps: [
            'Log inside the ref callback: with StrictMode on in React 19 the first mount logs the element, then the detach (the returned cleanup, or a call with null if there is none), then the element again.',
            'Read the callback: if it attaches a listener or starts a timer and returns nothing, the first attachment is never removed.',
            'Return a cleanup function from the ref callback (new in React 19), or make the callback attach only once and guard against a repeated call.',
          ],
        },
        {
          tool: 'react.dev upgrade guide',
          steps: [
            'Read the "StrictMode changes" section of the React 19 upgrade guide (https://react.dev/blog/2024/04/25/react-19-upgrade-guide#strict-mode-improvements).',
            'Compare its ref callback example with the component: the fix is an idempotent callback or a returned cleanup, not disabling StrictMode.',
          ],
        },
      ],
      fix: 'Make ref callbacks idempotent and return a cleanup when they start a resource. The cleanup runs before the callback is called again and when the element is removed, so the second mount starts from a clean state.',
    },
  ],
  demo: { good: goodAnalyticsVariant, bad: effectNotIdempotentVariant },
  concepts: ['effects-sync'],
  lessons: ['a11'],
  versions: {
    same: 'StrictMode runs effect setup, cleanup and setup again in development in React 18 and React 19; production builds run each effect once. The effect itself has to survive the repeat.',
    changed: {
      r18: 'StrictMode double-invokes effect setup and cleanup in development, and an effect that is not idempotent shows a duplicate.',
      r19: 'The same effect double run remains, and React 19 also double-invokes ref callback functions on initial mount in development; ref callbacks may return a cleanup.',
      note: 'Neither version is doing the effect twice by mistake: the second run is the detector. Make the effect idempotent and keep StrictMode on rather than turning it off.',
    },
    newIn19: true,
    source: [
      'https://react.dev/blog/2024/04/25/react-19-upgrade-guide#strict-mode-improvements',
      'https://react.dev/reference/react/StrictMode',
    ],
  },
  learnMore: `I am learning React (advanced level). Explain why effects run twice after upgrading and how StrictMode's development double run works. I understand effects, cleanup, dependency arrays and the difference between development and production builds.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a non-idempotent mount effect, and a ref callback that starts a resource without a cleanup), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
