// Lesson a12, Bad variant: the dashboard with eight seeded bugs
// (docs/architecture/lessons-m16-spec.md section 0 and section a12). The
// capstone learner reviews one small app and finds the mistakes the advanced
// track taught, one per lesson:
//   1. memo rows receive new props on every render (a02)
//   2. the filter rebuilds the grid during the keystroke (a05)
//   3. a new promise is created in render, guarded after ten requests (a06)
//   4. an optimistic name is never rolled back (a07)
//   5. each feed widget copies the store in an effect (a08)
//   6. the settings overlay is a div with no dialog semantics (a09)
//   7. two field copies share the id "widget-name" (a10)
//   8. the analytics effect is not idempotent (a11)
// The bugs are visible on screen without crashing the page; the promise loop
// stops itself with a visible message, and the burst shows two feed values at
// once. The analyzer labels are the review comments a learner would write.
//
// Typed TypeScript: typed props and state, no `any`.
import {
  Suspense,
  memo,
  use,
  useEffect,
  useRef,
  useState,
} from '@lab/react';
import type { CSSProperties, SubmitEvent } from 'react';
import { fakeApi, fakeSocket } from '../../../lab/services';

type Widget = {
  id: string;
  name: string;
  value: string;
};

const WIDGETS: Widget[] = [
  { id: 'w1', name: 'Requests', value: '128 per minute' },
  { id: 'w2', name: 'Queue', value: '42 jobs' },
  { id: 'w3', name: 'Faults', value: '4 per hour' },
  { id: 'w4', name: 'Cache', value: '91% hit rate' },
  { id: 'w5', name: 'Latency', value: '180 ms' },
  { id: 'w6', name: 'Workers', value: '6 online' },
  { id: 'w7', name: 'Alerts', value: '2 open' },
  { id: 'w8', name: 'Throughput', value: '64 events/s' },
];

const SETTINGS_PATH = '/dashboard/settings/widget-name';
const STARTING_NAME = 'Ops grid';
const LIVE_ROOM = 'ops-dashboard-live';
const LIVE_INTERVAL_MS = 4000;
const SLOW_COPY_MS = 80;

// ---- Bug 1 (a02) and bug 2 (a05): the grid --------------------------------

type BuggyRowProps = {
  widget: Widget;
  selected: boolean;
  onSelect: (id: string) => void;
  // The bug: a new style object is passed on every parent render, so memo
  // compares two different references and cannot skip the row.
  style: CSSProperties;
};

const BuggyRow = memo(function BuggyRow({ widget, selected, onSelect, style }: BuggyRowProps) {
  const renders = useRef(0);
  renders.current += 1;

  return (
    <li style={style}>
      <h4 style={{ margin: '0 0 0.25rem' }}>{widget.name}</h4>
      <p style={{ margin: '0 0 0.25rem' }}>{widget.value}</p>
      {/* The bug: a new handler on every parent render, too. */}
      <button type="button" aria-pressed={selected} onClick={() => onSelect(widget.id)}>
        {selected ? `Clear ${widget.name}` : `Select ${widget.name}`}
      </button>
      <p style={{ margin: '0.25rem 0 0' }}>{`${widget.name} renders: ${renders.current}`}</p>
    </li>
  );
});

// ---- Bug 5 (a08): the live feed copied into each widget ---------------------

type FeedValue = {
  reading: number;
  step: number;
};

type BuggyFeedStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => FeedValue;
  bump: () => void;
  connect: () => () => void;
};

function createBuggyFeedStore(initialReading = 12): BuggyFeedStore {
  let snapshot: FeedValue = { reading: initialReading, step: 0 };
  const listeners = new Set<() => void>();

  function bump(): void {
    snapshot = { reading: snapshot.reading + 1, step: snapshot.step + 1 };
    for (const listener of [...listeners]) {
      listener();
    }
  }

  return {
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot(): FeedValue {
      return snapshot;
    },
    bump,
    connect(): () => void {
      const socket = fakeSocket(LIVE_ROOM, { intervalMs: LIVE_INTERVAL_MS });
      return socket.subscribe(() => {
        bump();
      });
    },
  };
}

type BuggyFeedWidgetProps = {
  store: BuggyFeedStore;
  label: string;
  copyDelayMs: number;
};

function BuggyFeedWidget({ store, label, copyDelayMs }: BuggyFeedWidgetProps) {
  // The bug: the widget keeps its own copy of the store value, written after
  // the commit, instead of reading the store during render.
  const [reading, setReading] = useState(() => store.getSnapshot().reading);

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const unsubscribe = store.subscribe(() => {
      const next = store.getSnapshot().reading;
      if (copyDelayMs === 0) {
        setReading(next);
        return;
      }
      const timer = setTimeout(() => {
        timers.delete(timer);
        setReading(next);
      }, copyDelayMs);
      timers.add(timer);
    });

    return () => {
      unsubscribe();
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, [store, copyDelayMs]);

  return <p>{`${label} feed: ${reading}`}</p>;
}

// ---- Bug 3 (a06): a new promise in render, guarded -------------------------

type Revenue = {
  id: string;
  title: string;
  value: number;
  note: string;
};

const MAX_REQUESTS = 10;
const REQUEST_DELAY_MS = 15;
const REVENUE_FIXTURE: Revenue = {
  id: 'revenue',
  title: 'Revenue',
  value: 42,
  note: 'index points, up 8% this week',
};

// Module level, because the component never commits while it suspends: a ref
// or state inside it would be thrown away on every attempt. The demo resets
// the guard when it mounts (section 0 "Guards").
let requests = 0;
let stopped = false;
const STOPPED_PROMISE: Promise<Revenue> = Promise.resolve({
  ...REVENUE_FIXTURE,
  title: 'Stopped',
  note: 'the guard stopped the loop',
});

function resetGuard(): void {
  requests = 0;
  stopped = false;
}

// The bug: every call returns a fresh promise, so every retry starts the
// request again. Once the guard is spent, a stable resolved promise lets the
// component commit and show what happened.
function nextRevenuePromise(): Promise<Revenue> {
  if (stopped) {
    return STOPPED_PROMISE;
  }
  if (requests >= MAX_REQUESTS) {
    stopped = true;
    return STOPPED_PROMISE;
  }
  requests += 1;
  return fakeApi(
    '/widgets/revenue',
    { delayMs: REQUEST_DELAY_MS, failRate: 0 },
    { '/widgets/revenue': REVENUE_FIXTURE },
  );
}

const RevenueWidget = memo(function RevenueWidget() {
  const revenue = use(nextRevenuePromise());

  if (stopped) {
    return (
      <div>
        <p>{`Stopped after ${MAX_REQUESTS} requests: each retry created a new promise and started the request again, so the widget never got a stable result.`}</p>
        <p>{`Requests started: ${requests}`}</p>
      </div>
    );
  }

  return <p>{`${revenue.title}: ${revenue.value} (${revenue.note})`}</p>;
});

// ---- Bugs 6 (a09), 7 (a10) and 4 (a07): the settings overlay --------------

type BuggyFieldCopyProps = {
  copy: string;
};

function BuggyFieldCopy({ copy }: BuggyFieldCopyProps) {
  return (
    <div style={{ marginBottom: '0.5rem' }}>
      {/* The bug: both copies hard-code the same ids. */}
      <label htmlFor="widget-name">{`Name (copy ${copy})`}</label>
      <input id="widget-name" defaultValue={`Widget ${copy}`} />
      <p id="widget-name-hint" style={{ margin: '0.25rem 0 0' }}>
        The name shown in the dashboard header.
      </p>
    </div>
  );
}

// ---- The app ----------------------------------------------------------------

export function SeededDashboardBugs() {
  // A new demo session starts the promise guard from zero (section 0).
  useState(() => {
    resetGuard();
    return 0;
  });

  // Bug 8 (a11): the analytics effect sends on every setup and keeps no
  // record, so StrictMode's second setup sends the page view again.
  const [analyticsEvents, setAnalyticsEvents] = useState<string[]>([]);
  useEffect(() => {
    setAnalyticsEvents((current) => [
      ...current,
      `dashboard-opened-${current.length + 1}`,
    ]);
  }, []);

  // Bugs 1 and 2: the grid is built synchronously during the keystroke and the
  // memoised rows still get new props.
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const renders = useRef(0);
  renders.current += 1;
  const visibleWidgets = WIDGETS.filter((widget) =>
    `${widget.id} ${widget.name}`.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  // Bug 5: one store per session, but the widgets copy it in effects.
  const [feedStore] = useState(() => createBuggyFeedStore());
  useEffect(() => feedStore.connect(), [feedStore]);

  // Bug 4: the optimistic name is never rolled back.
  const [name, setName] = useState(STARTING_NAME);
  const [draftName, setDraftName] = useState(STARTING_NAME);
  const [rejectSave, setRejectSave] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');

  async function handleSave(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = draftName.trim() || STARTING_NAME;

    // The optimistic update.
    setName(nextName);
    setSaveStatus('saving');

    try {
      const saved = await fakeApi(
        SETTINGS_PATH,
        { failRate: rejectSave ? 1 : 0 },
        { [SETTINGS_PATH]: { name: nextName } },
      );
      setName(saved.name);
      setSaveStatus('saved');
    } catch {
      // The bug: the catch block never restores the last saved name.
      setSaveStatus('failed');
    }
  }

  // Bugs 6 and 7: a dialog-shaped overlay with no semantics and shared ids.
  const [overlayOpen, setOverlayOpen] = useState(false);

  return (
    <div>
      <h3>Ops Dashboard: eight seeded bugs to review</h3>
      <p>
        This is the dashboard the capstone reviews. It looks plausible and does
        not crash; eight mistakes are waiting in it. Work through the seven
        troubleshooting steps, write the review comment for each symptom, and
        give each one a severity. The list below is the review checklist, not
        the answer.
      </p>

      <section aria-label="Seeded bugs">
        <h4 style={{ margin: '0 0 0.25rem' }}>What to review</h4>
        <ol>
          <li>Do the memoised widget rows really skip a render? (Performance)</li>
          <li>Does typing wait for the grid to rebuild? (Performance)</li>
          <li>Does the revenue widget ask for data during render? (Async and data)</li>
          <li>Does a rejected save put the old name back? (Async and data)</li>
          <li>Do both feed widgets show the same store value in one commit? (State and ownership)</li>
          <li>Does the settings overlay behave like a dialog? (Accessibility)</li>
          <li>Do the two name fields have unique ids? (Accessibility)</li>
          <li>Does the analytics effect survive a StrictMode double run? (Effects and cleanup)</li>
        </ol>
      </section>

      <p>{`Widget name: ${name}`}</p>

      <section aria-label="Widget grid">
        <label>
          Filter widgets
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.currentTarget.value)}
          />
        </label>
        <p>{`Showing ${visibleWidgets.length} of ${WIDGETS.length} widgets.`}</p>
        <p>{`Grid renders: ${renders.current}`}</p>
        <p>
          Bug: the whole grid is rebuilt during this render, before the input
          text can commit, and every row receives a new style object and a new
          handler.
        </p>
        <ul aria-label="Widget list" style={{ listStyle: 'none', padding: 0 }}>
          {visibleWidgets.map((widget) => (
            <BuggyRow
              key={widget.id}
              widget={widget}
              selected={widget.id === selectedId}
              style={{
                borderLeft:
                  widget.id === selectedId ? '4px solid #b45309' : '4px solid transparent',
                paddingLeft: '0.5rem',
              }}
              onSelect={(id) => setSelectedId(id)}
            />
          ))}
        </ul>
      </section>

      <section aria-label="Live feed">
        <h4 style={{ margin: '0 0 0.25rem' }}>Live feed</h4>
        <p>
          The two widgets below copy the store into their own state in an
          effect. Send a burst: the north widget follows at once, the south
          widget waits for its slow chart, so one commit can show two values.
        </p>
        <button
          type="button"
          onClick={() => {
            feedStore.bump();
            feedStore.bump();
            feedStore.bump();
          }}
        >
          Send a burst of feed updates
        </button>
        <BuggyFeedWidget store={feedStore} label="North" copyDelayMs={0} />
        <BuggyFeedWidget store={feedStore} label="South" copyDelayMs={SLOW_COPY_MS} />
      </section>

      <section aria-label="Revenue widget">
        <p>
          This widget asks for its data during render: every retry creates a
          new promise, so the request starts again until the guard stops it.
        </p>
        <Suspense fallback={<p>Loading the revenue widget...</p>}>
          <RevenueWidget />
        </Suspense>
      </section>

      <section aria-label="Analytics">
        <p>{`Analytics events sent: ${analyticsEvents.length}`}</p>
      </section>

      <button type="button" onClick={() => setOverlayOpen(true)}>
        Open widget settings
      </button>

      {overlayOpen ? (
        <div
          data-testid="plain-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(15, 23, 42, 0.45)',
          }}
        >
          <div
            data-testid="plain-panel"
            style={{
              width: 'min(26rem, 90vw)',
              padding: '1rem',
              borderRadius: '0.5rem',
              background: '#fff',
              color: '#111',
            }}
          >
            <p style={{ margin: '0 0 0.5rem' }}>
              <strong>Widget settings</strong>
            </p>
            <p>
              This panel is a div: no role, no aria-modal, no accessible name
              and no focus handling.
            </p>
            <BuggyFieldCopy copy="A" />
            <BuggyFieldCopy copy="B" />

            <label>
              <input
                type="checkbox"
                checked={rejectSave}
                onChange={(event) => setRejectSave(event.currentTarget.checked)}
              />
              Server rejects the save
            </label>

            <form onSubmit={handleSave}>
              <label>
                New widget name
                <input
                  value={draftName}
                  onChange={(event) => setDraftName(event.currentTarget.value)}
                />
              </label>
              <button type="submit" disabled={saveStatus === 'saving'}>
                {saveStatus === 'saving' ? 'Saving...' : 'Save name'}
              </button>
            </form>

            {saveStatus === 'saved' ? <p>{`Saved as "${name}".`}</p> : null}
            {saveStatus === 'failed' ? (
              <p role="alert">
                {`The server rejected "${name}", but the name stayed.`}
              </p>
            ) : null}

            <button type="button" onClick={() => setOverlayOpen(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
