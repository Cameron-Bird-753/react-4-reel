// Lesson b09: ownership, who owns what (docs/architecture/lessons-m6-spec.md
// section b09 and section 0). The demos live beside this file; the lesson text
// follows docs/architecture/lesson-spec.md sections 2, 5 and 6. The Good cart
// has one owner; the Bad demos keep two counts and let a child write into the
// parent's array.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b09Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Think of the shopping list on the fridge. Everyone in the house adds to that one
        list and everyone reads it. When someone writes &quot;milk&quot;, the next person
        sees milk, and the list in the basket matches the list on the fridge.
      </p>
      <p>
        Now imagine that everyone keeps their own list in a pocket. One person writes
        &quot;milk&quot; on their copy; the other person&apos;s copy still says nothing.
        Both are sure their list is right, and the two lists disagree. Most confusing
        screens are made this way: the same fact kept in more than one place.
      </p>
      <p>
        A React page works like the fridge list when one part owns the fact. The Good demo
        is a shop page where one component owns the cart. The header reads the number from
        that cart, the cart panel reads the same cart, and the buttons only ask the owner to
        add something. The count and the list always agree, because there is only one list.
      </p>
      <p>
        The Bad demos show the two ways the pocket lists appear. In the first, the header
        and the cart panel each keep their own count, so one says 0 while the other says 2.
        In the second, a product row writes into the cart the parent owns without telling
        it, so the screen keeps the old number until something unrelated happens to redraw
        the page.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="state">State</Term> is the data a component remembers between renders.
        The component that calls <code>useState</code> is the <Term id="owner">owner</Term>{' '}
        of that value: it is the only component that writes it, and it passes it down
        through props. That is the{' '}
        <Term id="single-source-of-truth">single source of truth</Term>. When two places on
        the screen need the same value, the value lives in one component and both places
        read it; neither place keeps a second copy.
      </p>
      <p>
        When two sibling components need to share a value, the state moves up to the closest
        common parent. That is <Term id="lifting-state-up">lifting state up</Term>: the
        parent becomes the owner, and the children receive the value as props. A child that
        needs to change the value calls a{' '}
        <Term id="callback-prop">callback prop</Term> the parent passed down, for example{' '}
        <code>onAdd(id)</code>. The parent runs its own state setter and hands down the new
        value, so one render updates every reader. This is the same one-way data flow as
        lesson b08, seen from the side of the value instead of the prop.
      </p>
      <p>
        The Good demo puts the cart in <code>ShopPage</code>: <code>cart</code> is a single{' '}
        <code>useState</code> hook, <code>Header</code> and <code>CartPanel</code> receive
        the count and the items as props, and <code>ProductRow</code> calls{' '}
        <code>onAdd(id)</code>. The Bad &quot;two cart counts&quot; demo instead calls{' '}
        <code>useState</code> in both <code>Header</code> and <code>CartPanel</code>. Each
        call creates a separate hook with its own value, so an update in one component has
        no path to the other. The Bad &quot;child pushes&quot; demo receives the parent
        array as a prop and calls <code>items.push(product)</code>. That changes the array
        but runs no state setter, so React is never told about the change and schedules no
        render; the stale count stays on screen until an unrelated state change renders the
        parent again.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: two cart counts</h3>
      <p>
        Select the Bad &quot;two cart counts&quot; variant, then click &quot;Add Desk
        lamp&quot; and &quot;Add Notebook&quot;. The cart panel says &quot;Cart panel: 2
        items&quot; while the header still says &quot;Header: 0 items&quot;. In React
        DevTools &gt; Components select <code>Header</code>: its hooks show a state value of
        0. Select <code>CartPanel</code>: a separate hook shows 2. The State &amp; leaks
        panel lists both count hooks side by side.
      </p>
      <p>
        Why: the same fact, the number of items in the cart, is stored twice. Each component
        called <code>useState</code> for it, so each owns a different value, and the product
        rows can only update the copy inside their own panel. The header is not broken; it
        is faithfully showing its own copy, which no one changes. The fix is to lift the
        cart to <code>ShopPage</code>, the common parent, and pass the count and the items
        down so both displays read the same state.
      </p>

      <h3>Bad: a child pushes into the parent array</h3>
      <p>
        Select the Bad &quot;a child pushes into the parent array&quot; variant and click
        &quot;Add Desk lamp&quot;. Nothing on screen changes and the count stays &quot;Cart:
        0 items&quot;. Now click &quot;Show delivery note&quot;: the note appears and the
        count jumps to &quot;Cart: 1 item&quot;. In React DevTools the parent&apos;s state
        already holds a longer array after the add, even though the DOM did not update at
        the time.
      </p>
      <p>
        Why: <code>ProductRow</code> receives the parent&apos;s array as a prop and calls{' '}
        <code>items.push(product)</code>. Props are read-only: the child changes an object
        the parent owns and never calls a state setter, so React has no update to schedule
        and no reason to render. The delivery-note toggle changes a different piece of state
        in the parent; that render finally reads the longer array and shows the new count.
        The fix is a callback prop: the row asks the owner to add the product, and the owner
        replaces its array with a new one through its own setter.
      </p>
    </div>
  );
}

export const b09Lesson: Lesson = {
  id: 'b09',
  track: 'beginner',
  lab: 'shop',
  title: 'Ownership: who owns what',
  plainGoal:
    'See how one owner for a value keeps every display in step, and what happens when two components keep their own copy or a child writes into the parent data.',
  variants: b09Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools > Components: the "rendered by" chain and hooks',
      steps: [
        'Select Header in the Components tree. The owners chain ("rendered by") shows ShopPage above it, and its props show the count ShopPage passed down.',
        'Select CartPanel in the same tree. It is also rendered by ShopPage and reads the same cart through props.',
        'Switch to the Bad "two cart counts" variant and select each component: neither receives a count from ShopPage, and each has a state hook of its own.',
      ],
    },
    {
      tool: 'React DevTools > Components > hooks (the State tab in the panels)',
      steps: [
        'In the Bad "two cart counts" variant, select Header and read its first hook: State 0. Then select CartPanel and read its first hook: State 2.',
        'Two count hooks in two components means two owners; an add that updates one cannot update the other.',
        'Compare the Good variant: only ShopPage has a cart state hook, and Header and CartPanel show no count hook at all, because they read props.',
      ],
    },
    {
      tool: 'Troubleshooting step 3: walk up to the owner',
      steps: [
        'Start at the wrong number: the header says 0 while the panel says 2.',
        'Select the component that shows it and follow "rendered by" upwards, asking at each step: does this component hold the value in state, or does it only receive it?',
        'Stop at the component whose state the value comes from. If no component above the wrong display can change that value, the display owns a copy that should be lifted to a common parent.',
      ],
    },
  ],
  versions: {
    same: 'Ownership works the same in React 18 and 19: the component that calls useState owns the value, a second useState call in another component makes a separate value instead of sharing the first, and lifting state to a common parent is the same fix in both versions. React DevTools shows the owners chain and the hooks the same way.',
    newIn19: false,
    source: 'https://react.dev/learn/sharing-state-between-components',
  },
  review: [
    {
      snippet: `function Header() {
  const [count] = useState(0);
  return <p>Cart: {count} items</p>;
}

function CartPanel() {
  const [count, setCount] = useState(0);
  return (
    <section>
      <p>Cart panel: {count} items</p>
      <button onClick={() => setCount(count + 1)}>Add one</button>
    </section>
  );
}`,
      question:
        'After two clicks on "Add one" the panel says 2 items, but the header still says 0. What is the bug?',
      choices: [
        'Each component owns a separate count, so the panel update cannot reach the header copy',
        'The header needs an effect that copies the panel count after every render',
        'The header should pass a key to the cart panel',
      ],
      answer: 0,
      why: 'Every useState call creates its own state value. The click updates the panel copy, and the header copy is a different value that nothing changes. Lifting the count to a common parent and passing it down to both components gives them one owner, so one update reaches both displays.',
    },
    {
      snippet: `function ProductRow({ product, items }) {
  return (
    <button onClick={() => items.push(product)}>
      Add {product.name}
    </button>
  );
}

function Cart() {
  const [items] = useState([]);
  return <ProductRow product={{ name: 'Lamp' }} items={items} />;
}`,
      question:
        'Clicking the button changes the array, but the count on screen stays the same until an unrelated state change. What is the bug?',
      choices: [
        'The child mutates the parent array without a state setter, so React schedules no render',
        'push is asynchronous and needs an await',
        'An array cannot be passed to a component as a prop',
      ],
      answer: 0,
      why: 'The array belongs to the parent, and the child changes it directly. No state setter runs, so React never schedules a render. The owner must replace the array with a new one through its setter, and the child must ask for that through a callback prop.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain state ownership, single source of truth, lifting state up and callback props. I understand components, props, one-way data flow and useState.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (two components each keeping a copy, and a child mutating the parent's array), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'data-flow'],
  pitfalls: ['two-places-different-values'],
  // The section names describe, locate, owner (with the component names),
  // inspect and prevent; they are filled in for the Bad two cart counts variant.
  troubleshooting: {
    describe:
      'After adding two products, the cart panel says "Cart panel: 2 items" while the header says "Header: 0 items". Expected: both show 2 items, because they describe the same cart.',
    locate:
      'The wrong number is in the header paragraph. Select it with the React DevTools picker; React DevTools > Components highlights Header, and the panels keep showing CartPanel at 2 items.',
    owner:
      'Header owns its own count hook (state 0) and CartPanel owns another count hook (state 2). The page component above them, ShopPage in the Good variant, owns no cart in this Bad variant, so there is no shared owner both displays could read.',
    inspect:
      'In React DevTools > Components, select Header and read its hooks: State 0 after two adds. Select CartPanel: State 2. Its props contain no count from the parent, which confirms that each component keeps a private copy rather than reading shared state.',
    prevent:
      'Give the cart one owner: lift the cart state to ShopPage, pass the count and the items down as props, and let ProductRow call an onAdd callback. Add a test that adds two items and asserts the header and the panel show the same number, so two owners cannot come back unnoticed.',
  },
};
