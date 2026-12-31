// Lesson b12: useState keeps a snapshot of state
// (docs/architecture/lessons-m6-spec.md section b12 and section 0). The demos
// live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5 and 6. The Good demo stacks three updater calls,
// grows a list with a new array and updates a profile with a new object; the
// Bad demos read the same old state three times, change an array in place and
// replace an object with a partial one.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b12Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A scoreboard is painted on a wall, and someone takes a photo of it. The photo shows
        &quot;3&quot;. Now think of the next three updates as writing &quot;+1&quot; three
        times on that same photo with a marker. Each time you look at the photo you still see
        &quot;3&quot;, so &quot;+1&quot; three times on one photo gives 4, not 6. To get 6
        you need a new photo after each change, taken from the scoreboard as it is now.
      </p>
      <p>
        React works the same way. Each time a component runs, it gets a photo of its state:
        the values for that render. When you call the setter, React does not change the photo
        in your hand. It writes down what should happen, and later it runs the component again
        with a fresh photo that includes the change. A click handler that ran with
        &quot;count is 0&quot; keeps seeing 0 until it finishes, even if it set the count three
        times.
      </p>
      <p>
        The Good demo uses the updater form <code>setCount((value) =&gt; value + 1)</code>,
        which tells React &quot;add one to whatever the count is when you get to it&quot;. The
        three calls then stack: 0, 1, 2, and the next photo shows 3. The todo list and the
        profile follow the same rule for objects: instead of pushing into the array or
        changing a field, they make a <em>new</em> array or a <em>new</em> object from the old
        one, and give that to the setter.
      </p>
      <p>
        The Bad demos are the three ways this goes wrong. In the first, &quot;+3&quot; reads
        the same old count three times, so the score goes up by one. In the second, a new todo
        is pushed into the array that is already in state and the same array is set again, so
        the list on screen does not change until something else makes the component render. In the third, changing the name replaces the whole
        profile with an object that has only a name, so the email disappears.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="use-state">useState</Term> returns two things: the value for this render and
        a setter. Calling the setter does not change the value the current render is using; it
        tells React that the component should <Term id="re-render">re-render</Term>, and the
        next render receives the new value. Until that render happens, the only value the
        running code can read is the one it started with, so a single render is a{' '}
        <Term id="state-snapshot">state snapshot</Term>: <code>count</code> is a constant for
        the whole function body, its handlers and any effects created in that render.
      </p>
      <p>
        A setter accepts a value or an <Term id="updater-function">updater function</Term>.
        With <code>setCount(count + 1)</code> the expression is evaluated immediately, before
        React does anything, so three calls queue the same result three times and the last one
        wins. With <code>setCount((value) =&gt; value + 1)</code> React queues the function,
        and when it processes the queue for the next render it calls each updater with the
        result of the previous one. That is why three updater calls add three.
      </p>
      <p>
        For arrays and objects, React decides whether an update changes anything by comparing
        the next value with the current one (by reference). Pushing into an array keeps the
        same reference, so <code>setItems(items)</code> with the very same array is a no-op:
        no render, and the screen keeps its old copy. The fix is an{' '}
        <Term id="immutable-update">immutable update</Term>: build a new array (
        <code>[...items, item]</code>) or a new object (<code>{'{ ...profile, name }'}</code>)
        from the old value. The new reference is what tells React there is something to show,
        and the spread also keeps the fields and items you did not change.
      </p>
      <p>
        Updates are <Term id="batching">batched</Term>: several setters called in one event
        handler produce one render, not one render each. React 18 and 19 batch the same way,
        and React 18 extended automatic batching to updates outside event handlers, such as
        inside a promise or a timeout. Batching is why three updater calls in one click are
        processed in order and committed together.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: &quot;+3&quot; adds only one</h3>
      <p>
        Select the Bad &quot;+3 adds only one&quot; variant and click &quot;+3&quot; once. The
        count line says &quot;Count: 1&quot;. In the Timeline the click produces three
        setState lines, and each one reads the same old value: 0 to 1. The State tab shows
        one count hook, and after the commit it holds 1.
      </p>
      <p>
        Why: all three calls evaluated <code>count + 1</code> before React rendered. The
        handler was created in the render where count was 0, so every call passed the number
        1, and the last queued value is the one the next render sees. The fix is the updater
        form, which hands React the step instead of the result: each step receives the result
        of the one before it.
      </p>

      <h3>Bad: mutate the array</h3>
      <p>
        Select the Bad &quot;mutate the array&quot; variant, type a todo and click &quot;Add
        todo&quot;. The list on screen does not change. In the State tab the list hook now
        contains the new item, but the page still shows the old list; a React DevTools hooks
        view shows the same disagreement. Click &quot;Force a render&quot; and the item
        finally appears: the data was changed, but no render used it.
      </p>
      <p>
        Why: <code>items.push(...)</code> changes the array that is already in state, then{' '}
        <code>setItems(items)</code> passes that same array back. React compares the new value
        with the old one by reference, sees the same array, and does not update the screen. The
        Timeline can still show one render line after the click: React sometimes calls the
        component once more before it sees that nothing changed, and then drops the result. The fix is
        to make a new array from the old one, as the Good demo does with the spread syntax.
      </p>

      <h3>Bad: replace the object</h3>
      <p>
        Select the Bad &quot;replace the object&quot; variant. The profile starts with a name
        and an email. Type one character into the name field: the email line changes to
        &quot;Email: (missing)&quot;. The State tab shows the profile hook with only a name
        after the first keystroke.
      </p>
      <p>
        Why: the handler calls <code>setProfile({'{ name }'})</code>, a brand-new object with
        one field. The setter receives a new reference, so React renders, but the object in
        state no longer has an email: the old field was dropped instead of copied. The fix is
        to spread the previous object and overwrite the one field that changed.
      </p>
    </div>
  );
}

export const b12Lesson: Lesson = {
  id: 'b12',
  track: 'beginner',
  lab: 'clock',
  title: 'useState: state is a snapshot',
  plainGoal:
    'Watch one click add three, a list grow and a profile keep its fields, then see what happens when updates read the same old state, change an array in place, or replace an object.',
  variants: b12Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline: setState from -> to lines, with Pause',
      steps: [
        'Select the Bad "+3 adds only one" variant and turn Step on (pause) before clicking "+3".',
        'Reveal the lines one at a time: three setState lines appear, and each one says the same thing, from 0 to 1. Nothing renders between them.',
        'Reveal the commit: one render follows all three calls, and the count line reads 1.',
        'Select the Good variant, pause again and click "+3": the three lines say 0 to updater fn, and the render that follows shows 3.',
      ],
    },
    {
      tool: 'State & leaks panel: the hook values after each action',
      steps: [
        'In the Good variant, click "+3" and open the State tab: the count hook holds 3, because the updates stacked.',
        'Click "Add todo": the items hook changes to a new array, and the profile hook keeps both fields when you edit the name.',
        'In the Bad "replace the object" variant, edit the name and watch the profile hook lose its email field, which is what the form then shows.',
      ],
    },
    {
      tool: 'React DevTools: the hooks of the demo component',
      steps: [
        'Open React DevTools > Components and select the demo component; the Hooks pane lists its useState values in call order.',
        'In the Bad "+3" variant the count hook shows 1 after one click, which matches the screen; in the Bad array variant the items hook already holds the new item while the list on screen does not, which shows a mutated value without a render.',
        'Select "Highlight updates when components render" for the difference: the Good updates light up, while the no-op "Add todo" in the mutate demo lights nothing.',
      ],
    },
  ],
  versions: {
    same: 'Updates are batched in React 18 and 19 alike: several setters called in one event handler produce one render, and updater functions are processed in order. Automatic batching for updates outside event handlers (in a promise, a timeout or a native event handler) arrived in React 18 and works the same in 19. The snapshot rule is unchanged: a render never sees its own state update.',
    newIn19: false,
    source: [
      'https://react.dev/learn/queueing-a-series-of-state-updates',
      'https://react.dev/learn/updating-arrays-in-state',
    ],
  },
  review: [
    {
      snippet: `function AddTwice() {
  const [total, setTotal] = useState(0);

  function add() {
    setTotal(total + 1);
    setTotal(total + 1);
  }

  return <button onClick={add}>{total}</button>;
}`,
      question: 'After one click the button shows 1, not 2. What is the bug?',
      choices: [
        'Both calls read the same snapshot, so the second value replaces the first',
        'React allows only one state update per click',
        'The button needs a key so React can keep its text',
      ],
      answer: 0,
      why: '`total` is the value of the render that created `add`, so both calls pass the same number. Use `setTotal((value) => value + 1)` twice so each step receives the result of the one before it.',
    },
    {
      snippet: `function Tags() {
  const [tags, setTags] = useState(['react']);

  function addTag() {
    tags.push('css');
    setTags(tags);
  }

  return (
    <div>
      <p>{tags.join(', ')}</p>
      <button onClick={addTag}>Add tag</button>
    </div>
  );
}`,
      question: 'Clicking "Add tag" changes nothing on screen. Why?',
      choices: [
        'The same array is set again, so React sees no new value and skips the render',
        'Strings cannot be stored in state',
        'The list has to live in an effect',
      ],
      answer: 0,
      why: 'The push mutates the array already in state, and `setTags(tags)` passes the same reference back, so React bails out. Build a new array instead: `setTags([...tags, \'css\'])`.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain why state is a snapshot and how to update it correctly. I understand components, props, state, event handlers and re-rendering.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (reading the same state several times, and mutating an array or object in state), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['snapshot'],
  pitfalls: ['value-one-step-behind', 'nothing-updates-after-change', 'nested-object-loses-fields'],
  // The section names inspect, order and hypothesis; they are filled in for the
  // "+3 adds only one" bug, where all three calls read the same snapshot.
  troubleshooting: {
    inspect:
      'In the Bad "+3 adds only one" variant, look at the owner: the State tab shows one count hook holding 0 before the click and 1 after it. In React DevTools, select the demo component and read the same hook. There is no second hook, so the component is not keeping three separate values.',
    order:
      'Open the Timeline and pause. One click produces three setState lines in a row, each from 0 to 1, and only then a render. That order says all three calls ran inside the handler before React rendered, and each one read the count of the render that created the handler.',
    hypothesis:
      'Change one thing: replace `setCount(count + 1)` with `setCount((value) => value + 1)` three times and click "+3" again. The count now reaches 3, so the cause was the value read at call time, not the number of calls. If it still failed, the next hypothesis would be the click handler running twice.',
  },
};
