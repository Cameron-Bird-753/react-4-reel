// The module behind the `lazy` widget of lesson a06 (docs/architecture/
// lessons-m15-spec.md section a06: "a `lazy` widget loads on demand (a local
// dynamic import of a module in the lesson folder)"). The Good demo imports
// this file with `lazy(() => import('./LazyInsights'))`, so the module is
// loaded the first time the widget is rendered, not when the lesson page
// loads. It is deliberately small and static: the lesson is about when the
// code arrives, not about what it computes.
export default function LazyInsights() {
  return (
    <div>
      <p>Insights widget, loaded on demand: cache hit rate 91%.</p>
      <p>Its code arrived after the page was already on screen.</p>
    </div>
  );
}
