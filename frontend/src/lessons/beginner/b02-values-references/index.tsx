// Lesson b02: JS: values, references, copying (docs/architecture/curriculum.md,
// beginner track, no lab; docs/architecture/lesson-spec.md sections 2 and 5).
// The demos live beside this file; `variants.ts` collects them so the
// "Changing a copy also changes the original" Field Guide entry shows the same
// Good and same-object code.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b02Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A box can hold a number, and then the box holds that number. If you write{' '}
        <code>b = a</code>, b gets its own copy of the number, and changing b leaves a
        alone.
      </p>
      <p>
        A box can also hold a team card: a thing with named parts, like a title and a
        list of tags. Then the box does not hold the card; it holds a way to find the
        card. If you write <code>copy = original</code>, copy gets another way to the
        same card. There is still one card, so renaming &quot;the copy&quot; renames it
        for both names.
      </p>
      <p>
        The <code>===</code> check asks whether two names lead to the same card. It does
        not compare what is written on the cards. Two separate cards with the same title
        and tags are still two cards.
      </p>
      <p>
        A spread writes a new card: <code>{'{ ...original }'}</code> makes a new outer
        card, but the list of tags inside is still the original list. Adding a tag
        through the copy adds it to the original list too. To copy one level deeper,
        copy the list as well: <code>{'{ ...original, tags: [...original.tags] }'}</code>.
      </p>
      <p>
        The Good demo does the full copy. &quot;Bad: same object&quot; only adds a second
        name. &quot;Bad: shallow copy&quot; makes a new outer card but keeps sharing the
        tags.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        JavaScript copies <Term id="primitive">primitives</Term> by value and objects,
        arrays and functions by <Term id="reference">reference</Term>.{' '}
        <code>const copy = original</code> copies the reference, so both bindings point
        at one object; a property write through either name is visible through the
        other.
      </p>
      <p>
        <Term id="strict-equality">Strict equality</Term> (<code>===</code>) compares
        primitives by value and objects by reference. <code>a === b</code> is true only
        when both names point at the same object; two separate object literals with
        equal properties are not equal.
      </p>
      <p>
        Object <Term id="spread">spread</Term> (<code>{'{ ...original }'}</code>) creates
        a new outer object whose property values are copied from the original. It is a{' '}
        <Term id="shallow-copy">shallow copy</Term>: nested objects and arrays keep their
        references, so <code>copy.tags.push('night')</code> also changes{' '}
        <code>original.tags</code>. Copy the nested array as well (
        <code>{'{ ...original, tags: [...original.tags] }'}</code>) or use a{' '}
        <Term id="deep-copy">deep copy</Term> such as{' '}
        <code>structuredClone(original)</code>, which copies the whole tree and shares
        nothing.
      </p>
      <p>
        React compares state with <code>Object.is</code>, which is reference equality for
        objects. React 18 and 19 both expect a new object for a state update: mutating
        the object you already have does not register as a change. This lesson keeps the
        demos in plain JavaScript; the React consequence appears once state and props
        arrive.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: same object</h3>
      <p>
        Click &quot;Copy and rename&quot;. The original and the copy both show{' '}
        <code>{'{"title":"Dawn Watch (copy)"}'}</code> and both tag lists gain{' '}
        <code>night</code>, and the output says <code>original === copy: true</code>. The
        title was changed once, but it changed for both names.
      </p>
      <p>
        Why: <code>const copy = original</code> copies the reference, not the object.
        There is one object with two names, so writing through copy writes to the object
        original still points at.
      </p>

      <h3>Bad: shallow copy</h3>
      <p>
        Click &quot;Copy and rename&quot;. The titles now differ: the original keeps{' '}
        <code>Dawn Watch</code> and the copy shows <code>Dawn Watch (copy)</code>. But
        both tag lists show <code>{'["ford","river","night"]'}</code>, and the output says{' '}
        <code>original.tags === copy.tags: true</code>. The new tag appeared in the
        original too.
      </p>
      <p>
        Why: <code>{'{ ...original }'}</code> creates a new outer object, but the tags
        property still points at the original array. Copying one level did not copy the
        list inside.
      </p>
    </div>
  );
}

export const b02Lesson: Lesson = {
  id: 'b02',
  track: 'beginner',
  lab: 'none',
  title: 'JS: values, references, copying',
  plainGoal:
    'Copy an object the right way, then watch two Bad copies change the original behind your back.',
  variants: b02Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console (this demo)',
      steps: [
        'Open the browser DevTools and select the Console tab.',
        'Select the Good variant and click "Copy and rename": the output ends with original === copy: false and original.tags === copy.tags: false.',
        'Select "Bad: same object" and click again: original === copy is true, and both names show the new title.',
        'Select "Bad: shallow copy": the titles differ, but original.tags === copy.tags is true.',
      ],
    },
    {
      tool: 'Console (by hand)',
      steps: [
        'In the Console, create a card and a shallow copy: const a = { title: "Dawn Watch", tags: ["ford", "river"] }; const b = { ...a };',
        'Run console.log(a === b) and console.log(a.tags === b.tags): the outer object is new, the tags array is not.',
        "Log snapshots with console.log(JSON.stringify(a), JSON.stringify(b)) rather than the objects themselves: the Console shows an object's current contents when you expand it, so a later change can rewrite what you think you saw.",
        'Run b.tags.push("night") and log the JSON snapshots again: both now contain the new tag.',
      ],
    },
  ],
  versions: {
    same: 'Copying and === are plain JavaScript, not React APIs. React 18 and 19 both compare objects by reference when they decide whether state changed, so both versions expect a state update to receive a new object rather than a mutated one.',
    source: 'https://react.dev/learn/updating-objects-in-state',
  },
  review: [
    {
      snippet: `const original = { title: 'Dawn Watch', tags: ['ford'] };
const copy = { ...original };
copy.tags.push('night');
console.log(original.tags);`,
      question: 'What does the Console show for original.tags?',
      choices: [
        "['ford', 'night'], because the spread copied the outer object but the tags array is shared",
        "['ford'], because the spread made an independent copy",
        'undefined, because the spread removed the tags property',
      ],
      answer: 0,
      why: 'Object spread copies one level. The new object has its own title property, but tags still points at the original array, so pushing through copy changes original.tags as well.',
    },
    {
      snippet: `function rename(card) {
  card.title = 'Night Watch';
  return card;
}
const original = { title: 'Dawn Watch' };
const copy = rename(original);`,
      question: 'What does console.log(original === copy) show?',
      choices: [
        'true, because rename changed the card in place and returned the same object',
        'false, because the function returned a new object',
        'undefined, because card is a copy of original',
      ],
      answer: 0,
      why: 'Passing and returning an object passes the reference. rename writes to the one object, so original and copy are two names for it and the === check is true.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain values, references and copying in plain JavaScript. I understand variables, objects and arrays.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['copy-changes-original'],
  troubleshooting: {
    describe:
      'Expected: renaming the copy leaves the original with its old title and tags. Actual: on "Bad: same object" both names show the new title; on "Bad: shallow copy" the new tag appears in both tag lists.',
    locate:
      'The demo output lines: compare the "original:" and "copy:" JSON strings, then read the two === answers.',
    inspect:
      'Read original === copy and original.tags === copy.tags. True means the two names point at the same object or at the same nested array.',
    hypothesis:
      'If both titles changed, the copy is another name for the same object; if only the tags changed, the outer object was copied but the nested array was shared. Replace the assignment with a spread and the nested array with its own spread, then click again.',
    prevent:
      'Copy every level you change, check nested references with ===, and add a demo test that asserts the original is unchanged after the copy is renamed.',
  },
};
