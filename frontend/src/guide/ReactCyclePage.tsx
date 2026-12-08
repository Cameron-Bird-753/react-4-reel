// The guide page: the five steps of the React update cycle, one at a time
// (docs/architecture/usability-spec.md section 5.2). The page keeps the
// selected step in `?step=` so a link or a reload opens the same step.
import type { CycleStepId } from '../engine/cycle';
import { cycleStep } from '../engine/cycle';

export type ReactCyclePageProps = {
  // From `#/react-cycle?step=<id>`; unknown or missing means the first step.
  step?: CycleStepId;
  onStepChange?: (step: CycleStepId) => void;
};

export function ReactCyclePage({ step = 'trigger' }: ReactCyclePageProps) {
  const current = cycleStep(step);

  return (
    <section className="react-cycle">
      <h1>How React updates the page</h1>
      <p>
        The update cycle has five steps: Trigger, Render, Commit, Paint and Effects. The Timeline
        in every lesson shows four of these steps as lines; Paint has no line.
      </p>
      <h2>{current.title}</h2>
    </section>
  );
}
