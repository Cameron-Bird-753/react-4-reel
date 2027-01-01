// Lesson o01, Bad variant "guess the filter": useMemo around a quick
// filter, because a filter sounds slow
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useMemo, useRef, useState } from '@lab/react';
import { drawChart, timed } from '../slow-work';

const WIDGETS = ['Requests', 'Queue', 'Faults', 'Cache', 'Latency', 'Workers'];

function Label({ text }: { text: string }) {
  const renders = useRef(0);
  renders.current += 1;

  return <p>{`${text}. Label renders: ${renders.current}`}</p>;
}

function Chart({ title }: { title: string }) {
  const renders = useRef(0);
  renders.current += 1;
  // The slow part: this work runs on every render of the chart.
  const chart = timed(drawChart);

  return (
    <section>
      <h4>{title}</h4>
      <svg width="200" height="84" role="img" aria-label={`${title} chart`}>
        {chart.value.map((height, index) => (
          <rect key={index} x={index * 25} y={84 - height} width="18" height={height} fill="currentColor" />
        ))}
      </svg>
      <p>{`Chart renders: ${renders.current}`}</p>
      <p>{`Chart work, measured here: ${chart.cost}`}</p>
    </section>
  );
}

export function GuessTheFilter() {
  const [filter, setFilter] = useState('');

  // bad: this work was never slow. The dependency list is right, but the filter
  // text changes on every key, so the calculation runs on every key anyway.
  const search = useMemo(
    () =>
      timed(() =>
        WIDGETS.filter((widget) => widget.toLowerCase().includes(filter.trim().toLowerCase())),
      ),
    [filter],
  );

  return (
    <div>
      <h3>Ops Dashboard: a guess instead of a measurement</h3>
      <p>
        Somebody guessed that the filter is slow and gave it a useMemo. Type and
        compare the two costs.
      </p>
      <label>
        Filter widgets{' '}
        <input type="search" value={filter} onChange={(event) => setFilter(event.currentTarget.value)} />
      </label>
      <p>{`Found: ${search.value.join(', ') || 'nothing'}`}</p>
      <p>{`Filter work, measured here: ${search.cost}`}</p>
      <Label text="All widgets report once a minute" />
      <Chart title="Requests" />
    </div>
  );
}
