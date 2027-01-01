// Lesson b11: fighting React by touching the DOM yourself
// (docs/architecture/lessons-m6-spec.md section b11 and section 0). The demos
// live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5 and 6. The Good panel lets state drive the page
// and uses a ref only for focus; the Bad demos edit React's nodes by hand or
// keep a class and a state value as two answers to the same question.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b11Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Two people are repainting the same wall. One of them works from a plan: the wall
        should be cream, with one blue stripe. The other paints by hand whenever they feel
        like it and never updates the plan. The next time the planner repaints from the plan,
        the hand-painted change is gone. The wall never had two owners; it had one plan and
        one person painting over it.
      </p>
      <p>
        React is the one with the plan. It keeps a picture of what the page should look like,
        built from the component&apos;s props and state, and it writes that picture. If you
        change the page by hand, React does not see the change and does not update its
        picture. The next time it writes the picture, your change is overwritten, or the page
        breaks because the boxes are no longer where React remembers them.
      </p>
      <p>
        The Good demo is a panel. One &quot;open&quot; value decides its class and the
        button&apos;s label, so the panel and the label always agree. The one job that value
        cannot do is move the cursor: a ref reaches the input directly and focuses it when the
        panel opens. That is the intended use of a ref: a small job on a node React still
        owns, not a second way to write the page.
      </p>
      <p>
        The Bad demos paint behind React&apos;s back. In the first, &quot;Make red&quot;
        writes &quot;Done!&quot; and a red colour onto a label. The next counter click makes
        React write its own text again, so &quot;Done!&quot; is gone; the colour stays,
        because React never knew about it. In the second, &quot;Remove banner&quot; deletes a
        box React made, and asking React to hide that box later throws an error. In the
        third, a click toggles the panel&apos;s class while the open value still says
        &quot;Closed&quot;, so the label and the panel disagree.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        React is <Term id="declarative">declarative</Term>: a component returns the elements
        for its props and state, and React makes the page match that description. On every
        update it runs <Term id="reconciliation">reconciliation</Term>, comparing the new
        element tree with the tree from its previous render, and applies only the
        differences to the DOM. The DOM nodes React renders belong to React; the previous
        tree is its record of what it last wrote.
      </p>
      <p>
        Code that reaches into the page with <code>document.getElementById</code>,{' '}
        <code>textContent</code>, <code>classList</code> or <code>.remove()</code> is{' '}
        <Term id="imperative">imperative</Term>: it changes a node directly. React does not
        see the change, so its record is now wrong. If the next render changes that node&apos;s
        output, React writes its own value over the hand-written one. If the hand-written code
        removes a node React still expects, React&apos;s own removal later fails with a{' '}
        <Term id="not-found-error">NotFoundError</Term> (a <code>removeChild</code> error),
        because the child is no longer there.
      </p>
      <p>
        A <Term id="ref">ref</Term> is the supported way to reach a DOM node. It gives you the
        element for work React does not calculate from state: focusing an input, measuring a
        box, scrolling. The Good demo keeps <code>open</code> in state and renders the
        className and the label from it; an effect then focuses the input through a ref after
        the commit. The ref is a handle to a node React owns, not a licence to write output
        React also writes.
      </p>
      <p>
        The Bad demos each break the ownership. The overwriting demo writes <code>Done!</code>{' '}
        into a label that React renders from <code>count</code>, so the next render&apos;s
        <code>Clicked 1 times</code> replaces it while the unrendered colour stays. The
        remove-node demo deletes a node React still renders, then asks React to remove it
        again. The class-toggle demo toggles <code>open</code> on the class while the state
        that the label reads stays <code>false</code>, so the class and the state are two
        sources of truth.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: React overwrites your change</h3>
      <p>
        Select the Bad &quot;React overwrites your change&quot; variant and click
        &quot;Make red&quot;. The label now says &quot;Done!&quot; and is red. Click
        &quot;Click counter&quot; once: React renders the counter again, and the label goes
        back to &quot;Clicked 1 times&quot; while it stays red. In the DOM panel the label
        changes twice, once by the click handler and once by React.
      </p>
      <p>
        Why: React compares the new render with its previous render, not with the page. Its
        previous output for the label was &quot;Clicked 0 times&quot;, the new output is
        &quot;Clicked 1 times&quot;, so it writes the new text. The colour was set by hand and
        is not part of either output, so React has no instruction to remove it and it remains.
      </p>

      <h3>Bad: a React-owned node removed by hand</h3>
      <p>
        Select the Bad &quot;remove a React-owned node&quot; variant. Click &quot;Remove
        banner&quot;: the banner disappears, but the line above it still says &quot;Banner:
        shown&quot;. Then click &quot;Hide banner&quot;: React tries to remove the node it
        still remembers and the commit throws; the demo&apos;s error boundary shows the
        message and the Console has the stack.
      </p>
      <p>
        Why: React does not watch the DOM, so it never learned that the banner is gone. When
        the <code>showBanner</code> state changes, React asks the parent node to remove the
        child it recorded, and that child is no longer a child. The fix is to let state hide
        the banner; a node React rendered is React&apos;s to remove.
      </p>

      <h3>Bad: class toggle drifts from state</h3>
      <p>
        Select the Bad &quot;class toggle drifts from state&quot; variant and click
        &quot;Toggle panel&quot;. The panel becomes visible, but the line above it still says
        &quot;Panel: Closed&quot;. In the Elements panel the class attribute flashes while
        the DOM panel shows a change React did not make.
      </p>
      <p>
        Why: the click changes only the class, which is one answer to &quot;is the panel
        open?&quot;. The label reads the <code>open</code> state, which is a second answer and
        never changed. The fix is to keep <code>open</code> in state and render both the
        className and the label from it, as the Good demo does.
      </p>
    </div>
  );
}

export const b11Lesson: Lesson = {
  id: 'b11',
  track: 'beginner',
  lab: 'clock',
  title: 'Fighting React: touching the DOM yourself',
  plainGoal:
    'Watch a panel keep its label and its class in step through state, then see what goes wrong when code edits, removes or restyles React\'s nodes behind its back.',
  variants: b11Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'DOM panel: which node changed, and when',
      steps: [
        'Press Reset and open the DOM tab. In the Good variant, click "Open panel": the panel\'s class changes in the log, and the change comes from the render the button started.',
        'Select the Bad "React overwrites your change" variant, click "Make red", then "Click counter". The log shows the label changed twice: first by the click handler, then by React\'s commit.',
        'In the Bad "class toggle drift" variant, click "Toggle panel" and watch the class change with no React render line in the Timeline to explain it.',
      ],
    },
    {
      tool: 'Elements panel: attribute flashes',
      steps: [
        'Right-click the label in the Bad overwrite variant, choose Inspect, and keep the Elements panel open.',
        'Click "Make red": the panel flashes the changed text and the new style attribute.',
        'Click "Click counter": the text flashes back to "Clicked 1 times" while the style is untouched, which shows the difference between React\'s output and a hand-written style.',
      ],
    },
    {
      tool: 'Console error text',
      steps: [
        'Select the Bad "remove a React-owned node" variant and click "Remove banner", then "Hide banner".',
        'Read the error in the Console: the message names the failed removal (a NotFoundError / removeChild style), and the stack points into React\'s commit.',
        'Read further down the same message, "The above error occurred in the <div> component.": it names the element React tried to remove, here the banner. The full component stack, which also lists Banner, is info.componentStack in an error boundary (React 18 printed it in the Console).',
      ],
    },
  ],
  versions: {
    same: 'Touching the DOM imperatively works the same in React 18 and 19: a ref gives you the node, React still reconciles the tree it rendered, and editing or removing those nodes by hand still causes the same overwrites and errors. React 19 adds one option for ref callbacks: the callback may return a cleanup function, while React 18 calls it with null when the element is removed (lesson b18).',
    newIn19: false,
    source: 'https://react.dev/learn/manipulating-the-dom-with-refs',
  },
  review: [
    {
      snippet: `function SaveBar() {
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(true);
    document.getElementById('status').textContent = 'Saved!';
  }

  return (
    <div>
      <p id="status">{saved ? 'Saved' : 'Not saved'}</p>
      <button onClick={save}>Save</button>
      <button onClick={() => setSaved(false)}>Edit</button>
    </div>
  );
}`,
      question:
        'The first click on Save should show "Saved!", but the bar shows "Saved". What is the bug?',
      choices: [
        'The save handler writes text React also renders, so the next render replaces it',
        'getElementById cannot be used inside an event handler',
        'The paragraph needs a key so React can keep its text',
      ],
      answer: 0,
      why: 'save() writes "Saved!" straight away. React then renders the new `saved` value and writes its own text, "Saved", over it. Render the message from `saved`; do not write the label by hand.',
    },
    {
      snippet: `function Drawer() {
  const [open, setOpen] = useState(false);

  function toggle() {
    document.getElementById('drawer').classList.toggle('open');
  }

  return (
    <div>
      <p>{open ? 'Drawer: open' : 'Drawer: closed'}</p>
      <button onClick={toggle}>Toggle</button>
      <div id="drawer" className="drawer">Settings</div>
    </div>
  );
}`,
      question:
        'The drawer slides in and out, but the line above it always says "Drawer: closed". Why?',
      choices: [
        'The class is a second source of truth; the state the label reads never changes',
        'classList.toggle needs a second argument to work',
        'The label needs to be inside the drawer element',
      ],
      answer: 0,
      why: 'The click changes the class only, so the drawer follows the class while the label follows `open`, which stays false. Keep one owner: update `open` and derive the className from it, as the Good panel does.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain why touching the DOM directly inside a component fights React, and when a ref is the right tool. I understand components, props, state, JSX and the render/commit split.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (writing text or classes by hand, and removing a React-rendered node), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership'],
  pitfalls: ['dom-change-undone', 'removechild-crash'],
  // The section names locate, owner, order and prevent; they are filled in for
  // the Bad variant that writes the label by hand.
  troubleshooting: {
    locate:
      'In the Bad "React overwrites your change" variant, click "Make red" and read the DOM panel: the label changes in an event handler, not in a React commit. Then click "Click counter": the same label changes again in a commit, and the text the handler wrote is gone.',
    owner:
      'React owns the label node: it is rendered from `count` in the component\'s JSX, so React keeps a record of its text and its attributes. The hand-written text and colour are not in that record, which is why only the colour survives.',
    order:
      'The order explains the result. React renders from its previous output ("Clicked 0 times"), the click handler writes "Done!", then the counter change renders "Clicked 1 times" and React compares it with its previous "Clicked 0 times" and writes the new text over the handler\'s value.',
    prevent:
      'Render everything the page shows from props and state. Use a ref only for imperative jobs React does not calculate, such as focus, scroll and measurement, and return the node to React by not writing its content or attributes yourself. If a third-party widget must own a subtree, isolate it behind a ref in an effect so React does not render inside it.',
  },
};
