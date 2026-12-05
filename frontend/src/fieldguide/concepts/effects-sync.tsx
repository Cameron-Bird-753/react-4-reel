// Concept card: effects synchronise with the outside world
// (docs/architecture/lesson-spec.md section 10, curriculum.md "Core mental
// models" item 6). Lesson b17 teaches the dependency array that decides when
// the bridge is rebuilt; b18 teaches the cleanup that takes it down again.
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        A component draws the page. But some things are not part of the page:
        the clock on the wall, the doorbell, the post arriving. React cannot
        redraw those, and it should not try. An effect is a small bridge between
        the two: the component says &quot;when my step changes, change the
        clock&quot;, and React builds that bridge each time the value the
        bridge carries has changed.
      </p>
      <p>
        A bridge has two jobs. Setup connects it to the outside world: start the
        timer, add the listener, send the request. Cleanup disconnects it again
        before the next bridge is built or when the component leaves: stop the
        timer, remove the listener, abort the request. The dependency array says
        what the bridge is for, so React knows when a new one is needed.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        An <Term id="effect">effect</Term> is the place for work that
        synchronises a component with something outside React: timers, browser
        listeners, subscriptions, requests. It runs after the{' '}
        <Term id="commit">commit</Term>, not during render, because render must
        stay a pure calculation.
      </p>
      <p>
        The <Term id="dependency-array">dependency array</Term> decides when the
        effect runs again: on mount, and then whenever one of the values it
        lists changes by <code>Object.is</code>. The cleanup an effect returns
        is the other half of the bridge: React runs it before the effect runs
        again and on <Term id="unmount">unmount</Term>, so the component that
        started a resource also stops it. A missing dependency leaves the
        cleanup and the setup working with values from an older render, which is
        a <Term id="stale-closure">stale closure</Term>.
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`React component                  outside world
  state: step = 5  ──┐
                     ├── effect ──▶  every 5 s: tick
  deps: [step]  ─────┘        ◀──  cleanup: stop the old timer

one bridge per dependency change; cleanup before the next setup`}</pre>
      <figcaption>
        The effect is the bridge between React&apos;s values and the timer,
        listener or request outside it; the dependency array says when a new
        bridge is needed and the cleanup takes the old one down.
      </figcaption>
    </figure>
  );
}

const effectsSyncCard: ConceptCard = {
  id: 'effects-sync',
  title: 'Effects synchronise',
  Plain,
  Technical,
  Visual,
  lessons: ['b17', 'b18'],
};

export default effectsSyncCard;
