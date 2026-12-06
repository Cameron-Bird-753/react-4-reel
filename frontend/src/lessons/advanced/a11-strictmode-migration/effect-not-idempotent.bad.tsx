// Lesson a11, Bad variant: an analytics effect that is not idempotent
// (docs/architecture/lessons-m16-spec.md section 0 and section a11). The
// effect sends the page-view event on every setup and keeps no record of what
// it already sent. In development StrictMode runs setup, cleanup and setup
// again, so the analytics log shows two sends of the same page view. In
// production the effect runs once, which is why the bug only shows up in
// development.
//
// Typed TypeScript: typed state and no `any`.
import { useEffect, useState } from '@lab/react';

type SentEvent = {
  id: string;
  name: string;
};

export function EffectNotIdempotent() {
  const [events, setEvents] = useState<SentEvent[]>([]);
  const [setups, setSetups] = useState(0);

  useEffect(() => {
    setSetups((count) => count + 1);
    // The bug: no idempotency key and no record of earlier sends. Every run
    // appends another copy of the same page view.
    setEvents((current) => [
      ...current,
      {
        id: `dashboard-opened-${current.length + 1}`,
        name: 'dashboard-opened',
      },
    ]);
  }, []);

  return (
    <div>
      <h3>Ops Dashboard: analytics sent twice in development</h3>
      <p>
        This effect sends a page-view event every time it runs and never checks
        whether it already sent that event. With StrictMode on, React runs the
        setup twice in development, so the log below holds two sends of the
        same page view. Turn StrictMode off and the effect runs once: the
        production build hides the bug instead of fixing it.
      </p>

      <p>Effect setups: {setups}</p>
      <p>Analytics events sent: {events.length}</p>

      <ol aria-label="Analytics event log">
        {events.map((event) => (
          <li key={event.id}>
            {event.name} (id {event.id})
          </li>
        ))}
      </ol>

      <p>
        Wrong result: one page view, two analytics events. The demo has no
        cleanup, so it also never removes the listener a real client would add.
      </p>
    </div>
  );
}
