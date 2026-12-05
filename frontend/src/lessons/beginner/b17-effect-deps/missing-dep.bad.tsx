// Lesson b17, Bad variant 2: the effect reads `step` but lists it nowhere, so
// the interval keeps the value from the first render. Choosing 5 s leaves the
// interval at 1 s and adding 1; a plain comment names the lint rule that would
// flag the missing dependency (docs/architecture/lessons-m7-spec.md section
// b17; docs/architecture/lesson-spec.md section 5).
import { useEffect, useState } from '@lab/react';

const STEP_OPTIONS = [1, 5];

export function MissingDepClock() {
  const [step, setStep] = useState(1);
  const [seconds, setSeconds] = useState(0);
  // What the running interval actually adds, so the stale value is visible.
  const [lastAdd, setLastAdd] = useState(1);

  useEffect(() => {
    // bad: the effect reads `step` but the dependency array is empty, so the
    // interval and its callback keep the first render's value. The
    // `exhaustive-deps` lint rule would flag this; the rule is off for
    // `*.bad.tsx` files, so there is no disable comment here.
    const handle = setInterval(() => {
      setSeconds((value) => value + step);
      setLastAdd(step);
    }, step * 1000);

    return () => clearInterval(handle);
  }, []);

  return (
    <div>
      <h3>Missing dependency</h3>
      <p>{`Clock: ${seconds} s`}</p>
      <p>{`Tick every: ${step} s`}</p>
      <p>{`Effect still adds: ${lastAdd} s`}</p>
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
        The effect uses the step, but the empty dependency array tells React it
        never needs to run again. The interval keeps the old step, so the clock
        still adds 1 second per tick.
      </p>
    </div>
  );
}
