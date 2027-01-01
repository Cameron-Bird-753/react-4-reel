// Lesson a10, Good variant: one id per field, one method per chart
// (docs/architecture/lessons-m16-spec.md section 0 and section a10;
// docs/architecture/lesson-spec.md sections 2 and 5). Two copies of the same
// widget field are on screen, so the labels cannot share a fixed id: each copy
// calls useId and builds its label, input and hint ids from that value, and
// clicking a label focuses that copy's input. The ChartPanel hides its DOM
// from the parent and exposes only reset() through useImperativeHandle; in
// React 19 the parent passes `ref` as a plain prop, with no forwardRef.
//
// Typed TypeScript: typed props and refs, no `any`.
import { useId, useImperativeHandle, useRef, useState } from '@lab/react';
import type { Ref } from 'react';

const DEFAULT_POINTS = [4, 7, 3, 9];

export type ChartHandle = {
  reset: () => void;
};

type WidgetFieldProps = {
  label: string;
  hint: string;
};

// One widget field. useId gives every copy of this component a stable id that
// is unique in this React app, so label htmlFor, input id and the hint id agree
// inside a copy and differ between copies.
function WidgetField({ label, hint }: WidgetFieldProps) {
  const id = useId();
  const inputId = `${id}-input`;
  const hintId = `${id}-hint`;

  return (
    <div style={{ marginBottom: '0.5rem' }}>
      <label htmlFor={inputId}>{label}</label>
      <input id={inputId} aria-describedby={hintId} defaultValue="" />
      <p id={hintId} style={{ margin: '0.125rem 0' }}>
        {hint}
      </p>
    </div>
  );
}

type ChartPanelProps = {
  label: string;
  // React 19: a function component receives `ref` as a regular prop.
  ref?: Ref<ChartHandle>;
};

// The chart owns its series. The parent does not get the DOM node; reset() is
// the only operation the handle exposes.
function ChartPanel({ label, ref }: ChartPanelProps) {
  const [points, setPoints] = useState<number[]>(DEFAULT_POINTS);

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        setPoints(DEFAULT_POINTS);
      },
    }),
    [],
  );

  return (
    <section
      aria-label={label}
      data-testid="chart-panel"
      style={{ border: '1px solid #888', borderRadius: '0.375rem', padding: '0.5rem' }}
    >
      <h4 style={{ margin: '0 0 0.25rem' }}>{`${label}: ${points.length} points`}</h4>
      <ul aria-label={`${label} bars`} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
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

export function FieldGroupDemo() {
  const chartRef = useRef<ChartHandle>(null);
  const [resetCalls, setResetCalls] = useState(0);

  function resetChart() {
    chartRef.current?.reset();
    setResetCalls((current) => current + 1);
  }

  return (
    <div>
      <h3>Ops Dashboard: a unique id per field, a method per chart</h3>
      <p>
        The same widget field is on screen twice. Each copy gets its own id from
        useId, so every label focuses its own input. The chart exposes reset()
        through a handle; the parent passes a ref as a plain prop and never
        touches the chart&apos;s DOM.
      </p>

      <div
        className="widget-fields"
        style={{ border: '1px solid #888', borderRadius: '0.375rem', padding: '0.5rem' }}
      >
        <WidgetField label="Widget title" hint="Shown above the chart." />
        <WidgetField label="Widget owner" hint="The person who looks after it." />
      </div>

      <div style={{ marginTop: '0.5rem' }}>
        <ChartPanel ref={chartRef} label="Requests" />
      </div>

      <button type="button" onClick={resetChart} style={{ marginTop: '0.5rem' }}>
        Reset chart from the parent
      </button>
      <p>Parent reset calls: {resetCalls}</p>
    </div>
  );
}
