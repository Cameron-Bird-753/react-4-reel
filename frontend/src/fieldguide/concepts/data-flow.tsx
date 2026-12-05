// Concept card: data flow (docs/architecture/lesson-spec.md section 10,
// curriculum.md "Core mental models" item 2). Lesson b08 is the first lesson
// that links here; b09 deepens the ownership side.
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        Data in a page moves like work in a well-run kitchen. The person in charge writes
        the order on a slip and hands it down; the cook reads the slip but does not cross
        out the order. If something is wrong, the cook tells the person in charge, who
        writes a new slip.
      </p>
      <p>
        In a React page the parent writes the values, called props, and the children read
        them. A child never changes a prop. When the child needs something different, it
        calls a function the parent passed down, and the parent changes its own data and
        hands down a new slip.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="one-way-data-flow">One-way data flow</Term> has two directions with
        different jobs: values travel down the tree as{' '}
        <Term id="props">props</Term>, and changes travel up as callback calls. The
        component that holds a value in state owns it and is the only one that writes it.
        A child that needs a change calls the callback; the owner creates a new value and
        renders again.
      </p>
      <p>
        Because props are read-only, a child that mutates one changes an object the parent
        still believes is unchanged. React sees no state change, so nothing re-renders, and
        the two components can show different numbers for the same thing. The identity of
        the value matters too: the owner replaces an object with a new one (a new{' '}
        <Term id="reference">reference</Term>) so React can see that something changed.
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`ProductList (owner of products and the total)
      │
      │  props down: product, onDiscount
      ▼
  ProductCard
      │
      │  event up: onDiscount(id)
      ▼
ProductList updates its state and renders again`}</pre>
      <figcaption>
        Values go down as props; changes go up as callback calls to the owner.
      </figcaption>
    </figure>
  );
}

const dataFlowCard: ConceptCard = {
  id: 'data-flow',
  title: 'Data flow',
  Plain,
  Technical,
  Visual,
  lessons: ['b08'],
};

export default dataFlowCard;
