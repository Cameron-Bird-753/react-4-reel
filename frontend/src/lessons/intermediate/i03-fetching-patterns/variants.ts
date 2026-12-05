// The three i03 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m13-spec.md section i03): a shared cache with
// de-duplication and retry, three components that each fetch the same page,
// and one request whose failure nothing handles.
import type { Variant } from '../../../engine/types';
import goodSource from './Catalogue.good.tsx?raw';
import fetchPerComponentSource from './fetch-per-component.bad.tsx?raw';
import noRetryNoErrorSource from './no-retry-no-error.bad.tsx?raw';
import { Catalogue } from './Catalogue.good';
import { FetchPerComponent } from './fetch-per-component.bad';
import { NoRetryNoError } from './no-retry-no-error.bad';

export const goodCatalogueVariant: Variant = {
  id: 'good',
  label: 'shared cache and retry',
  kind: 'good',
  summary:
    'Three parts of the page read one cached catalogue page, so one request serves all three; a failed attempt is retried after a growing wait, and loading, error and data each have a state. The "Requests" line shows one request.',
  Demo: Catalogue,
  source: goodSource,
  highlights: [
    {
      lines: [40, 40],
      note: 'the cache module: request path -> the one promise in flight for that path',
    },
    {
      lines: [73, 91],
      note: 'one load runs up to three attempts; each retry waits twice as long as the last (backoff)',
    },
    {
      lines: [96, 111],
      note: 'de-duplication: while the promise is cached, another reader joins it instead of sending a request',
    },
    {
      lines: [118, 141],
      note: 'loading, error and data are separate states, and a superseded answer is ignored',
    },
  ],
};

export const fetchPerComponentVariant: Variant = {
  id: 'bad-fetch-per-component',
  label: 'one request per component',
  kind: 'bad',
  summary:
    'Each of the three parts fetches the same catalogue page in its own effect. The "Requests" line reaches 3, three loading lines appear, and the parts fill in at different times because nothing is shared.',
  Demo: FetchPerComponent,
  source: fetchPerComponentSource,
  highlights: [
    {
      lines: [33, 55],
      note: 'bad: every part has its own fetch and its own loading state, with no shared cache',
    },
    {
      lines: [134, 140],
      note: 'the same page is requested once per part, so three requests leave and three answers arrive separately',
    },
  ],
};

export const noRetryNoErrorVariant: Variant = {
  id: 'bad-no-retry-no-error',
  label: 'no retry, no error state',
  kind: 'bad',
  summary:
    'The one request is allowed to fail and its catch drops the failure. The catalogue stays empty, no line says the load failed, and nothing tries again, so one bad moment leaves the page empty forever.',
  Demo: NoRetryNoError,
  source: noRetryNoErrorSource,
  highlights: [
    {
      lines: [31, 53],
      note: 'bad: one attempt, and the catch drops the failure without retrying or showing a message',
    },
    {
      lines: [73, 76],
      note: 'the learner sees an empty catalogue with no explanation and no way to try again',
    },
  ],
};

export const i03Variants: Variant[] = [
  goodCatalogueVariant,
  fetchPerComponentVariant,
  noRetryNoErrorVariant,
];
