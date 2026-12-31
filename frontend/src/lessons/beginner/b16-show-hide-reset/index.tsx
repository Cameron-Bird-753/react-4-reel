// Lesson b16: showing, hiding and resetting (docs/architecture/
// lessons-m7-spec.md section b16 and section 0). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6 and 11. The Good customer form hides its draft with the hidden attribute so
// the text survives, and gives the form key={customer.id} so it resets on
// purpose; the Bad demos re-create the form on every render, unmount a hidden
// draft and keep a form without a key.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b16Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a whiteboard in a meeting room. If you cover it with a cloth,
        the writing is still underneath, so when the cloth comes off the same
        writing is there. If you carry the whiteboard out of the room and wipe
        it for the next meeting, the writing is gone. Covering the board is
        hiding: the thing is still on the page, so what you typed stays. Taking
        it away is removing: React throws the component and its state away, and
        when it appears again it starts empty.
      </p>
      <p>
        React keeps a component and its notebook of state as long as the same
        kind of component stays in the same place. Hiding a form with CSS, or
        with the <code>hidden</code> attribute, does not move it, so the draft
        survives. Showing it with <code>show &amp;&amp; ...</code> does move it
        out of the page on every hide, so the draft is lost.
      </p>
      <p>
        The Good demo writes a note for Customer A. &quot;Hide draft&quot; covers
        the form and &quot;Show draft&quot; brings it back with the text still
        there; &quot;Switch customer&quot; starts the form again on purpose, so
        Customer B begins with an empty note. The three Bad demos show the
        other outcomes: a component written inside the parent loses the text
        and the cursor after one character; a draft hidden with{' '}
        <code>&amp;&amp;</code> comes back empty; and a form without a key keeps
        the previous customer&apos;s draft.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The first render that puts a component on the screen{' '}
        <Term id="mount">mounts</Term> it: React creates an instance, runs the
        component function and keeps the instance&apos;s state. When the element
        leaves the tree, React <Term id="unmount">unmounts</Term> the instance:
        it runs the effect cleanups and discards the state. A later render of
        the same component mounts a new instance that starts from its initial
        state, not from the values the old one held.
      </p>
      <p>
        What React keeps is decided by{' '}
        <Term id="component-identity">component identity</Term>: the element
        type and the position in the tree, or an explicit key. The same type at
        the same position is the same instance, even when its props changed, so
        its state survives a re-render and a hidden wrapper. A different type at
        that position is a different component: React unmounts the old one and
        mounts the new one. Two functions with the same name are still two types
        when they are two different function objects, which is what happens when
        a component is declared inside another component.
      </p>
      <p>
        <Term id="conditional-rendering">Conditional rendering</Term> with{' '}
        <code>{'{show && <Draft />}'}</code> renders nothing when{' '}
        <code>show</code> is false: the element is absent from the tree, so its
        subtree unmounts and the draft is gone. A{' '}
        <Term id="key-reset">key reset</Term> uses{' '}
        <Term id="identity">identity</Term> on purpose: change the key at the
        same position and React treats the element as a new item, unmounting the
        old instance and mounting a fresh one. <code>key={'{customer.id}'}</code>{' '}
        on the form is that deliberate reset when the customer changes.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: component inside component</h3>
      <p>
        Select the Bad &quot;component inside component&quot; variant and type
        &quot;milk&quot; in the draft field. After the first character the field
        is empty and the cursor is gone, while the line below reads
        &quot;Saved: m&quot;, so the keystroke did reach the parent. The
        Timeline adds a <code>render ComponentInsideComponent</code>, a new{' '}
        <code>render NoteInput</code> (shown as <code>NoteInput (2)</code>) and a{' '}
        <code>commit (update)</code>, then an <code>unmount NoteInput</code> for
        the old instance. In React DevTools the NoteInput entry is replaced by a
        new instance whose draft is empty.
      </p>
      <p>
        Why: <code>NoteInput</code> is declared inside{' '}
        <code>ComponentInsideComponent</code>, so the parent creates a new
        function on every render. A new function is a new component type, and a
        different type at the same position is a different component, so React
        unmounts the old input with its text and focus and mounts a new, empty
        one. Moving the component to the top level of the file fixes it.
      </p>

      <h3>Bad: unmount loses the draft</h3>
      <p>
        Select the Bad &quot;unmount loses the draft&quot; variant, type
        &quot;milk first&quot; and press &quot;Hide draft&quot;, then &quot;Show
        draft&quot;. The field is empty. The Timeline shows{' '}
        <code>unmount DraftNote</code> when the draft is hidden and a fresh{' '}
        <code>render DraftNote</code> (shown as <code>DraftNote (2)</code>) when
        it comes back; in the State tab the old value is listed under{' '}
        <code>DraftNote (unmounted)</code>, and the new instance starts with an
        empty one.
      </p>
      <p>
        Why: <code>{'{showDraft && <DraftNote />}'}</code> renders nothing while
        the draft is hidden. Rendering nothing removes the element from the tree,
        so React unmounts the component and discards its state. Hiding it with
        the <code>hidden</code> attribute, as the Good variant does, keeps the
        element mounted and its state alive.
      </p>

      <h3>Bad: no reset on switch</h3>
      <p>
        Select the Bad &quot;no reset on switch&quot; variant, type
        &quot;milk first&quot; and press &quot;Switch customer&quot;. The heading
        changes to &quot;Note for Customer B&quot;, but the draft still says
        &quot;milk first&quot;. The Timeline shows no unmount line between the
        two customers, and React DevTools keeps the same NoteForm instance with
        the same hook state.
      </p>
      <p>
        Why: the form is the same component type at the same position and it has
        no key, so React reuses the instance and only updates the{' '}
        <code>customer</code> prop; the state is not reset. The customer id
        belongs in the key: <code>key={'{customer.id}'}</code> makes the form a
        different instance when the customer changes, so it unmounts and the
        next customer starts with an empty draft.
      </p>
    </div>
  );
}

export const b16Lesson: Lesson = {
  id: 'b16',
  track: 'beginner',
  lab: 'shop',
  title: 'Showing, hiding and resetting',
  plainGoal:
    'Hide a customer note and its draft survives; switch customer and it starts again. The Bad variants show a form re-created on each keystroke, a draft lost by unmounting, and a draft that follows the wrong customer.',
  variants: b16Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline: mount and unmount lines',
      steps: [
        'In the Good variant, type a note and press "Hide draft": no "unmount NoteForm" line appears, because hiding only changes CSS.',
        'Press "Show draft": the text is still in the field, the form renders again as the same "render NoteForm" (no new instance number) and no unmount line appears.',
        'Press "Switch customer": a new "render NoteForm (2)" appears, then "unmount NoteForm" for the old instance after the commit; that replacement is the reset you asked for.',
        'In the Bad "unmount loses the draft" variant, press "Hide draft" and look for "unmount DraftNote": that line is the state being thrown away.',
      ],
    },
    {
      tool: 'React DevTools: a new component instance',
      steps: [
        'In the Bad "component inside component" variant, open Components, select NoteInput and type one character: the entry is replaced by a new instance whose hooks show an empty draft.',
        'In the Bad "no reset on switch" variant, press "Switch customer" and select NoteForm: it is the same instance with the same hook state, now showing the new customer name as a prop.',
        'In the Good variant, select NoteForm and hide and show the draft: the same instance keeps the draft, and it is replaced only on "Switch customer".',
      ],
    },
    {
      tool: 'State tab: the draft value',
      steps: [
        'Type in the Good variant and open the State & leaks tab: the draft shows the text you typed.',
        'Hide and show the draft: the value is still there; press "Switch customer" and the NoteForm state is new and empty.',
        'In the Bad "unmount loses the draft" variant, hiding the draft moves the value under "DraftNote (unmounted)" in the State tab: it belongs to a component that is gone, and "Show draft" creates a new DraftNote with an empty draft.',
      ],
    },
  ],
  versions: {
    same: 'React decides what to keep by component identity, and the rules are the same in React 18 and 19: the same component type at the same position is the same instance and keeps its state, a different type or a changed key unmounts the old instance and mounts a new one, and rendering nothing unmounts the subtree. Hiding a component with the hidden attribute or CSS changes no identity, so its state survives in both versions; the conditional-rendering and key-reset fixes are also the same in both.',
    source: 'https://react.dev/learn/preserving-and-resetting-state',
  },
  review: [
    {
      snippet: `function Composer() {
  const [count, setCount] = useState(0);

  function DraftBox() {
    const [text, setText] = useState('');
    return (
      <input value={text} onChange={(event) => setText(event.target.value)} />
    );
  }

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <DraftBox />
    </div>
  );
}`,
      question: 'What happens to the input when the learner types one character?',
      choices: [
        'The text disappears and the field loses focus, because DraftBox is a new component type',
        'The text stays, because the state lives inside DraftBox',
        'Nothing happens until the Count button is pressed',
      ],
      answer: 0,
      why: 'DraftBox is declared inside Composer, so every Composer render creates a new function and therefore a new component type; React unmounts the old input and mounts an empty new one.',
    },
    {
      snippet: `function Note() {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && <Draft />}
    </section>
  );
}

function Draft() {
  const [text, setText] = useState('');
  return <input value={text} onChange={(event) => setText(event.target.value)} />;
}`,
      question: 'The learner types a note, hides the draft and shows it again. What does the input contain?',
      choices: [
        'The same note, because hiding only changes CSS',
        'An empty value, because Draft unmounted and its state was discarded',
        'The note, because Draft keeps its state outside React',
      ],
      answer: 1,
      why: '`open && <Draft />` renders nothing while the draft is hidden, so React unmounts Draft and discards its state; showing it again mounts a new Draft with the initial empty text.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain showing, hiding and resetting component state. I understand components, props, state, event handlers, JSX and lists with keys.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a component declared inside another component, and a draft removed with && or reset with a changing key), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['subtree-resets-focus-lost', 'reset-or-persist-wrong'],
  // The section names order, inspect and hypothesis; they are filled in for the
  // component-inside-component bug.
  troubleshooting: {
    order:
      'Follow the Timeline while you type one character in the Bad "component inside component" variant: render ComponentInsideComponent, then render NoteInput (2) for the new instance, commit (update), and then unmount NoteInput for the old one. The old instance, with the text and the focus, is gone; only the parent keeps the character it saved.',
    inspect:
      'In React DevTools select NoteInput and read its hook: the draft is empty again after each keystroke, while the parent\'s "Saved:" line still holds the character. In the State tab the same reset happens, and the DOM panel shows the input node being replaced rather than updated.',
    hypothesis:
      'Hypothesis: the parent creates a new component type on every render, so React cannot keep the instance. Move NoteInput to the top level of the file, outside the parent, pass what it needs as props, reproduce the same keystroke and the text stays with the cursor in place.',
  },
};
