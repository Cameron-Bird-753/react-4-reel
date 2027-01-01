// The two r05 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m8-spec.md section r05): a clean generated
// SearchPanel that passes the whole checklist, and a plausible one whose names
// and comments hide five bugs.
import type { Variant } from '../../../engine/types';
import goodSource from './ReviewChecklist.good.tsx?raw';
import badSource from './plausible-but-wrong.bad.tsx?raw';
import { ReviewChecklist } from './ReviewChecklist.good';
import { PlausibleButWrong } from './plausible-but-wrong.bad';

export const goodReviewChecklistVariant: Variant = {
  id: 'good',
  label: 'clean review',
  kind: 'good',
  summary:
    'A generated SearchPanel that passes a checklist built from the Field Guide categories: ownership, effects and cleanup, async order, keys, accessibility, types and security. Each row ticks with a one-line reason, so the reader can check the claim instead of trusting the code.',
  Demo: ReviewChecklist,
  source: goodSource,
  highlights: [
    {
      lines: [23, 28],
      note: 'the generated SearchPanel is fixture text: the reviewer reads it, the demo does not import it as code',
    },
    {
      lines: [30, 43],
      note: 'the checklist rows in Field Guide order, each with the question to ask',
    },
    {
      lines: [44, 48],
      note: 'the summary: every check passes, but each pass still names its reason',
    },
  ],
};

export const plausibleButWrongVariant: Variant = {
  id: 'bad-plausible-but-wrong',
  label: 'plausible but wrong',
  kind: 'bad',
  summary:
    'The same SearchPanel with good names and comments, and five hidden bugs: the effect has no cleanup, old and failed answers are not handled, the rows use index keys, Add to cart is a div, and the API data is asserted with as Product[]. "Run review" shows the five findings, each linked to its Field Guide entry.',
  Demo: PlausibleButWrong,
  source: badSource,
  highlights: [
    {
      lines: [29, 34],
      note: 'the plausible generated code: the source of the five bugs is in this fixture text',
    },
    {
      lines: [36, 61],
      note: 'the checklist stays unreviewed until "Run review"; the findings are not given away before it',
    },
    {
      lines: [63, 82],
      note: 'the five findings, each with a link to the Field Guide entry that explains and fixes it',
    },
  ],
};

export const r05Variants: Variant[] = [
  goodReviewChecklistVariant,
  plausibleButWrongVariant,
];
