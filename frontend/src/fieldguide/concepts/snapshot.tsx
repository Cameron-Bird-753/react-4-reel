// Concept card: state is a snapshot (docs/architecture/lesson-spec.md section
// 10, curriculum.md "Core mental models" item 4). Lesson b12 is the lesson that
// teaches it; b03's closure entry links here for the stale-value form.
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        Each render is a photo of the component as it is right then: the props and the state
        values for that moment. The photo does not change afterwards. If you write
        &quot;+1&quot; three times on the same photo, it still shows one more, not three. To
        see three more, you need three new photos, each taken after the last change.
      </p>
      <p>
        React takes the next photo when you call a setter. The code that is already running
        keeps the photo it has: its variables, its handlers and its effects still see the old
        values. That is why a handler can set the count and read the old count in the next
        line, and why clicking a button three times works while three updates inside one
        click do not add up unless they are written as steps.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A component&apos;s <Term id="state">state</Term> is fixed for the duration of one{' '}
        <Term id="render">render</Term>: the value returned by useState is a constant of that
        call, and the JSX, event handlers and effects created in the render close over it. A
        setter does not write the variable; it queues an update and asks React for a{' '}
        <Term id="re-render">re-render</Term>, whose render receives the new value.
      </p>
      <p>
        This is why a handler created in an earlier render is a{' '}
        <Term id="stale-closure">stale closure</Term> when it reads state: it holds that
        render&apos;s snapshot. The <Term id="updater-function">updater function</Term> form
        exists for this reason: React stores the step and applies it to the latest queued
        value, so consecutive updates build on each other instead of all starting from the
        same photo.
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`  render 1            render 2            render 3
 ┌──────────┐        ┌──────────┐        ┌──────────┐
 │ count: 0 │        │ count: 1 │        │ count: 1 │
 │ photo 1  │        │ photo 2  │        │ photo 3  │
 └──────────┘        └──────────┘        └──────────┘
      │   setCount(c => c + 1)  │  another update  │
      └─────────────────────────┴──────────────────┘

 each render keeps its own photo; the next render
 is a new photo with the value the queue produced`}</pre>
      <figcaption>
        Three renders, three photos. A handler reads the photo it was created in; the setter
        asks for the next one, and React hands the new value to that render.
      </figcaption>
    </figure>
  );
}

const snapshotCard: ConceptCard = {
  id: 'snapshot',
  title: 'Snapshot',
  Plain,
  Technical,
  Visual,
  lessons: ['b12', 'i08'],
};

export default snapshotCard;
