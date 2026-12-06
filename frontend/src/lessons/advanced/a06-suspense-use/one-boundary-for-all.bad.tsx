// Lesson a06, Bad variant "one boundary for all": every widget sits inside a
// single <Suspense> boundary (docs/architecture/lessons-m15-spec.md section 0
// and section a06; docs/architecture/lesson-spec.md sections 2 and 5). The
// widgets themselves read cached promises correctly; the mistake is the
// boundary placement, so one slow widget replaces the whole grid with the
// page-wide fallback until the slowest request resolves. Typed TypeScript:
// typed props, no `any`.
import { Suspense, use, useState } from '@lab/react';
import { resetWidgetCache, widgetPromise, WIDGET_PATHS } from './widget-data';
import type { Widget } from './widget-data';

function WidgetCard({ widget }: { widget: Widget }) {
  return <p>{`${widget.title}: ${widget.value} (${widget.note})`}</p>;
}

function RevenueWidget() {
  const widget = use(widgetPromise(WIDGET_PATHS.revenue));
  return <WidgetCard widget={widget} />;
}

function LatencyWidget() {
  const widget = use(widgetPromise(WIDGET_PATHS.latency, 400));
  return <WidgetCard widget={widget} />;
}

export function OneBoundaryForAll() {
  useState(() => {
    resetWidgetCache();
    return 0;
  });

  return (
    <div>
      <h3>Ops Dashboard: one Suspense boundary for the whole grid</h3>
      <p>
        Switch to this variant and watch the grid: the fast revenue widget is
        ready long before the slow latency widget, but nothing appears until the
        slowest request has arrived. A single boundary treats the two widgets as
        one unit.
      </p>

      <Suspense fallback={<p>Loading the whole dashboard...</p>}>
        <section aria-label="Revenue widget">
          <h4>Revenue</h4>
          <RevenueWidget />
        </section>
        <section aria-label="Latency widget">
          <h4>Latency</h4>
          <LatencyWidget />
        </section>
      </Suspense>

      <p>
        Why: a boundary shows its fallback for every child it wraps, so the
        slowest child decides when the whole group appears. One boundary per
        widget group keeps the ready widgets on screen and limits the wait to
        the group that is actually slow.
      </p>
    </div>
  );
}
