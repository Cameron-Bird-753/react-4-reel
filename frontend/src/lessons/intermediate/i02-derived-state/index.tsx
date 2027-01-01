// Lesson i02: Derived state
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m13-spec.md section i02). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6, 10 and 11. A value that can be calculated from props or state is calculated
// during render; storing it in state adds a second owner that an effect has to
// keep in sync.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i02Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A market stall keeps one tray of fruit. The seller writes the price of each piece
        on its label. When a customer picks a new apple, the seller does not write a new
        total on a second note and copy it across later: the tray is the only list, so the
        total is simply counted again from the tray when someone asks.
      </p>
      <p>
        A second note is where the trouble starts. For a moment the note still says the old
        total while the tray already has the new apple. A copy always arrives a little
        late, and someone has to remember to update it.
      </p>
      <p>
        React works the same way. A total, a count or a filtered list can be counted from
        the cart every time the screen is drawn. In the Good demo the item count, subtotal
        and free-shipping flag are counted from the cart during render. The Bad demos keep
        the total on a second note: one writes it with an effect after every change, and
        one builds a chain of notes where each effect fills in the next value.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="derived-state">Derived state</Term> is a value that can be calculated
        from props or state during render, such as a subtotal, a count or a filtered list.
        Calculate it in the render body and do not store a second copy: the calculation
        runs again on every render, which is cheap, and it can never disagree with its
        inputs. Storing the result in <code>useState</code> gives the value a second owner,
        and the two copies have to be reconciled.
      </p>
      <p>
        The usual reconciliation is an effect that writes the calculation into state. That
        costs a commit with the old value: the render that changes the cart still reads the
        old state copy, the commit writes that old total into the page, then the effect
        runs, calls the setter, and a second render with the new total follows. After a
        click the browser may paint between the two commits or not, so the user sees the
        old total for a moment on some clicks and not on others. The Timeline
        shows the order as render, commit, effect run, setState, render, commit. More
        effects can turn one action into an <Term id="effect-chain">effect chain</Term>:
        each effect sets a value that another effect depends on, so a single click sets off
        a cascade of renders.
      </p>
      <p>
        <Term id="use-memo">useMemo</Term> is not the fix for a wrong value; it is a
        performance tool. It caches the result of a calculation until one of its
        dependencies changes by <code>Object.is</code>. Use it for a deliberately heavy
        calculation, such as sorting a large list, and keep the cheap totals in the render
        body. A memoised value is still derived: recomputing it would give the same answer,
        so correctness never depends on the cache.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: total synced by an effect</h3>
      <p>
        Select &quot;Bad: total synced by an effect&quot; and click &quot;Add teapot&quot;.
        The cart list grows straight away, but for one commit the page still says
        &quot;Total (state copy): $12&quot; and &quot;Free shipping: no&quot;, while the
        cart already holds mug and teapot. Then the effect copies the new subtotal and the
        page says $40 and &quot;Free shipping: yes&quot;. The &quot;Commits with the old
        total&quot; counter goes up by one. The two commits are so close that you may not
        see the first one; on a slow page it can flicker.
      </p>
      <p>
        The subtotal is state, not a calculation: a second <code>useState</code> holds it and{' '}
        <code>useEffect(..., [cart])</code> writes it after the commit. The render that
        changes <code>cart</code> reads the total from before that effect, so the first
        commit still has the old value. The second render exists only to
        copy the calculation. The Timeline shows render, commit, effect run, a setState
        line for the total, then render and commit again; React DevTools shows two commits
        for one click.
      </p>

      <h3>Bad: effect chain</h3>
      <p>
        Select &quot;Bad: effect chain&quot; and click &quot;Add one&quot; once. The count
        becomes 1, the doubled value becomes 2, plus one becomes 3 and the label becomes
        &quot;chain of 3&quot;, in that order, and the Timeline shows four render and
        commit pairs for one click.
      </p>
      <p>
        The demo keeps <code>count</code>, <code>doubled</code>, <code>plusOne</code> and{' '}
        <code>label</code> in four separate <code>useState</code> hooks. Three effects
        bridge them: <code>[count]</code> writes <code>doubled</code>,{' '}
        <code>[doubled]</code> writes <code>plusOne</code>, and <code>[plusOne]</code>{' '}
        writes <code>label</code>. Each effect changes the next effect&apos;s dependency,
        so React commits once per step instead of rendering the final values directly from{' '}
        <code>count</code>.
      </p>

      <h3>Good: calculated during render</h3>
      <p>
        The Good variant keeps only the cart in state. Items, subtotal and free shipping
        are counted from it during render, so one click renders once and every displayed
        value matches the cart in the same commit. The <code>useMemo</code> around the
        sorted list is deliberate: sorting is the one heavy step, and caching it avoids
        repeated work without changing any value.
      </p>
    </div>
  );
}

export const i02Lesson: Lesson = {
  id: 'i02',
  track: 'intermediate',
  lab: 'shop',
  title: 'Derived state',
  plainGoal:
    'Work out totals, counts and filtered lists from props or state during render instead of storing a second copy and syncing it with an effect, so one change means one render and the screen never shows an old value.',
  variants: i02Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline (extra render and commit)',
      steps: [
        'Click "Reset", then do one action such as Add teapot, and read the Timeline lines in order.',
        'In the Good variant there is one render line for CartTotals and one commit. In the sync-with-effect variant there are two render lines and two commits, with an effect run and a setState line between them.',
        'If the extra render starts right after a setState that came from an effect, the value was copied, not calculated. Count the commits for one click: two means a second owner.',
      ],
    },
    {
      tool: 'React DevTools Profiler (two commits per click)',
      steps: [
        'Open React DevTools > Profiler, start recording, and do one action in the demo.',
        'Stop the recording and read the commit list: each entry is one commit. The sync-with-effect variant has two commits for one click; the Good variant has one.',
        'Select the second commit and read why the component rendered. If its only change is a value that could be calculated from the props it already had, the state copy is the cause.',
      ],
    },
    {
      tool: 'Highlight updates in React DevTools',
      steps: [
        'Turn on Highlight updates in the React DevTools settings and perform one action.',
        'A component that renders twice quickly is outlined twice; in the effect-chain variant the outline appears on each step of the chain.',
        'Compare with the Good variant and with a memoised value: Highlight updates shows renders, not calculation cost, so a cache does not hide a second owner.',
      ],
    },
  ],
  versions: {
    same: 'Calculating a value during render from props or state, and the advice to remove an effect that only syncs a calculation, are the same in React 18 and 19. useMemo has the same signature and the same dependency comparison in both versions; react.dev\'s "You Might Not Need an Effect" page describes the same pattern for both.',
    source: 'https://react.dev/learn/you-might-not-need-an-effect',
  },
  review: [
    {
      snippet: `type ProfileProps = { first: string; last: string };

function Profile({ first, last }: ProfileProps) {
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setFullName(first + ' ' + last);
  }, [first, last]);
  return <p>{fullName}</p>;
}`,
      question:
        'The parent changes the first name. What does this component show in the commit that starts the change?',
      choices: [
        'The previous full name for one commit, then the new one after the effect runs and sets state',
        'The new full name immediately, because the effect runs before the commit',
        'Nothing, because useEffect only runs on mount',
      ],
      answer: 0,
      why: 'The render reads fullName from state; the effect runs only after the commit and then calls the setter, so the first commit still shows the previous name. Calculating fullName from first and last in the render body removes the extra commit.',
    },
    {
      snippet: `const [items, setItems] = useState(initialItems);
const sorted = useMemo(
  () => [...items].sort((a, b) => a.name.localeCompare(b.name)),
  [items],
);
const [visible, setVisible] = useState(() => sorted.filter(isVisible));
useEffect(() => {
  setVisible(sorted.filter(isVisible));
}, [sorted]);`,
      question:
        'The sorted list is already memoised, but the visible list is still one step behind. What is the smallest fix?',
      choices: [
        'Calculate visible during render from sorted: delete the visible state and its effect',
        'Wrap the filter in another useMemo so the result has its own cache',
        'Add isVisible to the effect dependency array',
      ],
      answer: 0,
      why: 'useMemo caches the sort, but visible is still a second copy in state written after the commit, so the commit that changes items shows the old filter result. Calculate visible = sorted.filter(isVisible) in the render body; useMemo is for cost, not for keeping a value correct.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain derived state: why a value calculated from props or state should not also live in useState, and when useMemo is the right tool instead. I understand function components, props, useState, render versus commit, and what an effect runs after.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a value synced by an effect, and a chain of effects), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['pure-render', 'effects-sync'],
  pitfalls: ['derived-value-out-of-sync', 'effect-for-a-calculation'],
  // The section names the order, hypothesis and prevent steps.
  troubleshooting: {
    order:
      'Order: click Add teapot once and read the Timeline. In the sync-with-effect variant the order is render SyncWithEffect, commit, effect run #1 (deps changed: 0), setState for the total, render, commit. The first commit is the one with the old total, and the user may see it for a moment; the second render exists only because the effect wrote the calculation into state.',
    hypothesis:
      'Hypothesis: the total is a state copy, not a calculation. Change one thing: delete the useState for the total and the effect that fills it, and calculate the subtotal in the render body. If the number stays correct and the extra render disappears, the second owner was the cause; if the value is still wrong, the calculation itself reads the wrong data.',
    prevent:
      'Prevent: calculate derived values during render and keep useState for data the user or a request actually changes. Add a test that counts real render passes for one change (the i02 demo tests do this), or the react-hooks set-state-in-effect lint rule, which flags an effect that calls a state setter directly. Reach for useMemo only when a measurement shows the calculation is expensive.',
  },
};
