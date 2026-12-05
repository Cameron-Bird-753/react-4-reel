// Concept card: a pure render (docs/architecture/lesson-spec.md section 10,
// curriculum.md "Core mental models" item 3). Lesson b10 is the first lesson
// that links here.
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        A pure render is a recipe you can read twice and get the same dish. Given the same
        ingredients (props) and the same notes (state), the component calculates the same
        result. It does not phone the shop, write in the logbook or pick a random spice
        while you read.
      </p>
      <p>
        That matters because React may read the recipe more than once before it plates the
        food: it can render, throw the result away and render again, and only then write to
        the page. If reading the recipe changes something, the extra reads leave marks. When
        a value on the page changes on its own, ask what the render changed outside itself.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The render phase must be a <Term id="pure-function">pure function</Term> of props and
        state: the same inputs produce the same JSX, and the call has no{' '}
        <Term id="side-effect">side effect</Term>. Side effects belong in event handlers,
        which run once per real action, or in effects, which run after{' '}
        <Term id="commit">commit</Term>.
      </p>
      <p>
        React may render more often than it commits: a parent can render and bail out, a
        render can be discarded, and <Term id="strict-mode">StrictMode</Term> calls each
        component twice in development. An impure render therefore produces extra writes,
        new random values or a different result for the same state. Keep the render pure and
        the Timeline stays readable: render lines calculate, commit lines apply, and a value
        that changes on every render points at the render phase.
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`        props + state
              │
              ▼
     ┌─────────────────┐       side effects stay outside:
     │ render (pure)   │       click handlers,
     │ same in, same out│      effects after commit
     └─────────────────┘
              │
              ▼
        element tree
              │
        commit ─┴─► DOM`}</pre>
      <figcaption>
        Render calculates from props and state; the writes happen outside the box, after a
        real action or a commit.
      </figcaption>
    </figure>
  );
}

const pureRenderCard: ConceptCard = {
  id: 'pure-render',
  title: 'Pure render',
  Plain,
  Technical,
  Visual,
  lessons: ['b10'],
};

export default pureRenderCard;
