// The three a11 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m16-spec.md section a11): the Good
// analytics effect that dedupes by event id and cleans up, the Bad effect that
// sends on every setup with no dedupe, and the Bad file that keeps React 18
// APIs React 19 removed. The highlights mark the lines the lesson text asks
// the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './Analytics.good.tsx?raw';
import notIdempotentSource from './effect-not-idempotent.bad.tsx?raw';
import legacySource from './legacy-api-call.bad.tsx?raw';
import { Analytics } from './Analytics.good';
import { EffectNotIdempotent } from './effect-not-idempotent.bad';
import { LegacyApiCall } from './legacy-api-call.bad';

export const goodAnalyticsVariant: Variant = {
  id: 'good',
  label: 'an idempotent analytics effect',
  kind: 'good',
  summary:
    'The analytics effect reports the page view under a fixed id and records that id only once, and its cleanup removes the visibility listener it added. With StrictMode on, the effect runs setup, cleanup and setup again, yet the analytics log still holds one event; the checklist box lists the React 19 removals and their replacements.',
  needsStrictMode: true,
  Demo: Analytics,
  source: goodSource,
  highlights: [
    {
      lines: [96, 96],
      note: 'a ref remembers the ids already recorded; it survives the StrictMode double run and starts empty for a new demo session',
    },
    {
      lines: [117, 124],
      note: 'the same page-view id is recorded once, so the second setup of a StrictMode double run is a no-op',
    },
    {
      lines: [125, 130],
      note: 'cleanup removes the visibility listener setup added, so the next run (or unmount) leaves nothing behind',
    },
  ],
};

export const effectNotIdempotentVariant: Variant = {
  id: 'effect-not-idempotent',
  label: 'an analytics effect that is not idempotent',
  kind: 'bad',
  summary:
    'The effect sends the page-view event on every setup and keeps no record of what it already sent. StrictMode runs setup, cleanup and setup again in development, so the log shows two sends of one page view; with StrictMode off the demo hides the bug instead of fixing it.',
  needsStrictMode: true,
  Demo: EffectNotIdempotent,
  source: notIdempotentSource,
  highlights: [
    {
      lines: [21, 33],
      note: 'every effect run appends another copy of the same page view; there is no id to compare and no cleanup',
    },
  ],
};

export const legacyApiCallVariant: Variant = {
  id: 'legacy-api-call',
  label: 'React 18 code under React 19',
  kind: 'bad',
  summary:
    'React 18 code that React 19 removed: the legacy root call and the string ref are shown as text because running them would break the page, while defaultProps runs for real and the fallback text is missing. React 19 ignores defaultProps on a function component; a default parameter replaces it.',
  Demo: LegacyApiCall,
  source: legacySource,
  highlights: [
    {
      lines: [21, 31],
      note: 'the React 18 shape: defaultProps on a function component, written through a small explicit type because React 19 types no longer describe it',
    },
    {
      lines: [92, 96],
      note: 'the live result: React 19 ignores defaultProps here, so the card shows no fallback owner',
    },
  ],
};

export const a11Variants: Variant[] = [
  goodAnalyticsVariant,
  effectNotIdempotentVariant,
  legacyApiCallVariant,
];
