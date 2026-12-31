// Lesson b13: events and forms (docs/architecture/lessons-m7-spec.md section
// b13 and section 0). The demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5, 6 and 11. The Good demo is a
// controlled checkout form rendered twice, so each order keeps its own values.
// The Bad demos show a value with no onChange, an undefined-to-controlled
// switch, two forms sharing one element id, and a quantity that stays a string.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b13Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a counter with a clerk and a form on the desk. You say the name, and the
        clerk writes it on the form. The clerk is React, the form is the page, and the
        state is the paper the clerk keeps. As long as the clerk listens to you, the form
        always shows what you said. If the clerk writes once and then stops listening, you
        can say a new name all day and the paper never changes.
      </p>
      <p>
        A controlled input works like the listening clerk. The input has no memory of its
        own: its text comes from the component&apos;s state, and every keystroke calls a
        handler that writes the new text into that state. The next render puts the state
        back into the input. The input and the state are the same value, so they cannot
        drift apart. An uncontrolled input is the clerk who writes on the paper once and
        then lets the desk keep its own copy; React only reads it later, usually when the
        form is submitted.
      </p>
      <p>
        The Good demo renders the same checkout form twice, &quot;Order A&quot; and
        &quot;Order B&quot;. Each copy keeps its own name and quantity, because each one
        owns its own state, and submitting either form shows its own order line without
        reloading the page.
      </p>
      <p>
        The four Bad demos are the ways a form stops matching the screen. In the first,
        the input is given a value but no way to report a change, so typing is undone and
        the Console warns. In the second, the value starts as nothing and later becomes
        text, so React warns that the input changed from uncontrolled to controlled. In
        the third, both orders use the same element id and read the page by hand, so
        submitting &quot;Order B&quot; shows &quot;Order A&quot;&apos;s name. In the
        fourth, the quantity is text, so &quot;2&quot; plus one becomes &quot;21&quot;
        instead of 3.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        In a <Term id="controlled-input">controlled input</Term>, the{' '}
        <code>value</code> prop comes from state and <code>onChange</code> receives an{' '}
        <Term id="event-object">event object</Term> for every keystroke. The handler reads{' '}
        <code>event.currentTarget.value</code> and passes it to the setter, so the next
        render supplies the same text again. Because React owns the value, a render that
        does not change the state also puts the old text back: that is why{' '}
        <code>value</code> without an <Term id="on-change">onChange</Term> handler looks
        frozen and React warns about a read-only field.
      </p>
      <p>
        An <Term id="uncontrolled-input">uncontrolled input</Term> keeps its value in the
        DOM; React sets an initial <code>defaultValue</code> and does not write it again,
        so the browser owns the text. Reading it by hand with{' '}
        <code>document.getElementById</code> re-creates the browser way of working and
        breaks as soon as a page has two of the same field, because the id must be unique
        and the query returns only the first match. In a component, the state is the
        source of truth; a form handler reads it through an event or a ref, not through a
        document-wide id.
      </p>
      <p>
        A <Term id="form-submit">form submit</Term> is a browser event like any other. Its
        default action sends the form to the server and reloads the page, so the handler
        calls <Term id="prevent-default">preventDefault</Term> before doing its own work.
        The handler also receives an event object, but the submit event has no
        <code>value</code> of its own: the values live on the form&apos;s fields, which
        the controlled inputs already keep in state. Every field value arrives as a
        string, even from <code>type=&quot;number&quot;</code>, so arithmetic needs an
        explicit <code>Number(...)</code>.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: value without onChange</h3>
      <p>
        Select the Bad &quot;value without onChange&quot; variant and type a new name.
        The input keeps showing &quot;Scout&quot;, and the line under it still says
        &quot;Name in state: Scout&quot;. In the Console, React warns: &quot;You provided
        a <code>value</code> prop to a form field without an <code>onChange</code>{' '}
        handler. This will render a read-only field.&quot; The State tab shows the name
        hook holding &quot;Scout&quot; after the keystroke.
      </p>
      <p>
        Why: the value prop says &quot;the text is this state&quot;, but no handler
        reports the keystroke, so nothing changes the state and the next render writes the
        old value back over what was typed. A controlled input needs both halves: the
        value from state and an onChange that writes it.
      </p>

      <h3>Bad: undefined becomes a string</h3>
      <p>
        Select the Bad &quot;undefined becomes a string&quot; variant. The input starts
        empty, and the line says &quot;Name: (not set)&quot;. Click &quot;Fill the
        name&quot;: the field shows &quot;Scout&quot; and the Console warns that a
        component is changing an uncontrolled input to be controlled. The State tab shows
        the name hook go from undefined to &quot;Scout&quot;.
      </p>
      <p>
        Why: the first render passes <code>value={'{undefined}'}</code>, which React treats
        as an uncontrolled field; the next render passes a string, which makes it
        controlled. React can switch, but the component changes the kind of input it owns,
        so it warns and asks for one lifetime: start the state as a string (an
        empty string when there is nothing yet) and keep it a string.
        <code>null</code> does not help: React treats <code>value={'{null}'}</code> as
        uncontrolled too.
      </p>

      <h3>Bad: read by getElementById</h3>
      <p>
        Select the Bad &quot;read by getElementById&quot; variant. Type &quot;Wren&quot;
        into Order A and &quot;Ash&quot; into Order B, then submit Order B. Order B&apos;s
        line says &quot;Order B: Wren&quot;: it shows the name from the other form. In the
        Elements panel, a search for <code>order-name</code> finds two inputs with the same
        id, and the first one belongs to Order A.
      </p>
      <p>
        Why: <code>document.getElementById</code> returns the first element with that id,
        and ids are supposed to be unique. The handler reached into the page instead of
        reading its own form&apos;s state, so the second form could only ever read the
        first field. Give each form its own controlled state (or its own id); never read a
        component&apos;s field through a document-wide lookup.
      </p>

      <h3>Bad: quantity stays a string</h3>
      <p>
        Select the Bad &quot;quantity stays a string&quot; variant. The total starts at
        &quot;11&quot; for a quantity of 1; replace the 1 with 2 and it becomes &quot;21&quot; instead of
        3. The State tab shows the quantity hook holding the text &quot;2&quot;, and React
        DevTools shows the same string on the input&apos;s value prop.
      </p>
      <p>
        Why: an input&apos;s value is always a string, even a number input. The code does
        <code>quantity + 1</code> before converting, and <code>+</code> with a string joins
        text, so it appends &quot;1&quot;. Parse first: <code>Number(quantity) + 1</code>.
        TypeScript shows the string type, which is the honest warning that the conversion
        is missing.
      </p>
    </div>
  );
}

export const b13Lesson: Lesson = {
  id: 'b13',
  track: 'beginner',
  lab: 'shop',
  title: 'Events and forms: controlled inputs',
  plainGoal:
    'Type into a controlled checkout form and watch React write each value, then see four ways a form stops listening: a frozen input, an undefined-to-controlled warning, a duplicated id and a quantity kept as text.',
  variants: b13Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console: the warning text, explained line by line',
      steps: [
        'Select the Bad "value without onChange" variant, type into the name field and open the Console.',
        'Line 1: "You provided a value prop to a form field without an onChange handler" names the two halves of a controlled input. The value prop is present; the handler is missing.',
        'Line 2: "This will render a read-only field" says what the learner sees: React keeps the rendered text and discards the keystroke.',
        'Line 3 offers the choices: defaultValue for an uncontrolled field, or add onChange or readOnly. A field that should accept typing needs onChange.',
      ],
    },
    {
      tool: 'React DevTools: the props of the input',
      steps: [
        'Open React DevTools > Components and select the input inside the Bad "value without onChange" demo.',
        'Read the props: value is "Scout", and there is no onChange prop. The value is exactly what the State tab holds, so the input cannot show anything else.',
        'In the Good demo, the same input has both value and onChange; click it, type, and the props show the new value after the commit.',
      ],
    },
    {
      tool: 'Elements panel: duplicate ids',
      steps: [
        'Select the Bad "read by getElementById" variant and open the Elements panel.',
        'Search for order-name: two inputs carry the same id, the first in Order A and the second in Order B.',
        'Submit Order B and watch its line show Order A\u2019s name: document.getElementById returned the first node, because an id is meant to identify one element.',
      ],
    },
  ],
  versions: {
    same: 'Controlled inputs behave the same in React 18 and 19: the value comes from state, onChange writes every keystroke, and a plain form submit reloads the page unless the handler calls preventDefault. Every field value is still a string.',
    changed: {
      r18: `function handleSubmit(event) {
  event.preventDefault();
  setOrder(name);
}

<form onSubmit={handleSubmit}>...</form>`,
      r19: `async function placeOrder(formData) {
  const name = formData.get('name');
  // ...
}

<form action={placeOrder}>...</form>`,
      note: 'In React 19 a form action function receives the FormData instead of the submit event, and React handles the submission so the page does not reload. The controlled-input rules do not change; lesson a07 covers form actions in depth.',
    },
    newIn19: true,
    source: 'https://react.dev/reference/react-dom/components/form',
  },
  review: [
    {
      snippet: `function NameField() {
  const [name, setName] = useState('Scout');

  return <input value={name} />;
}`,
      question: 'Typing in the input changes nothing on screen. What is the bug?',
      choices: [
        'The input has a value but no onChange handler, so React writes the old value back',
        'The input needs a key so React can keep its text',
        'useState cannot hold a string',
      ],
      answer: 0,
      why: 'A controlled input needs both halves. value={name} makes React own the text, but without onChange no keystroke reaches setName, so the next render restores "Scout".',
    },
    {
      snippet: `function Total() {
  const [quantity, setQuantity] = useState('2');
  const total = quantity + 1;

  return (
    <div>
      <input value={quantity} onChange={(event) => setQuantity(event.currentTarget.value)} />
      <p>{total}</p>
    </div>
  );
}`,
      question: 'The paragraph shows 21, not 3. Why?',
      choices: [
        'The quantity is a string, so + joins "1" onto the text instead of adding',
        'React stores every number as a string, so arithmetic never works',
        'The input needs type="number" for arithmetic to work',
      ],
      answer: 0,
      why: 'An input value is always a string, even with type="number". Convert it before doing arithmetic: const total = Number(quantity) + 1.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain controlled and uncontrolled inputs and how forms raise events. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a value prop without onChange, and reading fields by id or keeping a quantity as text), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['data-flow'],
  pitfalls: [
    'input-wont-type',
    'uncontrolled-to-controlled',
    'page-reloads-on-submit',
    'number-input-gives-string',
  ],
  // The section names describe, inspect and prevent; they are filled in for the
  // "value without onChange" bug, the frozen controlled input.
  troubleshooting: {
    describe:
      'Expected: typing "Wren" into the name field shows "Wren" and the state line follows. Actual: the field keeps showing "Scout", the state line stays at "Scout", and the Console prints a warning about a value prop without an onChange handler.',
    inspect:
      'In React DevTools > Components, select the input: its props have value="Scout" and no onChange. The State tab shows the name hook still holding "Scout", so no keystroke reached the setter. The Console warning names exactly the missing half.',
    prevent:
      'Pair every value prop with an onChange that writes the value into the state that renders it; leave the input uncontrolled with defaultValue if it should keep its own text, or mark it readOnly when it must not be edited. A test that types into the field and checks both the field and the state catches the frozen input.',
  },
};
