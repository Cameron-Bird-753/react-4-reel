// The five b19 variants in one place: the lesson page and the
// `old-results-appear` and `late-update-after-unmount` Field Guide entries
// reuse the Good and Bad search components (docs/architecture/lesson-spec.md
// section 2; docs/architecture/lessons-m7-spec.md section b19).
import type { Variant } from '../../../engine/types';
import ignoreSource from './SearchIgnore.good.tsx?raw';
import abortSource from './SearchAbort.good.tsx?raw';
import lastResponseWinsSource from './last-response-wins.bad.tsx?raw';
import noLoadingErrorSource from './no-loading-error.bad.tsx?raw';
import setAfterUnmountSource from './set-after-unmount.bad.tsx?raw';
import { ShopSearch as SearchIgnore } from './SearchIgnore.good';
import { ShopSearch as SearchAbort } from './SearchAbort.good';
import { ShopSearch as LastResponseWins } from './last-response-wins.bad';
import { ShopSearch as NoLoadingError } from './no-loading-error.bad';
import { ShopSearch as SetAfterUnmount } from './set-after-unmount.bad';

export const goodIgnoreVariant: Variant = {
  id: 'good',
  label: 'ignore late answers',
  kind: 'good',
  summary:
    "Typing 'sho' then 'shoe' sends two requests, and the effect's cleanup raises an ignore flag before the next request starts. The late answer for the older query is dropped, so the list keeps the results for shoe.",
  Demo: SearchIgnore,
  source: ignoreSource,
  highlights: [
    {
      lines: [67, 67],
      note: 'every effect run gets its own ignore flag',
    },
    {
      lines: [80, 85],
      note: 'the answer only writes state when a newer query has not replaced this run',
    },
    {
      lines: [93, 95],
      note: "cleanup: raise this run's flag before the next run starts or the component unmounts",
    },
  ],
};

export const goodAbortVariant: Variant = {
  id: 'good-abort',
  label: 'abort in cleanup',
  kind: 'good',
  summary:
    "The same search with an AbortController: the cleanup aborts the older request as soon as the query changes, so its answer never arrives and the list keeps the results for shoe. The Timeline shows the request resource stop.",
  Demo: SearchAbort,
  source: abortSource,
  highlights: [
    {
      lines: [63, 63],
      note: 'the controller belongs to this effect run',
    },
    {
      lines: [71, 71],
      note: 'the request receives the signal, so it can be cancelled',
    },
    {
      lines: [79, 82],
      note: 'an AbortError is expected after cleanup and is not an error to show',
    },
    {
      lines: [85, 87],
      note: 'cleanup: abort the request instead of leaving it to finish',
    },
  ],
};

export const lastResponseWinsVariant: Variant = {
  id: 'bad-last-response-wins',
  label: 'last response wins',
  kind: 'bad',
  summary:
    "With Delays set to 'First request slower', typing 'shoe' without pausing sends 'sho' and then 'shoe' and lets the older answer arrive last: the list shows the sho results while the search box says shoe, because nothing checks which request is current.",
  Demo: LastResponseWins,
  source: lastResponseWinsSource,
  prediction: {
    question:
      'Set Delays to "First request slower", then type "shoe" without pausing. The search starts at three letters, so this sends "sho" and then "shoe". When both answers have arrived, which results does the list show?',
    choices: ['Results for "shoe"', 'Results for "sho"', 'No results, the list stays empty'],
    answer: 1,
    explain:
      'The fixed first-slower delay makes the older "sho" answer arrive last. Nothing checks which request is current, so the late answer overwrites the shoe results.',
  },
  highlights: [
    {
      lines: [64, 64],
      note: 'the bug: no ignore flag and no abort, so every answer is allowed to write',
    },
    {
      lines: [71, 74],
      note: 'whichever answer arrives last overwrites the results, even for an older query',
    },
  ],
};

export const noLoadingErrorVariant: Variant = {
  id: 'bad-no-loading-error',
  label: 'no loading or error state',
  kind: 'bad',
  summary:
    'The effect has no loading state and no error state. While the request runs nothing says it is loading, and when it fails the list stays empty with no message, because the catch throws the failure away.',
  Demo: NoLoadingError,
  source: noLoadingErrorSource,
  highlights: [
    {
      lines: [60, 60],
      note: 'the bug: no status state and no message for a failed request',
    },
    {
      lines: [67, 69],
      note: 'only a successful answer does anything; the catch ignores the rejection',
    },
  ],
};

export const setAfterUnmountVariant: Variant = {
  id: 'bad-set-after-unmount',
  label: 'set state after unmount',
  kind: 'bad',
  summary:
    'Unmount the demo while the search is in flight. The effect returns no cleanup, so the answer arrives later and still calls setState; the Timeline shows a setState line after the unmount line.',
  Demo: SetAfterUnmount,
  source: setAfterUnmountSource,
  highlights: [
    {
      lines: [64, 65],
      note: 'the bug: nothing aborts or ignores the request when the component goes away',
    },
    {
      lines: [72, 74],
      note: 'the response calls setItems and setStatus even after unmount',
    },
  ],
};

export const b19Variants: Variant[] = [
  goodIgnoreVariant,
  goodAbortVariant,
  lastResponseWinsVariant,
  noLoadingErrorVariant,
  setAfterUnmountVariant,
];
