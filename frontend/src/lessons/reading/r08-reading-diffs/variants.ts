// The two r08 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m11-spec.md section r08): a diff reviewer that
// marks the lines each behaviour question points at, and a diff that looks like
// a rename and hides two behaviour changes.
import type { Variant } from '../../../engine/types';
import goodSource from './DiffReview.good.tsx?raw';
import badSource from './looks-fine-diff.bad.tsx?raw';
import { DiffReview } from './DiffReview.good';
import { LooksFineDiff } from './looks-fine-diff.bad';

export const goodDiffReviewVariant: Variant = {
  id: 'good',
  label: 'diff review',
  kind: 'good',
  summary:
    'A small Chat change shown as one unified diff. Pick a question - new effect, new state, key change, new dependency - and the demo marks the lines that answer it, then shows a short review with three comments about the behaviour.',
  Demo: DiffReview,
  source: goodSource,
  highlights: [
    {
      lines: [12, 37],
      note: 'the fixture diff is split into lines and each line is classified by its own prefix',
    },
    {
      lines: [61, 65],
      note: 'the lines a chosen question marks in the diff',
    },
    {
      lines: [67, 98],
      note: 'the viewer: one button per behaviour question, with the note for the selected one',
    },
    {
      lines: [100, 118],
      note: 'the unified diff, with the selected question the lines that answer it marked',
    },
    {
      lines: [120, 131],
      note: 'the short review: three comments about behaviour, not formatting',
    },
  ],
};

export const looksFineDiffVariant: Variant = {
  id: 'bad-looks-fine',
  label: 'looks fine',
  kind: 'bad',
  summary:
    'A pull request that reads as a rename and a refactor, with a summary that says "no behaviour change". It hides an interval with no cleanup and a list key changed from message.id to the index; "Show what changed in behaviour" reveals both.',
  Demo: LooksFineDiff,
  source: badSource,
  highlights: [
    {
      lines: [55, 80],
      note: 'the viewer and the fixture diff: the rename noise is the same text a reviewer has to read',
    },
    {
      lines: [82, 94],
      note: 'the review summary and the reveal toggle; the hidden changes are not shown until the toggle',
    },
    {
      lines: [96, 108],
      note: 'the two behaviour changes after the reveal: a leaked interval and an index key',
    },
  ],
};

export const r08Variants: Variant[] = [goodDiffReviewVariant, looksFineDiffVariant];
