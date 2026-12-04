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
  Demo: LastResponseWinsColorSearch,
  source: lastResponseWinsSource,
};

export const b04Variants: Variant[] = [goodColorSearchVariant, lastResponseWinsVariant];
