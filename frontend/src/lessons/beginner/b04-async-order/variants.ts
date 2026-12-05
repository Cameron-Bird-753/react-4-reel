// The two b04 variants in one place: the lesson page and the "Old search
// results appear" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './ColorSearch.good.tsx?raw';
import lastResponseWinsSource from './last-response-wins.bad.tsx?raw';
import { ColorSearch as GoodColorSearch } from './ColorSearch.good';
import { ColorSearch as LastResponseWinsColorSearch } from './last-response-wins.bad';

export const goodColorSearchVariant: Variant = {
  id: 'good',
  label: 'ignores the stale answer',
  kind: 'good',
  summary:
    "'Pick red, then blue' sends both requests and keeps the blue results: the older request's late answer is logged as ignored, not the latest, because each answer checks its request id before writing state.",
  Demo: GoodColorSearch,
  source: goodSource,
  highlights: [
    {
      lines: [70, 71],
      note: 'the request id: every request takes the next number, and latestId keeps the newest one',
    },
    {
      lines: [76, 79],
      note: 'the stale check: an answer whose id is not the latest is ignored instead of overwriting the results',
    },
  ],
};

export const lastResponseWinsVariant: Variant = {
  id: 'bad-last-response-wins',
  label: 'last response wins',
  kind: 'bad',
  summary:
    "With Delays set to 'First request slower', 'Pick red, then blue' shows blue's items first and then red's slower answer replaces them while the line above still says 'You picked: blue', because setResults runs in arrival order.",
  Demo: LastResponseWinsColorSearch,
  source: lastResponseWinsSource,
};

export const b04Variants: Variant[] = [goodColorSearchVariant, lastResponseWinsVariant];
