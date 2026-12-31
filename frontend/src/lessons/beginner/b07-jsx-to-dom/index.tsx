// Lesson b07: JSX becomes DOM (docs/architecture/lessons-m6-spec.md section b07
// and section 0). The demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5 and 6. The two Bad variants show
// the two links in the chain: an element object becomes a component instance
// (never a plain function call), and a number on the left of && becomes text.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b07Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A recipe card is not a meal. The card lists the ingredients and the steps; the
        cook reads it and puts the meal on the table. In a React page the code you write
        is the card, and what the browser shows is the meal.
      </p>
      <p>
        The card is written in JSX: a mix of JavaScript and tags that looks like HTML,
        with holes for values, such as <code>{'<Counter label="Cups" />'}</code>. React
        reads a tag and makes a small object for it, called an element. The element says
        what kind of thing it is, which values it was given, and where it sits in a list.
        React then turns elements into the boxes the browser shows.
      </p>
      <p>
        A component is a function that returns elements. The Good demo uses one Counter
        component twice: once for Cups and once for Mugs. Each copy has its own number,
        because each element makes its own component instance with its own memory. Under
        the counters, the Element view prints the object: its type is the Counter
        function, its props are the label, and its key is empty here.
      </p>
      <p>
        The Bad demos show two ways the card can be read wrongly. In one, an empty list
        count is written where a list should be, so the page shows a naked 0. In the
        other, the code calls the Counter function itself instead of asking React to
        make a Counter; then the counter&apos;s memory is stored in the wrong place and
        React stops with an error on the very first click.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="jsx">JSX</Term> is syntax, not a runtime: the build rewrites every tag
        into a call that returns a <Term id="react-element">React element</Term>. With
        the automatic JSX runtime, <code>{'<Counter label="Cups" />'}</code> becomes{' '}
        <code>{`jsx(Counter, { label: 'Cups' })`}</code>; the older explicit form is{' '}
        <Term id="create-element">createElement</Term>, and it returns the same shape.
        An element is a plain object with a type, props and key. It is not a DOM node and
        is cheap to make: React keeps it and uses it to build the next tree.
      </p>
      <p>
        A <Term id="component">component</Term> is the function that the element&apos;s
        type names. React calls that function with the element&apos;s{' '}
        <Term id="props">props</Term> and uses the elements it returns. Every element with
        a component type gets its own instance, so the two Counter elements own separate
        state. A <Term id="hook">hook</Term> such as useState stores its value on the
        instance of the component whose render called it. React counts the hooks in call
        order and expects every render of a component to call the same number of hooks in
        the same order.
      </p>
      <p>
        The Element view in the Good demo prints that chain: the type is the Counter
        function, the props are the label, and the key is null. The Bad demos break the
        chain twice. A component called as a plain function puts its hook into the
        caller&apos;s hook list, so the parent&apos;s hook count changes when the counter
        is shown or hidden. And a number on the left of <code>&amp;&amp;</code> is
        returned unchanged and rendered as text.
      </p>
      <p>
        Two details sit on the same chain. JavaScript reserves the word class, so JSX uses
        className for a DOM element&apos;s CSS class, and React warns in development when
        code passes class instead. And creating an element does not touch the DOM:
        createElement only makes the object; React writes the DOM when it renders that
        object.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: zero on screen</h3>
      <p>
        The cup list starts empty, and the page shows a stray <strong>0</strong> where the
        list should be; the line under it says &quot;The list is empty.&quot; Clicking
        &quot;Add two cups&quot; shows the two cups, and clicking &quot;Empty the
        list&quot; brings the 0 back. Nothing crashes and the Console stays quiet, which
        is why this one is easy to miss.
      </p>
      <p>
        Why: the expression is <code>{'{cups.length && <CupList />}'}</code>. The left side
        is a number. When the list is empty that number is 0, and <code>&amp;&amp;</code>{' '}
        returns its left side unchanged, so React renders the number 0 as a text node. A
        non-zero number is true, so a filled list returns and renders the list element.
        The fix is to compare first,{' '}
        <code>{'{cups.length > 0 && <CupList />}'}</code>, or to use a ternary with an
        explicit empty branch. The number 0 is a valid React child, while{' '}
        <code>false</code>, <code>null</code> and <code>undefined</code> render nothing,
        which is exactly why the bug is easy to miss.
      </p>

      <h3>Bad: component called as a function</h3>
      <p>
        Clicking &quot;Show counter&quot; does not show the counter. That first click
        changes how many hooks the parent calls, and React throws:{' '}
        <code>Rendered more hooks than during the previous render.</code> The demo&apos;s
        error boundary catches the error and shows its message, and the Console prints it
        with a line that names the component, ToggleAndCounter. The page itself stays up.
      </p>
      <p>
        Why: the parent writes <code>{`Counter({ label: 'Cups' })`}</code> instead of{' '}
        <code>{'<Counter label="Cups" />'}</code>. Calling the function runs its useState
        inside the parent&apos;s render, so the hook belongs to the parent. The parent
        starts with one hook; showing the counter adds a second, and hiding it would
        remove that second hook again. React counts hooks in call order and compares the
        count with the previous render, so a changed count stops the render. Asking JSX
        for <code>{'<Counter />'}</code> lets React create a separate instance with its
        own hook list, which is what the Good variant does twice.
      </p>
    </div>
  );
}

export const b07Lesson: Lesson = {
  id: 'b07',
  track: 'beginner',
  lab: 'clock',
  title: 'JSX becomes DOM: elements, components and hooks',
  plainGoal:
    'See how JSX becomes element objects, how one component used twice keeps two separate numbers, and why an empty list can print a 0.',
  variants: b07Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console warnings',
      steps: [
        'Open the Console, switch to the Bad "component called as a function" variant and click "Show counter".',
        'The red line reads "Rendered more hooks than during the previous render." and the line further down the same message, "The above error occurred in the <ToggleAndCounter> component.", names the parent whose hook list changed; open that component and look for a hook, or a function that calls hooks, that does not run on every render.',
        'Switch to the Good variant: the Console stays quiet, because each Counter is a separate component with a stable list of hooks.',
        'In development React also warns when a DOM element is given class instead of className; the demos use className, so that warning is absent here.',
      ],
    },
    {
      tool: 'React DevTools > Components',
      steps: [
        'Open React DevTools on the Good variant and find the two Counter components in the Components tree; each one has its own Hooks panel with a single state value.',
        'Switch to the Bad variant. There is no Counter component in the tree, and the parent, ToggleAndCounter, has one state hook.',
        'Click "Show counter": React stops and the error boundary replaces the parent. In the Console, the warning before the error compares the parent\'s hooks: one useState in the previous render, two in the next. The second is the counter\'s, because a called function is not a component instance.',
      ],
    },
  ],
  versions: {
    same: 'JSX and createElement behave the same in React 18 and 19: the tag becomes an element object, a function component is called with its props, and hooks are counted per component instance. Both versions use the automatic JSX runtime and both warn in development about class on a DOM element instead of className.',
    source: [
      'https://react.dev/learn/writing-markup-with-jsx',
      'https://react.dev/learn/your-first-component',
    ],
  },
  review: [
    {
      snippet: `function CupList({ cups }) {
  return (
    <p>
      {cups.length && <ul>{cups.map((cup) => <li key={cup.id}>{cup.name}</li>)}</ul>}
    </p>
  );
}`,
      question: 'The cup list is empty, but the page shows a 0. What is the bug?',
      choices: [
        'cups.length is 0, and 0 && … returns 0, which React renders as text',
        'React always renders the number of children as text, even for an empty list',
        'The <ul> element needs a key when the list is empty',
      ],
      answer: 0,
      why: 'The left side of && is a number, not a yes/no value. With an empty list it is 0, and && returns its left side unchanged, so React gets the valid child 0 and prints it. Comparing first (cups.length > 0) or using a ternary with an explicit empty branch removes the stray number. The <ul> key idea mixes up list item keys, which belong on the items.',
    },
    {
      snippet: `function Page() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && Counter({ label: 'Cups' })}
    </div>
  );
}`,
      question:
        'Clicking Toggle throws "Rendered more hooks than during the previous render". What is the bug?',
      choices: [
        'Counter is called as a function, so its useState belongs to Page and the hook count changes with open',
        'useState cannot be called inside a component that also renders a button',
        'The Counter component needs a key because open can change',
      ],
      answer: 0,
      why: 'Calling Counter() runs the counter\'s hook in Page\'s render. Page calls one hook when open is false and two when it is true, so React sees a different hook count and stops. Rendering <Counter label="Cups" /> gives the counter its own instance and its own hook list, which is stable across toggles. The button and the key have nothing to do with the hook count.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain how JSX becomes DOM: JSX syntax, createElement, React elements, components, props and hooks, and why one component used twice keeps two separate states. I understand functions, objects and the idea that a page is a tree of elements.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['hooks-count-changed', 'zero-on-screen'],
  // The section names locate, inspect and prevent; they are filled in for the
  // called-as-a-function Bad variant.
  troubleshooting: {
    locate:
      'The error appears right after the "Show counter" toggle, and the Console line "The above error occurred in the <ToggleAndCounter> component" names the parent, not the Counter function. React DevTools > Components shows no Counter component under the parent, so the counter never got an instance of its own.',
    inspect:
      'In the Components tree, select the parent before the toggle: its Hooks panel lists one state hook. After the click the error boundary has replaced it, so read the Console: the hook-order warning shows one useState in the previous render and two in the next, and the error reads "Rendered more hooks than during the previous render" and names ToggleAndCounter.',
    prevent:
      'Render a component as an element, <Counter label="Cups" />, and never call it as a function. The react-hooks/rules-of-hooks lint rule reports hooks called conditionally (the same count change from a different cause); the review question to ask is "does every render call the same hooks in the same order?"',
  },
};
