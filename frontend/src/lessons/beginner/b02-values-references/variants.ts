// The three b02 variants in one place: the lesson page and the "Changing a
// copy also changes the original" Field Guide entry show the same Good and
// same-object demos (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './TeamCard.good.tsx?raw';
import sameObjectSource from './same-object.bad.tsx?raw';
import shallowCopySource from './shallow-copy.bad.tsx?raw';
import { TeamCard as GoodTeamCard } from './TeamCard.good';
import { TeamCard as SameObjectTeamCard } from './same-object.bad';
import { TeamCard as ShallowCopyTeamCard } from './shallow-copy.bad';

export const goodTeamCardVariant: Variant = {
  id: 'good',
  label: 'copies properly',
  kind: 'good',
  Demo: GoodTeamCard,
  source: goodSource,
  highlights: [
    {
      lines: [19, 19],
      note: 'the copy: a new outer object and a new tags array',
    },
    {
      lines: [28, 29],
      note: '=== asks "same object?" for objects, so both checks are false',
    },
  ],
};

export const sameObjectVariant: Variant = {
  id: 'bad-same-object',
  label: 'same object',
  kind: 'bad',
  Demo: SameObjectTeamCard,
  source: sameObjectSource,
};

export const shallowCopyVariant: Variant = {
  id: 'bad-shallow-copy',
  label: 'shallow copy',
  kind: 'bad',
  Demo: ShallowCopyTeamCard,
  source: shallowCopySource,
};

export const b02Variants: Variant[] = [goodTeamCardVariant, sameObjectVariant, shallowCopyVariant];
