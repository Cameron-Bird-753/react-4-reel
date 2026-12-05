// Concept card: identity (docs/architecture/lesson-spec.md section 10,
// curriculum.md "Core mental models" item 5). Lesson b02 is the first lesson
// that links here; i07 links here for context values, and list keys and
// component position are named as later lessons without links.
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        Every object is one particular object, even when another object looks exactly
        the same. Two cards printed with the same title are still two cards. The{' '}
        <code>===</code> check tells you whether two names point at the same card, not
        whether the cards look alike.
      </p>
      <p>
        React cares about this. When it asks &quot;did this value change?&quot;, it asks
        &quot;is this the same object?&quot;, not &quot;does it have the same
        contents?&quot;. A new object with the same contents counts as a change. A list
        item&apos;s key and a component&apos;s position are two more kinds of identity;
        later lessons cover them.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="identity">Identity</Term> is what reference equality compares: two
        values have the same identity when they are the same object, not when their
        properties match. React compares state and effect dependencies with Object.is, so
        a new object literal on each render is a new identity and counts as a change,
        while mutating the object you already have keeps the identity and can leave the
        UI unchanged.
      </p>
      <p>
        <Term id="reference">References</Term> carry identity: assignment, a function
        argument and a prop all copy the reference, so one object can have many names.{' '}
        <Term id="strict-equality">Strict equality</Term> answers false for two separate
        objects with equal contents. A list item&apos;s key and a component&apos;s
        position are the other two identities React uses; later lessons cover them.
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`same identity:
  a ─┐
     ├─▶ { title: 'Dawn Watch' }   a === b  →  true
  b ─┘

new identity:
  a ───▶ { title: 'Dawn Watch' }
  b ───▶ { title: 'Dawn Watch' }   a === b  →  false`}</pre>
      <figcaption>
        === follows the arrows: the same object, or two objects that only look alike.
      </figcaption>
    </figure>
  );
}

const identityCard: ConceptCard = {
  id: 'identity',
  title: 'Identity',
  Plain,
  Technical,
  Visual,
  lessons: ['b02', 'i07'],
};

export default identityCard;
