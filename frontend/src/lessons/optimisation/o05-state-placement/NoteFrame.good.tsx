// Lesson o05, Good variant: the state lives in the small frame that
// uses it, and the slow chart is handed in from above
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useRef, useState } from '@lab/react';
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

// The note belongs to this frame. Typing renders the frame again, but
// `children` is the same element as before: the page that made it did not
// render. React sees the same element and leaves the chart alone.
function NoteFrame({ children }: { children: ReactNode }) {
  const [note, setNote] = useState('');

  return (
    <div>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <p>{`Your note has ${note.length} characters.`}</p>
      {children}
    </div>
  );
}

export function StateWhereItIsUsed() {
  return (
    <div>
      <h3>Ops Dashboard: the state moved down</h3>
      <p>
        Type a note. The frame renders on every key and the chart does not, with
        no memo anywhere.
      </p>
      <NoteFrame>
        <Chart />
      </NoteFrame>
    </div>
  );
}
