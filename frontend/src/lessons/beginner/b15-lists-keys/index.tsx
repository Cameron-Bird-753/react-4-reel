// Lesson b15: lists and keys (docs/architecture/lessons-m7-spec.md section b15
// and section 0). The demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5, 6 and 11. The Good shop keeps
// a note with its product by keying each row with the product id; the Bad
// demos key by index, by Math.random() and by nothing at all.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b15Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a cloakroom. Every coat gets a name tag with its owner&apos;s
        name. When the coats are moved, each coat keeps its own tag, so the
        scarf in the pocket stays with the right person. Now imagine numbering
        the hooks instead. Coat one goes on hook one, coat two on hook two, and
        so on. When the coats are re-sorted, the number stays on the hook, not
        on the coat, so the note in a pocket now points at somebody else&apos;s
        coat.
      </p>
      <p>
        React renders a list by asking for one row per item. It needs a name tag
        for each row, called a key. The key tells React which row is which when
        the list changes. When the key is the product id, the row moves with its
        product. When the key is the row number, the row stays where the number
        is, so the text you typed can jump to a different product.
      </p>
      <p>
        The Good demo writes a note for Tea Tin, deletes the first product and
        sorts by price. The note stays in Tea Tin&apos;s row, because its key is
        the product id. The three Bad demos show the other outcomes: with index
        keys the note appears under another product; with a random key every
        render rebuilds the rows, so the note input loses focus after one
        character; with no key at all React warns in the Console and treats the
        rows by position.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="list-rendering">List rendering</Term> turns an array into an
        array of elements, usually with <code>map</code>. Each element in that
        array needs a <Term id="key">key</Term>: a string or number that is
        stable for the item and unique among its siblings. The key is not a
        prop and is not passed to the component; React reads it while it
        compares the new children with the previous ones.
      </p>
      <p>
        <Term id="reconciliation">Reconciliation</Term> matches the new element
        tree against the tree from the previous render. For a list, React looks
        up each new child by its key and reuses the matching old row, moving the
        existing DOM node and its state. A row without a key is matched by its
        position. So the key is the row&apos;s{' '}
        <Term id="identity">identity</Term>: two renders of the same product with
        the same id are the same row, even when the array order changed.
      </p>
      <p>
        An index key makes the identity the position, so after a sort React
        keeps the row at position 1 and gives it a different product: the
        uncontrolled note input is the same DOM node, with the same text, under
        a new heading. <code>key={'{Math.random()}'}</code> makes a new identity
        on every render, so React cannot match any old row and removes and
        re-creates all of them; a focused input is destroyed. Omitting the key
        entirely leaves React with position as the fallback and logs the
        unique-key warning in development. Duplicate keys have the same effect:
        React warns and can drop or reuse the wrong rows.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: index keys</h3>
      <p>
        Select the Bad &quot;index keys&quot; variant and type &quot;milk
        first&quot; in the &quot;Note for Tea Tin&quot; field. Press &quot;Sort
        by price&quot;: Tea Tin moves to the first row, but &quot;milk
        first&quot; now sits in the &quot;Note for Dawn Watch&quot; field. The
        React DevTools keys on the rows are still 0, 1 and 2, unchanged by the
        sort, and the note input did not move because React reused the row at
        that position.
      </p>
      <p>
        Why: <code>key={'{index}'}</code> says the row at position 2 is always
        the third row. Sorting changes which product is at each position, but
        React keeps the DOM node, the input and its text where they were.
      </p>

      <h3>Bad: random keys</h3>
      <p>
        Select the Bad &quot;random keys&quot; variant and type one character
        in a note field. The field loses focus after that character, and in the
        DOM panel every row flashes as removed and added. Typing in the filter
        rebuilds all the rows too; the filter field itself keeps focus, because it
        is outside the list.
      </p>
      <p>
        Why: <code>key={'{Math.random()}'}</code> produces a different value on
        every render, so no new row ever matches an old one. React unmounts the
        whole list and mounts a new one, and the input that had focus disappears
        with its row.
      </p>

      <h3>Bad: missing key</h3>
      <p>
        Select the Bad &quot;missing key&quot; variant and read the Console:
        React logs that each child in a list should have a unique
        &quot;key&quot; prop. The rows have no keys in React DevTools. Type a
        note in Tea Tin and sort: the note follows the position, just like the
        index-key version.
      </p>
      <p>
        Why: without a key React has no identity to match rows by and falls back
        to the position, so it cannot keep a row with its product. The warning
        is development-only; production silently does the same positional
        match.
      </p>
    </div>
  );
}

export const b15Lesson: Lesson = {
  id: 'b15',
  track: 'beginner',
  lab: 'shop',
  title: 'Lists and keys',
  plainGoal:
    'Type a note in a product row, then sort and delete rows: with a product key the note stays with its product, while index keys, random keys and a missing key put it in the wrong row or throw the rows away.',
  variants: b15Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'DOM panel: added / removed rows',
      steps: [
        'Select the Good variant, type a note in Tea Tin and press "Sort by price": the DOM panel logs whole <li> rows as removed and added, which is how a move shows up there. No text inside a row changes, and the note travels with Tea Tin.',
        'Switch to the Bad "random keys" variant, open the DOM panel and type one character in a note: the log lists every row as removed and added, and the new rows flash green, because React removes the old nodes and adds new ones.',
        'Compare with the Bad "index keys" variant after a sort: no row is added or removed, because React remains convinced the positions are the same rows.',
      ],
    },
    {
      tool: 'React DevTools: the key on each row',
      steps: [
        'Open the Components panel, select a product row and read its key: with the Good variant the key is the product id, such as "tea-tin".',
        'Select the Bad "index keys" variant and sort: the keys stay 0, 1 and 2 while the product names change underneath them, which is the mismatch.',
        'Select the Bad "missing key" variant: the rows have no key, and the Console carries the warning that names the list.',
      ],
    },
    {
      tool: 'Console: the unique-key warning',
      steps: [
        'Select the Bad "missing key" variant and read the Console: "Each child in a list should have a unique key prop" names the list that needs keys.',
        'Read the end of the warning, "Check the render method of `MissingKey`.": it names the component whose map call renders the rows. Add key={product.id} on the row there.',
        'Rerun the sort: the warning is gone, and the note stays with its product in the DOM panel and React DevTools.',
      ],
    },
  ],
  versions: {
    same: 'Keys are React\u2019s identity for list items, and they work the same in React 18 and 19: a key must be stable, unique among its siblings, and it is not passed to the component as a prop. Both versions match keyed rows by key and unkeyed rows by position, and both warn in development about a missing key. The fix is the same in both: key={item.id} on the element returned by map.',
    source: 'https://react.dev/learn/rendering-lists',
  },
  review: [
    {
      snippet: `function Notes() {
  return (
    <ul>
      {products.map((product, index) => (
        <li key={index}>
          <h4>{product.name}</h4>
          <input defaultValue="" />
        </li>
      ))}
    </ul>
  );
}`,
      question: 'What happens to the typed text when the products are sorted?',
      choices: [
        'The text stays at its old position and appears under another product',
        'The text follows the product because the index is the identity',
        'Nothing happens, because the input is uncontrolled',
      ],
      answer: 0,
      why: 'Index keys identify a row by position, so React reuses the row at that position for the product that moves there; the key must be the product id, not the index.',
    },
    {
      snippet: `function Notes() {
  return (
    <ul>
      {products.map((product) => (
        <li key={Math.random()}>
          <h4>{product.name}</h4>
          <input value={note} onChange={changeNote} />
        </li>
      ))}
    </ul>
  );
}`,
      question: 'Why does the input lose focus while the learner types?',
      choices: [
        'Each render gives the row a new key, so React removes it and builds a new one',
        'The input needs a defaultValue prop to keep focus',
        'The list needs an index in the map callback',
      ],
      answer: 0,
      why: 'A random key is a new identity on every render: React cannot match the old row to the new one and replaces the whole row, so the focused input is gone.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain lists and keys. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (index keys, and random or missing keys), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: [
    'typed-text-jumps-row',
    'missing-key-warning',
    'duplicate-key-items-vanish',
    'whole-list-flashes',
    'state-leaks-wrong-item',
  ],
  // The section names locate, inspect and hypothesis; they are filled in for
  // the index-key bug.
  troubleshooting: {
    locate:
      'The wrong value is the note input in a product row of the Shop list in index-keys.bad.tsx. Find the list component in React DevTools (it renders the <ul>), then read the key on each row: the key is the array index, so the product name and the key disagree after a sort.',
    inspect:
      'In React DevTools, select a row before and after "Sort by price": the key stays 0, 1 or 2 while the product heading changes. In the DOM panel no row is removed or added, which shows React reused the same nodes. The note text lives in an uncontrolled input, so it stays with the DOM node, not with the product data.',
    hypothesis:
      'Hypothesis: the note moves because the key is the row position, not the product. Change only the key to key={product.id}, reproduce the sort, and the note stays with Tea Tin; the DOM panel now logs whole rows moving (removed and added back) instead of the text inside them changing.',
  },
};
