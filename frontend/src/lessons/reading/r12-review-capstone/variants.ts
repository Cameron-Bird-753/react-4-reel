// The two r12 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m11-spec.md section r12): the Shop + Chat code
// base after the review, with a review form and the model review, and the same
// code base before the review with ten seeded issues. The highlights point at
// the lines the lesson text asks the learner to read.
import type { Variant } from '../../../engine/types';
import goodSource from './CodebaseReview.good.tsx?raw';
import badSource from './ten-seeded-issues.bad.tsx?raw';
import { CodebaseReview } from './CodebaseReview.good';
import { TenSeededIssues } from './ten-seeded-issues.bad';

export const reviewedCodebaseVariant: Variant = {
  id: 'good',
  label: 'the reviewed code base',
  kind: 'good',
  summary:
    'The Shop + Chat code base after the review, in a file viewer: pick a file, write a finding by Field Guide category, then open the model review of ten findings one item at a time and compare.',
  Demo: CodebaseReview,
  source: goodSource,
  highlights: [
    {
      lines: [63, 64],
      note: 'the reviewed code base as fixture text: the reviewer reads it in the viewer, the demo never imports it as code',
    },
    {
      lines: [66, 115],
      note: 'the review form: one file, one Field Guide category and one note per finding',
    },
    {
      lines: [118, 150],
      note: 'the model review: ten findings revealed item by item, each with cause, fix and the Field Guide entry',
    },
  ],
};

export const tenSeededIssuesVariant: Variant = {
  id: 'bad-ten-seeded-issues',
  label: 'ten seeded issues',
  kind: 'bad',
  summary:
    'The same code base before the review, with ten seeded issues across the files. Reveal them one by one: the viewer marks the line that matters and each finding links the Field Guide entry that explains how to confirm and fix it.',
  Demo: TenSeededIssues,
  source: badSource,
  highlights: [
    {
      lines: [51, 52],
      note: 'the file viewer marks the line for each revealed issue in the file that is open',
    },
    {
      lines: [54, 64],
      note: 'the reveal controls: one issue at a time, or all ten, with a running count',
    },
    {
      lines: [66, 89],
      note: 'each revealed issue names its file and category and links its Field Guide entry',
    },
  ],
};

export const r12Variants: Variant[] = [reviewedCodebaseVariant, tenSeededIssuesVariant];
