// Links from a lesson or a concept card to the steps of the React update cycle
// (docs/architecture/usability-spec.md section 7). One helper serves the three
// places: the lesson header and the concept page render one link per step; the
// Technical section renders the "Where this fits" line, which still takes its
// step order, titles and guide link from here. The guide's "Lessons about this
// step" (usability-spec section 5.2) links back the other way.

import { Fragment } from 'react';
import type { CycleStepId } from './cycle';
import { CYCLE_STEPS, cycleStep } from './cycle';
import './engine.css';

export const CYCLE_GUIDE_HREF = '#/react-cycle';

// `LESSON_CYCLE` and `CONCEPT_CYCLE` already list steps in cycle order, but
// they are data: sort through `CYCLE_STEPS` so a later edit cannot put the
// links out of order, and drop ids that are not steps.
export function stepsInCycleOrder(steps: readonly CycleStepId[]): CycleStepId[] {
  const wanted = new Set(steps);
  return CYCLE_STEPS.filter((step) => wanted.has(step.id)).map((step) => step.id);
}

export function cycleStepTitles(steps: readonly CycleStepId[]): string {
  return stepsInCycleOrder(steps)
    .map((id) => cycleStep(id).title)
    .join(' -> ');
}

export type CycleLinksProps = {
  steps: readonly CycleStepId[];
  // 'links': one link per step, in cycle order (lesson header, concept page).
  // 'fits': the Technical section's one-line summary, with the guide link.
  variant?: 'links' | 'fits';
};

export function CycleLinks({ steps, variant = 'links' }: CycleLinksProps) {
  const ordered = stepsInCycleOrder(steps);
  if (ordered.length === 0) {
    return null;
  }

  if (variant === 'fits') {
    return (
      <p className="cycle-fits">
        Where this fits: {cycleStepTitles(ordered)}. See{' '}
        <a href={CYCLE_GUIDE_HREF}>How React updates</a> for each step.
      </p>
    );
  }

  return (
    <span className="cycle-links">
      {ordered.map((id, index) => (
        <Fragment key={id}>
          {index > 0 && (
            <span className="cycle-links-arrow" aria-hidden="true">
              -&gt;
            </span>
          )}
          <a href={`${CYCLE_GUIDE_HREF}?step=${id}`}>{cycleStep(id).title}</a>
        </Fragment>
      ))}
    </span>
  );
}
