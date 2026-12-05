// Lesson b17, Bad variant 3: the options object is created in render and
// listed in the dependency array. A new object is a new dependency on every
// render, and the effect sets state, so each run schedules the next render: an
// endless loop. A guard stops it after 50 runs so the page stays usable
// (docs/architecture/lessons-m7-spec.md section b17; docs/architecture/
// lesson-spec.md section 5).
import { useEffect, useState } from '@lab/react';

const MAX_RUNS = 50;
const STEP_OPTIONS = [1, 5];

export function ObjectInDepsClock() {
  const [step, setStep] = useState(1);
  const [runs, setRuns] = useState(0);

  // bad: a new object on every render, so Object.is sees a changed dependency
  // every time even though `step` itself did not change.
  const options = { step };

  useEffect(() => {
    // The guard is not part of the bug: it stops the loop so the demo can be
    // read and the test can finish.
    if (runs >= MAX_RUNS) {
      return;
    }
    setRuns((value) => value + 1);
  }, [options]);

  const stopped = runs >= MAX_RUNS;

  return (
    <div>
      <h3>Object in the dependency array</h3>
      <p>{`Effect runs: ${runs}`}</p>
      <p>{`Step: ${step} s`}</p>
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
      {stopped ? (
        <p>{`Stopped after ${MAX_RUNS} runs (endless loop)`}</p>
      ) : (
        <p>The effect keeps re-running: the options object is new every render.</p>
      )}
      <p>
        The dependency is an object built in render, so it is different on every
        render. The effect sets state, which renders again with another new
        object: the loop only stops because this demo counts to {MAX_RUNS}.
      </p>
    </div>
  );
}
