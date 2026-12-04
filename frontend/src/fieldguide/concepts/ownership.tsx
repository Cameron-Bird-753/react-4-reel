// Concept card: ownership (docs/architecture/lesson-spec.md section 10,
// curriculum.md "Core mental models" item 1). Lesson b18 is the first lesson
// that links here.
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        Every thing in a page has one owner. State belongs to the component that created
        it. The page belongs to React. A timer, a listener or a request belongs to the
        component that started it.
      </p>
      <p>
        Most bugs are about ownership: two places keep the same count and disagree, or a
        timer has no owner who stops it. When a value is wrong, walk up to its owner. When
        a resource keeps running, find the component that started it.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Ownership is a design rule, not a React API. State is owned by the component that
        calls useState; DOM nodes are owned by React. A resource - a timer, a listener, a
        request - is owned by the component whose <Term id="effect">effect</Term> starts it,
        and that effect returns the <Term id="cleanup">cleanup</Term> that stops it.
      </p>
      <p>
        The rule makes bugs visible: two owners mean two copies that can drift, and no owner
        means something keeps running after its <Term id="unmount">unmount</Term>. React
        DevTools answers the ownership question with the owners chain ("rendered by") and the
        Hooks panel shows the values at the owner.
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`Clock (the owner)
 ├─ setInterval    → cleared by its cleanup
 ├─ resize listener → removed by its cleanup
 └─ request /laps   → aborted by its cleanup`}</pre>
      <figcaption>
        One owner, one starting point and one cleanup for each resource it starts.
      </figcaption>
    </figure>
  );
}

const ownershipCard: ConceptCard = {
  id: 'ownership',
  title: 'Ownership',
  Plain,
  Technical,
  Visual,
  lessons: ['b18'],
};

export default ownershipCard;
