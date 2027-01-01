// Lesson o05, Bad variant "memo with children": a memo panel gets JSX
// children, and those are new objects on each render
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { memo, useRef, useState } from '@lab/react';
import type { ReactNode } from 'react';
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

// bad: memo compares children too. <Chart /> in the page below makes a new
// element object on every render, so the props are never the same.
const Panel = memo(function Panel({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
});

export function MemoWithChildren() {
  // bad: only the input needs note, but it lives at the top. Every key renders
  // everything below this line.
  const [note, setNote] = useState('');

  return (
    <div>
      <h3>Ops Dashboard: memo around children</h3>
      <p>
        Somebody put the chart in a memo panel. Type a note and see whether it
        helped.
      </p>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <p>{`Your note has ${note.length} characters.`}</p>
      <Panel>
        <Chart />
      </Panel>
    </div>
  );
}
