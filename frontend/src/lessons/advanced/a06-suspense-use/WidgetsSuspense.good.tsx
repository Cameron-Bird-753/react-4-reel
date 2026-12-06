// Lesson a06, Good variant: the Ops Dashboard grid whose widgets wait with
// Suspense (docs/architecture/lessons-m15-spec.md section 0 and section a06;
// docs/architecture/lesson-spec.md sections 2 and 5). Each widget group has
// its own <Suspense> boundary, so a slow widget shows only its own fallback
// and the groups that are ready stay on screen. The revenue and latency
// widgets read a cached promise with `use(promise)`, and the insights widget
// is a `lazy` component loaded with a local dynamic import the first time it
// renders. Typed TypeScript: typed props, no `any`.
import { Suspense, lazy, use, useState } from '@lab/react';
import { resetWidgetCache, widgetPromise, WIDGET_PATHS } from './widget-data';
import type { Widget } from './widget-data';

// The lazy widget: its module is fetched only when this component renders.
const LazyInsights = lazy(() => import('./LazyInsights'));

function WidgetCard({ widget }: { widget: Widget }) {
  return (
    <p>{`${widget.title}: ${widget.value} (${widget.note})`}</p>
  );
}

function RevenueWidget() {
  // The cached promise is the same on the retry, so `use` reads its result
  // instead of starting another request.
  const widget = use(widgetPromise(WIDGET_PATHS.revenue));
  return <WidgetCard widget={widget} />;
}

function LatencyWidget() {
  const widget = use(widgetPromise(WIDGET_PATHS.latency, 400));
  return <WidgetCard widget={widget} />;
}

export function WidgetsSuspense() {
  // A fresh demo session starts with a fresh promise cache, like a page load.
  useState(() => {
    resetWidgetCache();
    return 0;
  });

  return (
    <div>
      <h3>Ops Dashboard: widgets that wait without hiding the grid</h3>
      <p>
        Each widget group has its own boundary. The revenue widget appears as
        soon as its cached promise resolves, the slower latency widget keeps its
        own loading line, and the insights widget loads its code on demand. The
        rest of the page never waits for the slowest part.
      </p>

      <section aria-label="Revenue widget">
        <h4>Revenue</h4>
        <Suspense fallback={<p>Loading the revenue widget...</p>}>
          <RevenueWidget />
        </Suspense>
      </section>

      <section aria-label="Latency widget">
        <h4>Latency</h4>
        <Suspense fallback={<p>Loading the latency widget...</p>}>
          <LatencyWidget />
        </Suspense>
      </section>

      <section aria-label="Lazy insights widget">
        <h4>Insights</h4>
        <Suspense fallback={<p>Loading the insights widget code...</p>}>
          <LazyInsights />
        </Suspense>
      </section>
    </div>
  );
}
