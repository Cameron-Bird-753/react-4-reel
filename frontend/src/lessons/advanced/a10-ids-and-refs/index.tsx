// Lesson a10: useId, useImperativeHandle and ref as a prop (docs/architecture/
// lessons-m16-spec.md section 0 and section a10, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11, docs/architecture/curriculum.md
// the advanced "useId, useImperativeHandle, forwardRef -> ref prop (19)" line
// and the "Identity" mental model). The demos live beside this file. The Good
// demo gives each repeated widget field its own id from useId and exposes only
// reset() from the chart through useImperativeHandle, with `ref` passed as a
// plain prop. The first Bad demo hard-codes id="name" in two copies, so the
// second label focuses the first input; the second Bad demo hands the chart's
// DOM node to the parent, whose hand-written heading React overwrites.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a10Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Think of the name tags at a small conference. Every person has a tag
        with their own name, so when someone says &quot;ask Sam&quot;, there is
        exactly one Sam to ask. The Good widget puts a different tag on every
        field. Two copies of the same field share nothing but their design: each
        gets its own tag, so a label always points at its own input.
      </p>
      <p>
        Now imagine two people both wearing a tag that says &quot;Sam&quot;. The
        label on the second tag still reads &quot;Sam&quot;, but the room has an
        older rule: for any name, only the first person answers. That is the
        first Bad demo: both fields carry id=&quot;name&quot;, so the second
        label calls the first input, and the second input sits there with no one
        answering for it.
      </p>
      <p>
        A remote control is the second idea. You do not open the television and
        move wires to change the channel; the television gives you a few buttons
        and you press them. The chart works the same way: it keeps its own
        buttons and drawing private and offers the parent one button,
        &quot;reset&quot;. The parent presses that button instead of reaching
        inside and rewriting the screen by hand.
      </p>
      <p>
        Handing the parent the whole television, wires included, is the second
        Bad demo. The parent scrawls over the chart&apos;s heading directly. It
        looks fixed for a while, but React has its own picture of that heading
        and writes its version again when the chart&apos;s own number changes,
        so the scrawl vanishes.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="use-id">useId</Term> returns a string that is stable for the
        life of a component instance and unique within one React root (several
        roots on one page each need an identifierPrefix). It is the answer to
        markup that needs an id but is rendered many times: build the label
        htmlFor, the input id and any hint or description id from the same
        value, so the association is correct in every copy and a duplicated
        component never repeats an id. The value is not a key and not a
        substitute for stable list identity; it exists for attributes such as{' '}
        <code>htmlFor</code>, <code>id</code> and{' '}
        <code>aria-describedby</code>.
      </p>
      <p>
        A <Term id="ref-as-prop">ref as a prop</Term> is how a parent reaches a
        child&apos;s instance. In React 18 a function component that accepted a
        ref had to be wrapped in <Term id="forward-ref">forwardRef</Term>:
        <code>forwardRef((props, ref) =&gt; ...)</code>, and the ref arrived as a
        second argument rather than in props. In React 19 a function component
        receives <code>ref</code> as a regular prop,
        <code>function ChartPanel({'{ ref }'})</code>, and{' '}
        <code>forwardRef</code> is no longer needed; react.dev says it will be
        deprecated in a future release. The runtime change is small; the prop type says what the ref carries, for
        example <code>ref?: Ref&lt;ChartHandle&gt;</code>.
      </p>
      <p>
        <Term id="use-imperative-handle">useImperativeHandle</Term> decides what
        the parent actually gets in <code>ref.current</code>. Instead of a DOM
        node it publishes a small object, here <code>{'{ reset() }'}</code>, so
        the parent can call one method and the chart keeps its markup and state
        private. That keeps the component boundary intact: the parent asks for
        behaviour, not for nodes. When the ref is a DOM node, the parent can
        rewrite any element inside the child by hand. React keeps its own record
        of what it rendered, of course; it does not read the page back. So the
        next render that changes an attribute or a text node writes React&apos;s
        value over the hand-written one, exactly the mistake of lesson b11, this
        time reached through a ref.
      </p>
      <p>
        In the Good demo the two field copies have different ids, and each label
        focuses its own input. The chart&apos;s handle exposes only{' '}
        <code>reset()</code>, and the parent&apos;s button calls it, so the
        parent never needs the chart&apos;s DOM. In the Bad copies the shared{' '}
        <code>id=&quot;name&quot;</code> means the second label focuses the
        first input, and the parent&apos;s hand-written heading stays only
        until the chart&apos;s point count changes.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: two widgets share one id</h3>
      <p>
        Select the Bad &quot;two widgets share one id&quot; variant and click
        the second copy&apos;s &quot;Name&quot; label. Focus jumps to the first
        copy&apos;s input, and the second input stays unfocused. In the Elements
        panel both inputs show <code>id=&quot;name&quot;</code> and both labels
        show <code>for=&quot;name&quot;</code> (the page&apos;s name for JSX{' '}
        <code>htmlFor</code>); in the Accessibility pane
        the second input has no name of its own.
      </p>
      <p>
        Why: an id must be unique in a document, so a lookup by id returns the
        first match. The second label&apos;s <code>htmlFor=&quot;name&quot;</code>{' '}
        resolves to the first input, because that is the element the document
        finds. The same component rendered twice with a hard-coded id is the
        usual way this happens. Building the ids from <code>useId()</code>{' '}
        gives each copy a different value, so each label and input pair stays
        together.
      </p>

      <h3>Bad: the parent rewrites the child&apos;s DOM</h3>
      <p>
        Select the Bad &quot;the parent rewrites the child&apos;s DOM&quot;
        variant and click &quot;Reset chart from the parent&quot;. The heading
        changes to &quot;Chart: reset by the parent&quot;. Now click &quot;Add
        point&quot; inside the chart: the heading returns to its rendered text,
        because the chart rendered again and React wrote its own heading back.
        The DOM edit log keeps the record of what the parent did.
      </p>
      <p>
        Why: the parent holds the chart&apos;s DOM node through a ref and writes{' '}
        <code>heading.textContent</code> by hand. React does not read the page
        back; it keeps its own tree from the previous render and compares the
        next render with that. When the chart&apos;s state changes, React writes
        the heading it believes is there, and the hand-written text is replaced.
        The fix is not a bigger ref or more DOM calls: the chart should expose a
        method such as <code>reset()</code> through{' '}
        <code>useImperativeHandle</code>, and the parent should call that.
      </p>
    </div>
  );
}

export const a10Lesson: Lesson = {
  id: 'a10',
  track: 'advanced',
  lab: 'dashboard',
  title: 'useId, useImperativeHandle and ref as a prop',
  plainGoal:
    'Give each copy of a repeated widget field its own id with useId, expose a single reset() method from a chart with useImperativeHandle, and pass ref as a plain prop in React 19 instead of reaching into the child\u2019s DOM.',
  variants: a10Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Elements panel (duplicate ids)',
      steps: [
        'Open the Bad "two widgets share one id" variant and search the Elements panel for id="name": two inputs match, so the document has a duplicate id.',
        'Inspect the second label: its for attribute is "name" too. In the Console, document.getElementById("name") returns only the first input.',
        'In the Good variant, select each input in turn: their ids differ, and each label\'s for attribute matches the input next to it.',
      ],
    },
    {
      tool: 'Accessibility pane (label association)',
      steps: [
        'In the Good variant inspect the first input: the Accessibility pane shows the name "Widget title" and the hint from aria-describedby.',
        'In the Bad variant inspect the second input: the pane shows no accessible name, because its label points at the first input instead.',
        'Click a label and watch where focus lands: the label whose input is focused is the one whose htmlFor matches that input\'s id.',
      ],
    },
  ],
  versions: {
    same: 'useId is available in React 18 and React 19 and does the same job in both: it returns a stable, unique id for the component instance, for attributes such as htmlFor and aria-describedby. useImperativeHandle also works the same way in both versions: it defines the object that ref.current becomes, and the parent calls only the methods that object exposes.',
    changed: {
      r18: 'A function component that accepted a ref was wrapped in forwardRef: `const ChartPanel = forwardRef((props, ref) => ...)`, and the ref arrived as the second argument, not in props.',
      r19: 'A function component receives ref as a regular prop: `function ChartPanel({ ref })`, and `forwardRef` is no longer needed; react.dev says it will be deprecated in a future release.',
      note: 'The difference is how the ref reaches the component, not how useImperativeHandle exposes methods. A DOM node passed through a ref can still be edited by hand, and React still overwrites that edit the next time it renders a different text there.',
    },
    newIn19: true,
    source: [
      'https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop',
      'https://react.dev/reference/react/useId',
    ],
  },
  review: [
    {
      snippet: `function Field({ label }: { label: string }) {
  return (
    <div>
      <label htmlFor="field">{label}</label>
      <input id="field" />
    </div>
  );
}

function Widget() {
  return (
    <form>
      <Field label="Title" />
      <Field label="Owner" />
    </form>
  );
}`,
      question:
        'Clicking the "Owner" label focuses the "Title" input. What is the cause?',
      choices: [
        'Both Field copies render the same hard-coded id "field", so the second label resolves to the first input',
        'React renders the second Field before the first one',
        'The Owner input needs a value prop to receive focus',
      ],
      answer: 0,
      why: 'An id must be unique in the document. Both labels have htmlFor="field" and both inputs have id="field", so the document resolves the name to the first input and every label focuses it. Calling useId inside Field and building the label, input and hint ids from it gives each copy its own pair.',
    },
    {
      snippet: `function ChartPanel({ ref }: { ref?: Ref<HTMLDivElement> }) {
  const [points, setPoints] = useState([4, 7, 3, 9]);
  return (
    <section ref={ref}>
      <h4>{'Chart: ' + points.length + ' points'}</h4>
      <button onClick={() => setPoints((p) => [...p, 10])}>Add point</button>
    </section>
  );
}

function Dashboard() {
  const chart = useRef<HTMLDivElement>(null);
  function reset() {
    const h4 = chart.current?.querySelector('h4');
    if (h4) h4.textContent = 'Chart: reset';
  }
  return <><ChartPanel ref={chart} /><button onClick={reset}>Reset</button></>;
}`,
      question:
        'The Reset button writes "Chart: reset", but the text returns after the next Add point. What change fixes the cause?',
      choices: [
        'Expose reset() through useImperativeHandle and call ref.current.reset() from the parent',
        'Keep the DOM ref but read the heading after every render',
        'Give the section a key so React stops re-rendering it',
      ],
      answer: 0,
      why: 'The parent edits a DOM node React owns; React compares the next render with its own previous tree, not with the page, so it writes its heading back. useImperativeHandle publishes a reset() method instead of the DOM node, and the method changes the chart state the way any other event does. A key would reset the component, not make the parent\u2019s edit survive.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain useId, useImperativeHandle and passing ref as a prop in React 19. I understand components, props, state, effects, DOM refs, focus and the rules of hooks.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (hard-coded ids in a repeated component, and a parent rewriting a child\u2019s DOM node through a ref), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['semantic-dom'],
  pitfalls: ['forwardref-everywhere'],
  // Section a10 names locate and prevent; they are filled in for the duplicate
  // ids and the parent that writes into the chart's DOM node.
  troubleshooting: {
    locate:
      'Find the control behind the symptom with the Elements panel: a label whose htmlFor names an id that another element already uses resolves to the first match, so clicking it focuses the wrong input. In a repeated component, a hard-coded id is the usual cause; useId gives each copy a different value. For a ref, look at what the ref points at: a DOM node means the parent can reach any element inside the child, while a handle object means it can call only the methods the child exposes.',
    prevent:
      'Never hard-code an id in a component that can render more than once; build the label, input and description ids from useId in that component, and keep them together. Do not hand a child\'s DOM node to a parent for behaviour: expose the smallest method through useImperativeHandle, so the child keeps ownership of its markup and React stays the only writer of the DOM. Use a DOM ref for focus, scroll and measurement, not for writing content.',
  },
};
