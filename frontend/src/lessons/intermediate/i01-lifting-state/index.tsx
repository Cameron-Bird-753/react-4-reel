// Lesson i01: Lifting state and a single source of truth
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m13-spec.md section i01). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6, 10 and 11. One component owns the filter and the selection; the children
// receive them as props, so no copy can drift.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i01Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Two people share a shopping list. One keeps the list in a pocket, the other
        writes a second copy on the fridge. When one of them adds milk, only one copy
        changes, and the two lists disagree about what to buy.
      </p>
      <p>
        React has the same trouble when two components each keep a copy of the same
        value. The fix is easy to say: keep one list. One component owns the value, and
        every other component reads it from there. In the Shop demo, ShopPage owns the
        filter and the selected product; FilterBar, ProductList and DetailPane only
        receive them, and they report back when the learner changes something.
      </p>
      <p>
        The Good demo has a &quot;Who owns what&quot; box that names the owner of each
        value. The two Bad demos show the other choice: a list that copies the filter
        once and then ignores it, and a list and a detail pane that each keep their own
        selected product. In both, the screen ends up answering the same question in
        two different ways.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="lift-state-up">Lifting state up</Term> means moving a value to the
        closest common parent of the components that need it. In this lesson ShopPage
        owns <code>filter</code> and <code>selectedId</code>. FilterBar receives the
        filter and an <code>onChange</code> callback, ProductList receives the visible
        products, the selection and an <code>onSelect</code> callback, and DetailPane
        receives the selection. A{' '}
        <Term id="controlled-component">controlled component</Term> keeps no state of
        its own for the value: it renders the prop it was given and calls the callback
        when the user acts. The select in FilterBar is a controlled component.
      </p>
      <p>
        Two rules make the Good demo hold together. First, every value has exactly one
        owner: the component that calls <code>useState</code> for it. Second, every
        other copy is calculated from that owner during render instead of being stored
        in a second <code>useState</code>. The visible products are filtered from{' '}
        <code>filter</code> on every render, and the owner repairs{' '}
        <code>selectedId</code> when a new filter would hide the selected product.
      </p>
      <p>
        This tree is shallow, so passing the values down one level is cheap. In a
        deeper tree the same props travel through components that do not use them; that
        is <Term id="prop-drilling">prop drilling</Term>. It still has one owner and it
        stays easy to trace. Composition or context (i06) can shorten the path later
        without letting a second owner appear.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: filter copied into child state</h3>
      <p>
        Select &quot;Bad: filter copied into child state&quot; and change the filter
        to Garden. The page text says &quot;Page filter: garden&quot;, and the product
        list still shows all four products and says &quot;List filter: all&quot;.
        Nothing crashed; the list simply stopped listening.
      </p>
      <p>
        ProductList read the filter prop once, in{' '}
        <code>useState&lt;Filter&gt;(filter)</code>, when it mounted. That call made a
        copy that belongs to the child. When ShopPage renders again with a new filter,
        the prop on ProductList changes, but React does not re-run the initialiser of
        an existing <code>useState</code>. The child keeps rendering its mount-time
        copy, so the list and the page disagree about which filter is active.
      </p>

      <h3>Bad: selection in two places</h3>
      <p>
        Select &quot;Bad: selection in two places&quot;. Both panes start on Mug.
        Change the filter to Garden: the list moves its selection to Trowel, the first
        garden product, while the detail pane still says Mug. The list and the detail
        pane now show two different selected names.
      </p>
      <p>
        ProductList and DetailPane each call <code>useState</code> for{' '}
        <code>selectedId</code>, so there are two owners of one idea. The list repairs
        its own copy in an effect when the filter changes; the detail pane has no such
        effect, and neither child hears the other. No component above them owns the
        selection, so nothing can reconcile the two values.
      </p>

      <h3>Good: one owner</h3>
      <p>
        The Good variant keeps both values in ShopPage. FilterBar is controlled,
        ProductList and DetailPane read props, and the selection is repaired where it
        is owned. Changing the filter and clicking a product keep the list, the detail
        pane and the &quot;Who owns what&quot; box in step because there is only one
        copy of each value to change.
      </p>
    </div>
  );
}

export const i01Lesson: Lesson = {
  id: 'i01',
  track: 'intermediate',
  lab: 'shop',
  title: 'Lifting state and a single source of truth',
  plainGoal:
    'Keep a shared value in one component, pass it down as props, and let every display read that one copy, so a filter, a selection or any other fact cannot drift between two components.',
  variants: i01Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools > Components > hooks, one component at a time',
      steps: [
        'Select ProductList and read its hooks. A hook that holds the same value as a prop, such as copiedFilter, is a copy, not the owner.',
        'Select the component above it, ShopPage, and read its hooks. The filter and selectedId there are the live values.',
        'Repeat for every component that displays the value. If two components each hold a hook for it, or a child hook never changes when its prop does, you have found the copies.',
      ],
    },
    {
      tool: 'The "rendered by" chain in React DevTools',
      steps: [
        'Start at the display that is wrong and follow "rendered by" upwards, one component at a time.',
        'At each step ask whether the component owns the value (does it call useState?) or only receives it through props.',
        'If no component above the wrong display can change the value, there is no single owner; lift the value to the closest common parent.',
      ],
    },
  ],
  versions: {
    same: 'Lifting state up, controlled components and one-way data flow are the same in React 18 and 19: the owner calls useState, props carry the value down, callbacks carry changes up, and no version-specific API is involved. react.dev\'s page on sharing state between components describes the same pattern for both versions.',
    source: 'https://react.dev/learn/sharing-state-between-components',
  },
  review: [
    {
      snippet: `function FilteredList({ filter }: { filter: string }) {
  const [listFilter] = useState(filter);
  const products = productsFor(listFilter);
  return <List items={products} />;
}`,
      question:
        'A filter change in the parent does not change this list. Which line causes it, and what should the component do instead?',
      choices: [
        'useState(filter) copies the prop once, when the list mounts; render from filter directly, or keep the filter only in the parent',
        'productsFor(listFilter) causes it; the list should filter by the selected product instead',
        'Nothing is wrong; a child receives every new prop through its useState initialiser',
      ],
      answer: 0,
      why: 'useState(filter) runs its initialiser only on the first render. Later prop changes do not re-run it, so listFilter keeps the mount-time value forever. A controlled child reads the prop during render, and the owner is the one place that stores the filter.',
    },
    {
      snippet: `function ShopPage() {
  return (
    <>
      <ProductList />
      <DetailPane />
    </>
  );
}

function ProductList() {
  const [selectedId, setSelectedId] = useState('mug');
  // ...
}`,
      question:
        'ProductList and DetailPane each call useState(\'mug\') for the selected product. What is the smallest change that keeps them in agreement?',
      choices: [
        'Lift selectedId into ShopPage, pass it to both children as a prop, and pass an onSelect callback to ProductList',
        'Read ProductList state from a module-level variable inside DetailPane',
        'Add an effect in DetailPane that copies ProductList state on a timer',
      ],
      answer: 0,
      why: 'Two useState calls are two owners. The smallest fix is to move the selection to the closest common parent, pass the value down and pass the change back up. A module variable or a copying effect only hides the second owner and can still drift.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain lifting state up and a single source of truth. I understand function components, props, one-way data flow, useState and the idea that every value has an owner.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'data-flow'],
  pitfalls: ['props-copied-into-state'],
  // The section names the owner, inspect and prevent steps.
  troubleshooting: {
    owner:
      'Owner: both values live in ShopPage, which calls useState for filter and selectedId. FilterBar, ProductList and DetailPane only receive props. If a child calls useState for the same value, that hook is a copy, not the owner.',
    inspect:
      'Inspect: in React DevTools > Components select ShopPage and read filter and selectedId. Then select each child and compare its props with any hook of the same shape. In the copied-filter variant the child hook stays at its mount-time value while the prop moves on; in the two-selections variant there is no selection prop at all: ProductList and DetailPane each have a selectedId hook of their own, and DetailPane\'s never changes.',
    prevent:
      'Prevent: keep one owner, calculate display values during render, and add a test that changes the filter and checks both the list and the detail pane. A review of every useState whose initial value is a prop catches this early.',
  },
};
