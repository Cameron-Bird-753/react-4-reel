// Cycle strip: where the current Timeline line sits in the React update cycle
// (docs/architecture/usability-spec.md section 6, engine-spec.md section 9).
// The row of five chips and the sentence under it are read-only: the Timeline
// owns the lines and passes the current one in. A line outside the cycle (a
// timer, listener, request or subscription) marks the nearest earlier step with
// "(last)" and explains the outside sentence instead of "just happened".
import { Fragment } from 'react';
import type { TraceEvent } from '../lab/bus';
import type { CycleStepId } from '../engine/cycle';
import { CYCLE_STEPS, OUTSIDE_CYCLE_TEXT, cycleStep, stepForEvent } from '../engine/cycle';

export type CycleStripProps = {
  // The lines the Timeline shows, in order, so the strip can find the nearest
  // earlier step for a line outside the cycle.
  events: readonly TraceEvent[];
  // The current line: the selected line if any, otherwise the newest shown one.
  current: TraceEvent | null;
  paused: boolean;
  selected: boolean;
};

// The first sentence of the step's plain words ("Just happened" stops there).
function firstSentence(text: string): string {
  const end = text.indexOf('. ');
  return end === -1 ? text : text.slice(0, end + 1);
}

// The nearest line before `current` that belongs to a step, or null when the
// current line is not in the visible list or no earlier line has a step.
function nearestEarlierStep(
  events: readonly TraceEvent[],
  current: TraceEvent | null,
): CycleStepId | null {
  if (!current) {
    return null;
  }
  const currentIndex = events.findIndex((event) => event.seq === current.seq);
  for (let index = (currentIndex === -1 ? events.length : currentIndex) - 1; index >= 0; index -= 1) {
    const step = stepForEvent(events[index]);
    if (step) {
      return step;
    }
  }
  return null;
}

export function CycleStrip({ events, current, paused, selected }: CycleStripProps) {
  const currentStep = current ? stepForEvent(current) : null;
  // A line with no step shows the last step the cycle reached, not "(now)".
  const lastStep = currentStep === null ? nearestEarlierStep(events, current) : null;
  const markedStep = currentStep ?? lastStep;
  const markedWord = currentStep ? 'now' : lastStep ? 'last' : null;

  // The sentence is an explanation, not a status line: it only shows while the
  // reader is paused or has picked a line.
  let sentence: string | null = null;
  if (paused || selected) {
    if (!current) {
      // Only reachable when no line has been revealed yet.
      sentence = 'Waiting for the first event.';
    } else if (currentStep) {
      const step = cycleStep(currentStep);
      sentence = `Just happened: ${step.title}. ${firstSentence(step.plain)} Usually next: ${step.next}`;
    } else {
      const earlier = lastStep ? ` (after ${cycleStep(lastStep).title})` : '';
      sentence = `${OUTSIDE_CYCLE_TEXT}${earlier}`;
    }
  }

  return (
    <div className="cycle-strip">
      <div
        className="cycle-strip-row"
        role="group"
        aria-label="Where this line sits in the update cycle"
      >
        {CYCLE_STEPS.map((step, index) => {
          const marked = step.id === markedStep;
          return (
            <Fragment key={step.id}>
              {index > 0 && (
                <span className="cycle-strip-arrow" aria-hidden="true">
                  &rarr;
                </span>
              )}
              <a
                className="cycle-strip-step"
                href={`#/react-cycle?step=${step.id}`}
                target="_blank"
                rel="noopener noreferrer"
                {...(marked ? { 'aria-current': 'step' } : {})}
              >
                {step.title}
                {marked && markedWord && (
                  <span className={markedWord === 'now' ? 'cycle-strip-now' : 'cycle-strip-last'}>
                    {' '}
                    ({markedWord})
                  </span>
                )}
                <span className="cycle-strip-guide"> (opens the guide)</span>
              </a>
            </Fragment>
          );
        })}
      </div>
      {sentence && <p className="cycle-strip-sentence">{sentence}</p>}
    </div>
  );
}
