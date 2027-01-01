// Lesson o01, Good variant: each part shows what it costs, so the
// one slow part is known and only that part is memoised
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { memo, useRef, useState } from '@lab/react';
import { drawChart, timed } from '../slow-work';

const WIDGETS = ['Requests', 'Queue', 'Faults', 'Cache', 'Latency', 'Workers'];

// The fix is in the one place that the numbers point at. `title` is a string,
// so memo can skip the chart while the filter is typed.
const Chart = memo(function Chart({ title }: { title: string }) {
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
});

function Label({ text }: { text: string }) {
  const renders = useRef(0);
  renders.current += 1;

  return <p>{`${text}. Label renders: ${renders.current}`}</p>;
}

export function MeasuredDashboard() {
  const [filter, setFilter] = useState('');

  const search = timed(() =>
    WIDGETS.filter((widget) => widget.toLowerCase().includes(filter.trim().toLowerCase())),
  );

  return (
    <div>
      <h3>Ops Dashboard: fix the slow part</h3>
      <p>
        Type in the filter and watch the three costs. Only the chart was slow, so
        only the chart is memoised.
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
