// Timeline panel: one line per trace-bus event (docs/architecture/engine-spec.md
// sections 7 and 9). Step mode queues new events: "Next event" reveals one and
// the panel says how many are still waiting; turning step mode off shows all.

import { useEffect, useState } from 'react';
import type { TraceEvent } from '../lab/bus';
import { labBus } from '../lab/bus';
import { eventText } from './eventText';

function useBusEvents(): TraceEvent[] {
  const [events, setEvents] = useState<TraceEvent[]>(() => labBus.getEvents());
  useEffect(() => labBus.subscribe(() => setEvents(labBus.getEvents())), []);
  return events;
}

export type TimelinePanelProps = { stepMode: boolean };

export function TimelinePanel({ stepMode }: TimelinePanelProps) {
  const events = useBusEvents();
  // How many events the step mode has revealed. Only meaningful while stepMode
  // is on; turning it on shows the events that already happened.
  const [revealed, setRevealed] = useState(0);
  const [stepWasOn, setStepWasOn] = useState(false);

  useEffect(() => {
    if (stepMode && !stepWasOn) {
      setRevealed(events.length);
    }
    setStepWasOn(stepMode);
  }, [stepMode, stepWasOn, events.length]);

  const shown = stepMode ? Math.min(revealed, events.length) : events.length;
  const waiting = events.length - shown;

  function showNext() {
    setRevealed((count) => Math.min(count + 1, events.length));
  }

  function clear() {
    labBus.clear();
    setRevealed(0);
  }

  return (
    <div className="timeline">
      <div className="timeline-actions">
        <button type="button" onClick={showNext} disabled={!stepMode || waiting === 0}>
          Next event
        </button>
        <span className="timeline-waiting">{waiting} waiting</span>
        <button type="button" onClick={clear}>
          Clear
        </button>
      </div>

      {events.length === 0 ? (
        <p className="timeline-empty">No events yet.</p>
      ) : (
        <ol className="timeline-lines" aria-label="Timeline events">
          {events.slice(0, shown).map((event) => (
            <li key={event.seq}>{eventText(event)}</li>
          ))}
        </ol>
      )}
    </div>
  );
}
