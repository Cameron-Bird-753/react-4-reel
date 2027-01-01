// Lesson a10, Bad variant: the parent reaches into the chart's DOM node
// (docs/architecture/lessons-m16-spec.md section 0 and section a10). The chart
// accepts a ref to its DOM node as a plain prop, and the parent uses that node
// to rewrite the heading by hand. React keeps its own record of the heading
// from the last render, so when the chart next renders a different heading it
// writes its own text back and the parent's edit is gone. This is the b11
// mistake again, reached through a ref.
//
// Typed TypeScript: typed props and refs, no `any`.
import { useRef, useState } from '@lab/react';
import type { Ref } from 'react';

const DEFAULT_POINTS = [4, 7, 3, 9];
const MAX_LOG_LINES = 4;

type ChartPanelProps = {
  ref?: Ref<HTMLDivElement>;
};

// The chart draws its own heading from state. The parent gets the section's
// DOM node through the ref, which is where the trouble starts.
function ChartPanel({ ref }: ChartPanelProps) {
  const [points, setPoints] = useState<number[]>(DEFAULT_POINTS);

  return (
    <section
      ref={ref}
      data-testid="dom-chart-panel"
      style={{ border: '1px solid #888', borderRadius: '0.375rem', padding: '0.5rem' }}
    >
      <h4>{`Chart: ${points.length} points`}</h4>
      <ul aria-label="Chart bars" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {points.map((value, index) => (
          <li key={`${index}:${value}`}>
            <span aria-hidden="true">{'#'.repeat(value)}</span> {value}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setPoints((current) => [...current, 10])}>
        Add point
      </button>
    </section>
  );
}

export function ExposedDomNode() {
  const panelRef = useRef<HTMLDivElement>(null);
  const [log, setLog] = useState<string[]>([]);

  function addLog(line: string) {
    setLog((current) => [...current.slice(-(MAX_LOG_LINES - 1)), line]);
  }

  // The bug: the parent owns a DOM node it does not render and writes into it
  // by hand. React never learns about this edit.
  function resetFromParent() {
    const heading = panelRef.current?.querySelector('h4');
    if (!heading) {
      return;
    }
    heading.textContent = 'Chart: reset by the parent';
    addLog('The parent wrote "Chart: reset by the parent" into the chart heading by hand.');
  }

  return (
    <div>
      <h3>Ops Dashboard: the parent rewrites the chart&apos;s DOM</h3>
      <p>
        The parent only needs to reset the chart, so it takes the chart&apos;s
        DOM node and rewrites its heading. The screen changes, until the chart
        next renders a new point count and React writes its own text back: the parent
        edited a node React still believes it owns.
      </p>

      <ChartPanel ref={panelRef} />

      <button type="button" onClick={resetFromParent} style={{ marginTop: '0.5rem' }}>
        Reset chart from the parent
      </button>
      <p>
        Now click &quot;Add point&quot; in the chart: React renders the heading
        again and the hand-written text disappears.
      </p>

      <ol aria-label="DOM edit log">
        {log.map((line, index) => (
          <li key={`${index}:${line}`}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
