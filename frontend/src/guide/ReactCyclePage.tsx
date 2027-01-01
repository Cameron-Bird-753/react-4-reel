// The guide page: the five steps of the React update cycle, one at a time
// (docs/architecture/usability-spec.md section 5.2). The page keeps the
// selected step in `?step=` so a link or a reload opens the same step; the app
// shell owns the URL, the page only reports the choice.
import { useState } from 'react';
import type { CycleStepId } from '../engine/cycle';
import { CYCLE_STEPS, LESSON_CYCLE, cycleStep } from '../engine/cycle';
import { CodeViewer } from '../engine/CodeViewer';
import { CycleCounter } from '../lessons/guide/CycleCounter.demo';
import cycleCounterSource from '../lessons/guide/CycleCounter.demo.tsx?raw';
import { lessons } from '../lessons';
import { DemoLab } from '../panels/DemoLab';
import { CyclePicture } from './CyclePicture';
import '../engine/engine.css';

export type ReactCyclePageProps = {
  // From `#/react-cycle?step=<id>`; unknown or missing means the first step.
  step?: CycleStepId;
  onStepChange?: (step: CycleStepId) => void;
};

export function ReactCyclePage({ step = 'trigger', onStepChange }: ReactCyclePageProps) {
  const [playing, setPlaying] = useState(false);
  const current = cycleStep(step);
  const currentIndex = CYCLE_STEPS.findIndex((candidate) => candidate.id === current.id);
  const previous = currentIndex > 0 ? CYCLE_STEPS[currentIndex - 1] : undefined;
  const next = currentIndex < CYCLE_STEPS.length - 1 ? CYCLE_STEPS[currentIndex + 1] : undefined;
  // The lessons about this step come from the registry, in curriculum order,
  // so the page and the `LESSON_CYCLE` table can never drift apart.
  const stepLessons = lessons.filter((lesson) =>
    (LESSON_CYCLE[lesson.id] ?? []).includes(current.id),
  );

  // A choice by hand stops the animation at that step.
  function select(id: CycleStepId): void {
    setPlaying(false);
    onStepChange?.(id);
  }

  return (
    <section className="react-cycle">
      <h1>How React updates the page</h1>
      <p className="react-cycle-intro">
        The update cycle has five steps: Trigger, Render, Commit, Paint and Effects. The Timeline
        in every lesson shows four of these steps as lines; Paint has no line.
      </p>

      <ol className="cycle-diagram" aria-label="The five steps of the update cycle">
        {CYCLE_STEPS.map((candidate) => {
          const selected = candidate.id === current.id;
          return (
            <li key={candidate.id}>
              <button
                type="button"
                className="cycle-diagram-step"
                aria-current={selected ? 'step' : undefined}
                onClick={() => select(candidate.id)}
              >
                {candidate.title}
                {selected && <span className="cycle-diagram-here"> (you are here)</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="cycle-diagram-note">
        An effect or an event that sets state starts the cycle again at Trigger.
      </p>

      <CyclePicture
        step={current.id}
        playing={playing}
        onPlayingChange={setPlaying}
        onStepChange={onStepChange}
      />

      <section className="cycle-panel" aria-labelledby="cycle-step-title">
        <h2 id="cycle-step-title">{current.title}</h2>
        <section className="cycle-panel-part">
          <h3>Plain</h3>
          <p>{current.plain}</p>
        </section>
        <section className="cycle-panel-part">
          <h3>Technical</h3>
          <p>{current.technical}</p>
        </section>
        <section className="cycle-panel-part">
          <h3>In the Timeline</h3>
          <p>{current.timeline}</p>
        </section>
        <section className="cycle-panel-part">
          <h3>In the DOM panel</h3>
          <p>{current.dom}</p>
        </section>
        <section className="cycle-panel-part">
          <h3>Usually next</h3>
          <p>{current.next}</p>
        </section>
        <section className="cycle-panel-part">
          <h3>Lessons about this step</h3>
          {stepLessons.length === 0 ? (
            <p>No lesson is about this step yet.</p>
          ) : (
            <ul className="cycle-lessons">
              {stepLessons.map((lesson) => (
                <li key={lesson.id}>
                  <a href={`#/lesson/${lesson.id}`}>
                    {lesson.id}: {lesson.title}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="cycle-nav">
          <button
            type="button"
            disabled={!previous}
            onClick={() => previous && select(previous.id)}
          >
            Previous
          </button>
          <button type="button" disabled={!next} onClick={() => next && select(next.id)}>
            Next
          </button>
        </div>
      </section>

      <section className="react-cycle-try">
        <h2>Try it</h2>
        <ol className="cycle-try-steps">
          <li>Open the Timeline tab and press Pause timeline.</li>
          <li>Click +1 in the demo.</li>
          <li>
            Press Next event and read each line: setState (Trigger), render (Render), commit
            (Commit), cleanup and effect run (Effects); the timer lines are outside the cycle.
          </li>
          <li>Open the DOM tab and click +1 again: only the count text changes.</li>
        </ol>
        <div className="variant-view">
          <div className="variant-code">
            <CodeViewer code={cycleCounterSource} label="Code for the cycle counter demo" />
          </div>
          <div className="variant-demo">
            <DemoLab Demo={CycleCounter} controls={['mount', 'step']} />
          </div>
        </div>
      </section>
    </section>
  );
}
