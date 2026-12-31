// Lesson a12, Good variant: the Ops Dashboard lab app after the review
// (docs/architecture/lessons-m16-spec.md section 0 and section a12;
// docs/architecture/lesson-spec.md sections 2 and 5). This is the small
// dashboard the capstone reviews: a widget grid whose rows are memoised with
// stable props, a filter that keeps the input responsive with useDeferredValue,
// a live feed read through useSyncExternalStore, an idempotent analytics effect
// under StrictMode, and a settings dialog with real dialog semantics, focus
// handling and unique ids from useId. The settings save also rolls back when
// the server rejects it.
//
// Typed TypeScript: typed props and state, no `any`.
import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from '@lab/react';
import type { KeyboardEvent, MouseEvent, SubmitEvent } from 'react';
import { createPortal } from 'react-dom';
import { fakeApi, fakeSocket } from '../../../lab/services';
import type { SocketMessage } from '../../../lab/services';

type Widget = {
  id: string;
  name: string;
  value: string;
};

// Module-level data: the same objects on every render, so a memoised row sees
// the same `widget` prop until the data really changes.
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

const ANALYTICS_EVENT_ID = 'dashboard-opened';
const LIVE_ROOM = 'ops-dashboard-live';
// Long enough that a test does not wait for a feed tick; the cleanup clears it.
const LIVE_INTERVAL_MS = 4000;
const MAX_FEED_MESSAGES = 3;
const SETTINGS_PATH = '/dashboard/settings/widget-name';
const STARTING_NAME = 'Ops grid';
const FOCUSABLE = 'button, input, select, textarea, [href]';

type FeedSnapshot = {
  messages: SocketMessage[];
  step: number;
};

type FeedStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => FeedSnapshot;
  connect: () => () => void;
};

// A tiny external store: the snapshot is replaced, never mutated, so
// useSyncExternalStore can tell an update from an unchanged read.
function createFeedStore(): FeedStore {
  let snapshot: FeedSnapshot = { messages: [], step: 0 };
  const listeners = new Set<() => void>();

  function publish(next: FeedSnapshot): void {
    snapshot = next;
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
    getSnapshot(): FeedSnapshot {
      return snapshot;
    },
    connect(): () => void {
      const socket = fakeSocket(LIVE_ROOM, { intervalMs: LIVE_INTERVAL_MS });
      return socket.subscribe((message) => {
        publish({
          messages: [...snapshot.messages.slice(-(MAX_FEED_MESSAGES - 1)), message],
          step: snapshot.step + 1,
        });
      });
    },
  };
}

type WidgetRowProps = {
  widget: Widget;
  selected: boolean;
  onSelect: (id: string) => void;
};

// memo only helps when the props keep their identity: `widget` comes from the
// module, `selected` is a boolean and `onSelect` is stable (useCallback below).
const WidgetRow = memo(function WidgetRow({ widget, selected, onSelect }: WidgetRowProps) {
  const renders = useRef(0);
  renders.current += 1;

  return (
    <li
      style={{
        borderLeft: selected ? '4px solid #2f6f4f' : '4px solid transparent',
        paddingLeft: '0.5rem',
      }}
    >
      <h4 style={{ margin: '0 0 0.25rem' }}>{widget.name}</h4>
      <p style={{ margin: '0 0 0.25rem' }}>{widget.value}</p>
      <button type="button" aria-pressed={selected} onClick={() => onSelect(widget.id)}>
        {selected ? `Clear ${widget.name}` : `Select ${widget.name}`}
      </button>
      <p style={{ margin: '0.25rem 0 0' }}>{`${widget.name} renders: ${renders.current}`}</p>
    </li>
  );
});

type WidgetNameFieldProps = {
  copy: string;
};

// useId gives each copy its own label / input / hint ids, so two copies of the
// field never share an id in the document.
function WidgetNameField({ copy }: WidgetNameFieldProps) {
  const inputId = useId();
  const hintId = useId();
  const [value, setValue] = useState(`Widget ${copy}`);

  return (
    <div style={{ marginBottom: '0.5rem' }}>
      <label htmlFor={inputId}>{`Name (copy ${copy})`}</label>
      <input
        id={inputId}
        value={value}
        aria-describedby={hintId}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
      <p id={hintId} style={{ margin: '0.25rem 0 0' }}>
        The name shown in the dashboard header.
      </p>
    </div>
  );
}

export function OpsDashboard() {
  // The analytics effect records its page view once per demo session, even
  // though StrictMode runs setup, cleanup and setup again in development.
  const recordedIds = useRef<Set<string>>(new Set());
  const [setups, setSetups] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [recordedEvents, setRecordedEvents] = useState(0);

  useEffect(() => {
    setSetups((count) => count + 1);
    setAttempts((count) => count + 1);
    const onVisibilityChange = () => {
      // A production analytics client would report a visibility change here.
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!recordedIds.current.has(ANALYTICS_EVENT_ID)) {
      recordedIds.current.add(ANALYTICS_EVENT_ID);
      setRecordedEvents((count) => count + 1);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // The filter input owns the urgent value; the grid reads a deferred copy, so
  // the typed character commits before the list work.
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const handleSelect = useCallback((id: string) => setSelectedId(id), []);

  const visibleWidgets = useMemo(() => {
    const needle = deferredFilter.trim().toLowerCase();
    if (needle === '') {
      return WIDGETS;
    }
    return WIDGETS.filter((widget) =>
      `${widget.id} ${widget.name}`.toLowerCase().includes(needle),
    );
  }, [deferredFilter]);

  // The live feed: one store per demo session, read with useSyncExternalStore so
  // every widget sees the same snapshot in a commit.
  const [feedStore] = useState(() => createFeedStore());
  useEffect(() => feedStore.connect(), [feedStore]);
  const feed = useSyncExternalStore(
    feedStore.subscribe,
    feedStore.getSnapshot,
    feedStore.getSnapshot,
  );

  // Settings: a controlled draft, an optimistic name and a rollback when the
  // server rejects the save.
  const [savedName, setSavedName] = useState(STARTING_NAME);
  const [draftName, setDraftName] = useState(STARTING_NAME);
  const [rejectSave, setRejectSave] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handleSave(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = draftName.trim() || STARTING_NAME;
    const previousName = savedName;
    // The Save button is disabled while saving, which would drop its focus to
    // the page body and leave Escape dead; keep focus in the dialog.
    if (document.activeElement instanceof HTMLButtonElement) {
      dialogRef.current?.focus();
    }

    // Optimistic: show the new name before the server answers.
    setSavedName(nextName);
    setSaveStatus('saving');
    setSaveError(null);

    try {
      const saved = await fakeApi(
        SETTINGS_PATH,
        { failRate: rejectSave ? 1 : 0 },
        { [SETTINGS_PATH]: { name: nextName } },
      );
      setSavedName(saved.name);
      setSaveStatus('saved');
    } catch {
      // The rollback: the last saved name comes back with the error.
      setSavedName(previousName);
      setSaveStatus('failed');
      setSaveError(`The server rejected "${nextName}", so the name rolled back to "${previousName}".`);
    }
  }

  const [dialogOpen, setDialogOpen] = useState(false);
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const titleId = useId();
  const draftId = useId();

  // Focus moves into the dialog after it opens and back to the opener after it
  // closes.
  useEffect(() => {
    if (!dialogOpen) {
      if (wasOpen.current) {
        wasOpen.current = false;
        openerRef.current?.focus();
      }
      return;
    }
    wasOpen.current = true;
    dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  }, [dialogOpen]);

  function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setDialogOpen(false);
      return;
    }
    if (event.key !== 'Tab') {
      return;
    }
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (element) => !element.hasAttribute('disabled'),
    );
    if (focusable.length === 0) {
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    } else if (!dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  function onBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      setDialogOpen(false);
    }
  }

  return (
    <div>
      <h3>Ops Dashboard: a dashboard with no known bugs</h3>
      <p>
        This is the dashboard the lesson reviews, after the fixes. The widget
        rows are memoised with stable props, the filter keeps the input
        responsive, the live feed reads one external store, the analytics effect
        records one event with StrictMode on, and the settings dialog has real
        dialog semantics and unique ids.
      </p>

      <p>{`Widget name: ${savedName}`}</p>

      <section aria-label="Widget grid">
        <label>
          Filter widgets
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.currentTarget.value)}
          />
        </label>
        <p>
          {`Showing ${visibleWidgets.length} of ${WIDGETS.length} widgets.`}
          {filter !== deferredFilter ? ' The grid is catching up to the filter.' : ''}
        </p>
        <ul aria-label="Widget list" style={{ listStyle: 'none', padding: 0 }}>
          {visibleWidgets.map((widget) => (
            <WidgetRow
              key={widget.id}
              widget={widget}
              selected={widget.id === selectedId}
              onSelect={handleSelect}
            />
          ))}
        </ul>
      </section>

      <section aria-label="Live feed">
        <h4 style={{ margin: '0 0 0.25rem' }}>Live feed</h4>
        <p>{`Feed updates: ${feed.step}`}</p>
        <ul aria-label="Live feed messages">
          {feed.messages.map((message, index) => (
            <li key={`${message.at}:${index}`}>
              {`${message.author}: ${message.text}`}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Analytics">
        <p>{`Effect setups: ${setups}`}</p>
        <p>{`Analytics sends attempted: ${attempts}`}</p>
        <p>{`Analytics events recorded: ${recordedEvents}`}</p>
      </section>

      {/* The portal host is a node this demo owns, inside the demo canvas. */}
      <div ref={setPortalHost} data-testid="portal-layer" />
      <button ref={openerRef} type="button" onClick={() => setDialogOpen(true)}>
        Open widget settings
      </button>

      {dialogOpen && portalHost
        ? createPortal(
            <div
              data-testid="settings-backdrop"
              onClick={onBackdropClick}
              style={{
                position: 'fixed',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(15, 23, 42, 0.45)',
              }}
            >
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                // A click on plain text focuses the dialog, not the page body.
                tabIndex={-1}
                data-testid="settings-dialog"
                onKeyDown={onDialogKeyDown}
                style={{
                  width: 'min(26rem, 90vw)',
                  padding: '1rem',
                  borderRadius: '0.5rem',
                  background: '#fff',
                  color: '#111',
                }}
              >
                <h4 id={titleId}>Widget settings</h4>
                <WidgetNameField copy="A" />
                <WidgetNameField copy="B" />

                <label>
                  <input
                    type="checkbox"
                    checked={rejectSave}
                    onChange={(event) => setRejectSave(event.currentTarget.checked)}
                  />
                  Server rejects the save
                </label>

                <form onSubmit={handleSave}>
                  <label htmlFor={draftId}>New widget name</label>
                  <input
                    id={draftId}
                    value={draftName}
                    onChange={(event) => setDraftName(event.currentTarget.value)}
                  />
                  <button type="submit" disabled={saveStatus === 'saving'}>
                    {saveStatus === 'saving' ? 'Saving...' : 'Save name'}
                  </button>
                </form>

                {saveStatus === 'saved' ? <p>{`Saved as "${savedName}".`}</p> : null}
                {saveError !== null ? <p role="alert">{saveError}</p> : null}

                <button type="button" onClick={() => setDialogOpen(false)}>
                  Close
                </button>
              </div>
            </div>,
            portalHost,
          )
        : null}
    </div>
  );
}
