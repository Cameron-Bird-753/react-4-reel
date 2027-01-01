// Lesson o05, Bad variant "state at the top": the note lives in the
// page, so each key renders the whole page
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useRef, useState } from '@lab/react';
import { drawChart, timed } from '../slow-work';

// Slow on purpose, and without memo in all three variants.
function Chart() {
  const renders = useRef(0);
  renders.current += 1;
  const chart = timed(drawChart);

  return (
    <section>
      <svg width="200" height="84" role="img" aria-label="Requests chart">
        {chart.value.map((height, index) => (
          <rect key={index} x={index * 25} y={84 - height} width="18" height={height} fill="currentColor" />
        ))}
      </svg>
      <p>{`Chart renders: ${renders.current}`}</p>
      <p>{`Chart work, measured here: ${chart.cost}`}</p>
    </section>
  );
}

export function StateAtTheTop() {
  // bad: only the input needs note, but it lives at the top. Every key renders
  // everything below this line.
  const [note, setNote] = useState('');

  return (
    <div>
      <h3>Ops Dashboard: the state is too high</h3>
      <p>
        Type a note and watch the chart, which has nothing to do with it.
      </p>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <p>{`Your note has ${note.length} characters.`}</p>
      <Chart />
    </div>
  );
}
