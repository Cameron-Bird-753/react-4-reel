// Lesson b17, Good variant: a clock whose interval effect lists the step it
// uses in its dependency array, so a step change restarts the interval with the
// new value. The settings object lives inside the effect, not in the deps, so
// it is not a new dependency on every render (docs/architecture/
// lessons-m7-spec.md section b17; docs/architecture/lesson-spec.md sections 2
// and 5). Typed TypeScript: typed props, no `any`.
import { useEffect, useState } from '@lab/react';

const STEP_OPTIONS = [1, 5];

export function StepClock() {
  const [step, setStep] = useState(1);
  const [seconds, setSeconds] = useState(0);
  // How many times the effect below has run; shown so the learner can watch it
  // stay still while the clock ticks.
  const [runs, setRuns] = useState(0);

  useEffect(() => {
    // A fresh object every run, but created inside the effect: it is not a
    // dependency, so it cannot re-run the effect on every render.
    const settings = { step };
    setRuns((value) => value + 1);

    const handle = setInterval(() => {
      setSeconds((value) => value + settings.step);
    }, settings.step * 1000);

    return () => clearInterval(handle);
    // `step` is the only value from outside the effect that it reads.
  }, [step]);

  return (
    <div>
      <h3>Step clock</h3>
      <p>{`Clock: ${seconds} s`}</p>
      <p>{`Effect runs: ${runs}`}</p>
      <label>
        Tick every
        <select
          value={step}
          onChange={(event) => setStep(Number(event.currentTarget.value))}
        >
          {STEP_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option} s
            </option>
          ))}
        </select>
      </label>
      <p>
        The effect lists <code>step</code> in its dependency array, so the
        interval is replaced only when the step changes. The run count stays the
        same while the clock ticks.
      </p>
    </div>
  );
}
