// Timeline panel: one line per trace-bus event (docs/architecture/engine-spec.md
// sections 7 and 9). Pausing freezes the shown lines: new events wait in a
// queue, "Next event" reveals one and the panel says how many still wait;
// turning pause off shows all. The paused state and the revealed count live in
// DemoLab, so they survive a tab switch (engine-spec section 9).
//
// The list is the only part that scrolls (engine-spec section 9): the actions
// stay above it. It follows the newest line only while the reader is at the
// bottom; after a scroll-up a "Jump to newest" button brings the view back.
// A session can tick for a long time, so the list keeps at most the last
// MAX_LINES lines and says how many older ones it hides.

import { Fragment, useEffect, useRef, useState } from 'react';
import { cycleStep, stepForEvent } from '../engine/cycle';
import type { TraceEvent } from '../lab/bus';
import { labBus } from '../lab/bus';
import { CycleStrip } from './CycleStrip';
import {
  DEV_RERUN_HELP,
  EVENT_KIND_HELP,
  EVENT_KIND_LABELS,
  EVENT_KIND_ORDER,
  lineHelp,
} from './eventHelp';
import { eventText } from './eventText';

// One clock session adds several lines a second; 300 keeps the panel bounded
// without hiding what a learner is looking at right now.
export const MAX_LINES = 300;

function useBusEvents(): TraceEvent[] {
  const [events, setEvents] = useState<TraceEvent[]>(() => labBus.getEvents());
  useEffect(() => labBus.subscribe(() => setEvents(labBus.getEvents())), []);
  return events;
}

export type TimelinePanelProps = {
  paused: boolean;
  // How many events the pause queue has revealed. DemoLab owns it, so leaving
  // the Timeline tab and coming back keeps the same lines shown.
  revealed: number;
  onTogglePause: () => void;
  onNext: () => void;
  onClear: () => void;
};

export function TimelinePanel({
  paused,
  revealed,
  onTogglePause,
  onNext,
  onClear,
}: TimelinePanelProps) {
  const events = useBusEvents();
  const listRef = useRef<HTMLOListElement>(null);
  // Following is on by default; a scroll away from the bottom turns it off.
  const [following, setFollowing] = useState(true);
  // The line the reader selected; its plain-words help shows under the actions.
  const [selectedSeq, setSelectedSeq] = useState<number | null>(null);

  const shown = paused ? Math.min(revealed, events.length) : events.length;
  const waiting = events.length - shown;
  const olderHidden = Math.max(0, shown - MAX_LINES);
  const visibleEvents = events.slice(olderHidden, shown);
  // "Line N" is the position in the visible list, not the event's seq: after
  // Clear or the 300-line cap the two differ, and the reader counts what they
  // can see.
  const selectedLine =
    selectedSeq === null ? -1 : visibleEvents.findIndex((event) => event.seq === selectedSeq);
  const selected = selectedLine >= 0 ? visibleEvents[selectedLine] : undefined;
  // The strip follows the selected line; with no selection it follows the newest
  // line shown (while paused, the last one "Next event" revealed).
  const current = selected ?? visibleEvents[visibleEvents.length - 1] ?? null;
  const selectedStep = selected ? stepForEvent(selected) : null;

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

  return (
    <div className="timeline">
      <div className="timeline-actions">
        <button type="button" aria-pressed={paused} onClick={onTogglePause}>
          Pause timeline
        </button>
        <button type="button" onClick={onNext} disabled={!paused || waiting === 0}>
          Next event
        </button>
        <span className="timeline-waiting">{waiting} waiting</span>
        <span className="timeline-count">
          {events.length} events{paused ? ` (${shown} shown)` : ''}
        </span>
        <button type="button" onClick={onClear}>
          Clear
        </button>
        {!following && events.length > 0 && (
          <button type="button" onClick={jumpToNewest}>
            Jump to newest
          </button>
        )}
      </div>

      <CycleStrip
        events={visibleEvents}
        current={current}
        paused={paused}
        selected={selected !== undefined}
      />

      {paused && (
        <p className="timeline-paused">Timeline paused: the demo keeps running</p>
      )}

      {selected && (
        <p className="timeline-selected-help">
          Line {selectedLine + 1}: {eventText(selected, events)} - means: {lineHelp(selected)}
          {selectedStep && ` Step: ${cycleStep(selectedStep).title}.`}
        </p>
      )}

      <details className="timeline-help">
        <summary>What do these lines mean?</summary>
        <dl className="timeline-help-list">
          {EVENT_KIND_ORDER.map((kind) => (
            <Fragment key={kind}>
              <dt data-event-kind={kind}>{EVENT_KIND_LABELS[kind]}</dt>
              <dd>{EVENT_KIND_HELP[kind]}</dd>
            </Fragment>
          ))}
          <dt>dev-only re-run</dt>
          <dd>{DEV_RERUN_HELP}</dd>
        </dl>
      </details>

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
              <li key={event.seq}>
                <button
                  type="button"
                  aria-pressed={selectedSeq === event.seq}
                  onClick={() => setSelectedSeq(event.seq)}
                >
                  {eventText(event, events)}
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
