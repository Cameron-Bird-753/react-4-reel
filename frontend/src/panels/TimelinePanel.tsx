// Timeline panel: one line per trace-bus event (docs/architecture/engine-spec.md
// sections 7 and 9). Step mode queues new events: "Next event" reveals one and
// the panel says how many are still waiting; turning step mode off shows all.
//
// The list is the only part that scrolls (engine-spec section 9): the actions
// stay above it. It follows the newest line only while the reader is at the
// bottom; after a scroll-up a "Jump to newest" button brings the view back.
// A session can tick for a long time, so the list keeps at most the last
// MAX_LINES lines and says how many older ones it hides.

import { useEffect, useRef, useState } from 'react';
import type { TraceEvent } from '../lab/bus';
import { labBus } from '../lab/bus';
import { eventText } from './eventText';

// One clock session adds several lines a second; 300 keeps the panel bounded
// without hiding what a learner is looking at right now.
export const MAX_LINES = 300;

function useBusEvents(): TraceEvent[] {
  const [events, setEvents] = useState<TraceEvent[]>(() => labBus.getEvents());
  useEffect(() => labBus.subscribe(() => setEvents(labBus.getEvents())), []);
  return events;
}

export type TimelinePanelProps = { stepMode: boolean };

export function TimelinePanel({ stepMode }: TimelinePanelProps) {
  const events = useBusEvents();
  const listRef = useRef<HTMLOListElement>(null);
  // Following is on by default; a scroll away from the bottom turns it off.
  const [following, setFollowing] = useState(true);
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
  const olderHidden = Math.max(0, shown - MAX_LINES);
  const visibleEvents = events.slice(olderHidden, shown);

  // Follow the newest line only while the reader has not scrolled away.
  useEffect(() => {
    if (!following) {
      return;
    }
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [following, shown, olderHidden]);

  function atBottom(list: HTMLOListElement): boolean {
    // The 1 px tolerance absorbs sub-pixel rounding in a real browser.
    return list.scrollHeight - list.scrollTop - list.clientHeight <= 1;
  }

  function onScroll() {
    const list = listRef.current;
    if (list) {
      setFollowing(atBottom(list));
    }
  }

  function jumpToNewest() {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
    setFollowing(true);
  }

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
        <span className="timeline-count">{events.length} events</span>
        <button type="button" onClick={clear}>
          Clear
        </button>
        {!following && events.length > 0 && (
          <button type="button" onClick={jumpToNewest}>
            Jump to newest
          </button>
        )}
      </div>

      {events.length === 0 ? (
        <p className="timeline-empty">No events yet.</p>
      ) : (
        <>
          {olderHidden > 0 && (
            <p className="timeline-hidden">{olderHidden} older lines hidden</p>
          )}
          <ol
            ref={listRef}
            className="timeline-lines"
            aria-label="Timeline events"
            onScroll={onScroll}
          >
            {visibleEvents.map((event) => (
              <li key={event.seq}>{eventText(event)}</li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
