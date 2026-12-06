// Lesson a11, Good variant: an analytics effect that is idempotent and cleans
// up (docs/architecture/lessons-m16-spec.md section 0 and section a11;
// docs/architecture/lesson-spec.md sections 2 and 5). StrictMode runs the
// effect setup, cleanup and setup again in development. This effect survives
// that because the page-view event carries a stable id and a Set remembers the
// ids already recorded, so the second run is a no-op; the cleanup removes the
// listener it added. The migration checklist box lists the React 19 removals
// with links to the upgrade guide.
//
// Typed TypeScript: typed state and no `any`.
import { useEffect, useRef, useState } from '@lab/react';

type AnalyticsEvent = {
  id: string;
  name: string;
};

const PAGE_EVENT_ID = 'dashboard-opened';

type Removal = {
  api: string;
  replacement: string;
  anchor: string;
};

// The removed APIs from the React 19 upgrade guide, with the section each one
// lives in. Every link points at the same react.dev page.
const REMOVALS: Removal[] = [
  {
    api: 'ReactDOM.render',
    replacement: 'createRoot from react-dom/client',
    anchor: '#removed-reactdom-render',
  },
  {
    api: 'ReactDOM.hydrate',
    replacement: 'hydrateRoot from react-dom/client',
    anchor: '#removed-reactdom-hydrate',
  },
  {
    api: 'unmountComponentAtNode',
    replacement: 'root.unmount()',
    anchor: '#removed-unmountcomponentatnode',
  },
  {
    api: 'ReactDOM.findDOMNode',
    replacement: 'a DOM ref',
    anchor: '#removed-reactdom-finddomnode',
  },
  {
    api: 'react-dom/test-utils',
    replacement: 'act from react',
    anchor: '#removed-react-dom-test-utils',
  },
  {
    api: 'string refs',
    replacement: 'a ref callback or an object ref',
    anchor: '#removed-string-refs',
  },
  {
    api: 'defaultProps on a function component',
    replacement: 'an ES6 default parameter',
    anchor: '#removed-proptypes-and-defaultprops',
  },
  {
    api: 'propTypes',
    replacement: 'TypeScript prop types',
    anchor: '#removed-proptypes-and-defaultprops',
  },
  {
    api: 'Legacy Context (contextTypes, getChildContext)',
    replacement: 'contextType or a context provider',
    anchor: '#removed-removing-legacy-context',
  },
  {
    api: 'module pattern factories',
    replacement: 'a regular function component',
    anchor: '#removed-module-pattern-factories',
  },
  {
    api: 'React.createFactory',
    replacement: 'JSX',
    anchor: '#removed-createfactory',
  },
  {
    api: 'react-test-renderer/shallow',
    replacement: 'react-shallow-renderer, or a testing library',
    anchor: '#removed-react-test-renderer-shallow',
  },
];

const UPGRADE_GUIDE = 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide';

export function Analytics() {
  // Ids already recorded by the analytics service. A ref survives a
  // StrictMode double run but starts empty for a new demo session.
  const recordedIds = useRef<Set<string>>(new Set());
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [setups, setSetups] = useState(0);
  const [cleanups, setCleanups] = useState(0);
  const [listeners, setListeners] = useState(0);

  useEffect(() => {
    setSetups((count) => count + 1);
    setListeners((count) => count + 1);

    // A real analytics effect also tracks whether the dashboard is visible.
    // The listener is the outside resource this effect owns.
    const onVisibilityChange = () => {
      // A production analytics client would report a visibility change here.
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    setAttempts((count) => count + 1);
    // The same page-view id means the same event. The second setup of a
    // StrictMode double run finds the id already recorded and records nothing.
    if (!recordedIds.current.has(PAGE_EVENT_ID)) {
      recordedIds.current.add(PAGE_EVENT_ID);
      setEvents((current) => [
        ...current,
        { id: PAGE_EVENT_ID, name: 'dashboard-opened' },
      ]);
    }

    return () => {
      // Cleanup takes down what setup started, so the next run starts clean.
      document.removeEventListener('visibilitychange', onVisibilityChange);
      setCleanups((count) => count + 1);
      setListeners((count) => count - 1);
    };
  }, []);

  return (
    <div>
      <h3>Ops Dashboard: one analytics event under StrictMode</h3>
      <p>
        This effect reports the page view and adds a visibility listener. Each
        report carries the id <code>{PAGE_EVENT_ID}</code>, and the effect
        records an id only once. Turn StrictMode on: React runs the setup,
        cleanup and setup again in development, yet the analytics log still has
        one event, and the cleanup leaves one listener behind.
      </p>

      <p>Effect setups: {setups}</p>
      <p>Effect cleanups: {cleanups}</p>
      <p>Analytics sends attempted: {attempts}</p>
      <p>Analytics events recorded: {events.length}</p>
      <p>Visibility listeners: {listeners}</p>

      <ol aria-label="Analytics event log">
        {events.map((event) => (
          <li key={event.id}>
            {event.name} (id {event.id})
          </li>
        ))}
      </ol>

      <section
        aria-label="React 19 migration checklist"
        style={{
          border: '1px solid #888',
          borderRadius: '0.375rem',
          padding: '0.5rem',
          marginTop: '0.5rem',
        }}
      >
        <h4 style={{ margin: '0 0 0.25rem' }}>React 19 migration checklist</h4>
        <p>
          Each line below is a removal from the React 19 upgrade guide. The
          right-hand column is the replacement to migrate to before the old call
          reaches production.
        </p>
        <ul aria-label="React 19 removals">
          {REMOVALS.map((removal) => (
            <li key={`${removal.api}:${removal.anchor}`}>
              <code>{removal.api}</code> is gone or ignored; use{' '}
              {removal.replacement}.{' '}
              <a href={`${UPGRADE_GUIDE}${removal.anchor}`}>upgrade guide</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
