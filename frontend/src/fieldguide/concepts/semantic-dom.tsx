// Concept card: semantic DOM (docs/architecture/lesson-spec.md section 10,
// curriculum.md "Core mental models" item 8). Lesson b14 is the lesson that
// teaches it; later lessons that reuse the idea link here without new demos.
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        Think of a door with a handle. Everyone can see how to open it, and every
        hand or hook works. A real button is that handle: the browser already
        knows it is something to press, so Tab finds it, Enter and Space press it,
        and a screen reader says &quot;button&quot; and its name.
      </p>
      <p>
        A div with a click handler is a smooth wall with a hidden latch. The mouse
        can find it, but the keyboard has nothing to reach and a screen reader has
        nothing to announce. Semantic HTML means choosing the handle instead of
        building a wall and hiding a latch in it.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="semantic-html">Semantic HTML</Term> chooses the element whose
        meaning matches the job: <code>&lt;button&gt;</code> for an action,{' '}
        <code>&lt;a href&gt;</code> for navigation, <code>&lt;label&gt;</code> for
        an input. The element supplies the <Term id="role">role</Term>, the tab
        stop and the key activation. A <code>&lt;div onClick&gt;</code> has the
        generic role and none of that behaviour, so an onClick handler runs for a
        pointer only.
      </p>
      <p>
        The browser exposes the result in the{' '}
        <Term id="accessibility-tree">accessibility tree</Term>, which a{' '}
        <Term id="screen-reader">screen reader</Term> reads: each node has a role,
        an <Term id="accessible-name">accessible name</Term> and a state. The Tab
        order comes from the elements themselves, and the browser draws the{' '}
        <Term id="focus-outline">focus outline</Term> on the element that has
        focus. <Term id="accessibility">Accessibility</Term> is what you get
        when that tree is accurate and complete, so every input method can use the
        page, not just a pointer.
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`<button>Add to cart</button>      <div onClick={add}>Add to cart</div>

role:      button                   generic
name:      "Add to cart"            none
Tab:       reaches it               skips it
Enter:     activates                nothing
Space:     activates                nothing
screen reader: "button, Add to cart"  the text only, not "button"`}</pre>
      <figcaption>
        The same visible text, two different entries in the accessibility tree: the
        button carries the behaviour, the div only carries a click handler.
      </figcaption>
    </figure>
  );
}

const semanticDomCard: ConceptCard = {
  id: 'semantic-dom',
  title: 'Semantic DOM',
  Plain,
  Technical,
  Visual,
  lessons: ['b14'],
};

export default semanticDomCard;
