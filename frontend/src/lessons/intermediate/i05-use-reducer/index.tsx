// Lesson i05: useReducer and impossible states
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m13-spec.md section i05). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6, 10 and 11. A checkout keeps its whole status in one reducer union, so
// loading and error can never be on screen together; the Bad variants show
// three boolean flags that can disagree and a reducer that mutates its state.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i05Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Picture a checkout counter with one sign that can say only one thing at a
        time: &quot;Ready&quot;, &quot;Sending your order&quot;, &quot;That did not
        go through&quot;, or &quot;Ordered&quot;. One sign is easy to trust. Now
        picture the same counter with a row of on/off switches instead: one switch
        for sending, one for an error, one for finished. A hurried retry can flip
        the sending switch on while leaving the error switch on, and the customer
        sees a spinner and a failure message together, with no way to tell what is
        really happening.
      </p>
      <p>
        React has a tool for the single sign: a reducer. You give it a starting
        value and a list of actions such as &quot;submit&quot;,
        &quot;succeeded&quot;, &quot;failed&quot; and &quot;reset&quot;. When
        something happens, the component sends an action; the reducer works out the
        next value and returns it. The component only ever draws that one value, so
        a combination like loading and error at the same time has nowhere to appear.
      </p>
      <p>
        The Good demo is a checkout built this way: ready, sending, failed, then
        ordered, one status at a time, with a retry that works. The first Bad demo
        uses the row of switches and shows loading and error together. The second
        Bad demo has a reducer that changes its own copy of the value and hands back
        the same object; React sees no change, and the screen stays where it was.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="use-reducer">useReducer</Term> takes a{' '}
        <Term id="reducer">reducer</Term> and the initial state, and returns the
        current state with a <code>dispatch</code> function. Calling{' '}
        <code>dispatch(action)</code> asks React to run{' '}
        <code>reducer(state, action)</code>; the value it returns becomes the state
        of the next render. The reducer must be pure: given the same state and
        action it returns the same result, and it must not write into the state
        object it receives. React compares the returned value with the current one
        using <code>Object.is</code>; a new object means an update, the same object
        means React bails out: it may still call the component, but it throws the result
        away and leaves the screen alone.
      </p>
      <p>
        Type the state as a <Term id="discriminated-union">discriminated union</Term>:
        several object shapes that share a literal field, here <code>status</code>.
        <code>{' { status: "idle" } | { status: "submitting" } | { status: "error"; message: string } | { status: "done"; orderId: string } '}</code>
        holds exactly one shape at a time, and the common field lets TypeScript
        narrow the value in a <code>switch</code>. A second branch cannot be true at
        the same moment, so the <Term id="impossible-state">impossible state</Term>{' '}
        of &quot;loading and error together&quot; is not representable.
      </p>
      <p>
        An <Term id="action">action</Term> is a small object describing what
        happened, such as <code>{'{ type: "failed", message }'}</code>. Type the
        actions the same way, as a union, so each carries the data its transition
        needs. In the render, switch over <code>state.status</code>; the compiler
        knows which fields exist in each branch. In the reducer, a default branch of{' '}
        <code>assertNever(action)</code> (a parameter typed <code>never</code>)
        turns a forgotten action or state member into a compile error instead of a
        blank screen.
      </p>
      <p>
        The Bad &quot;boolean soup&quot; demo uses three separate{' '}
        <code>useState</code> flags, so all eight combinations of loading, error and
        done are possible and the render draws each flag on its own line. The Bad
        &quot;mutating reducer&quot; demo writes into the state object and returns
        the same reference; <code>Object.is</code> compares equal, React bails out,
        and the committed screen keeps the old values even though the object in
        memory changed.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: loading and error at once</h3>
      <p>
        Select &quot;Bad: loading and error at once&quot;. Press Place order: the
        first attempt fails after a short delay and the error line appears. Press
        &quot;Try again&quot;: the loading line appears, and the error line is still
        there, so the screen shows both at the same moment. This is the E2E wrong
        result of the lesson.
      </p>
      <p>
        Why: <code>isLoading</code>, <code>isError</code> and <code>isDone</code> are
        independent booleans, and the retry path sets loading true without clearing
        the error flag. Nothing in the code says the flags are related, so the
        render has to combine them with <code>&amp;&amp;</code> and every
        combination is reachable. One status value would make the combination
        impossible to write down.
      </p>

      <h3>Bad: reducer mutates the state</h3>
      <p>
        Select &quot;Bad: reducer mutates the state&quot;. Click Add one: the
        reducer runs, but the screen still says &quot;Clicks: 0&quot;. The Timeline
        shows the dispatch line followed by a render and a commit line, yet nothing on
        screen changes: React called the component, the reducer ran and handed back the
        same object, so there was nothing new to put on screen. The commit
        line means React finished the pass; it changed nothing on the page.
      </p>
      <p>
        Why: the reducer writes <code>state.count += 1</code>, pushes into{' '}
        <code>state.history</code> and returns the same object. React compares the
        old and new state with <code>Object.is</code>, sees one and the same
        reference and bails out without updating the screen. A reducer has to build a new object, for
        example <code>{'{ ...state, count: state.count + 1 }'}</code>, so the
        reference changes and the result can be committed.
      </p>

      <h3>Good: one status value at a time</h3>
      <p>
        The Good checkout keeps a single state value with a <code>status</code>{' '}
        field. Ready, submitting, error and done are four shapes of that one value,
        so only one of them can be on screen. The reducer returns a new object for
        every action, and the demo&apos;s retry moves from error to submitting to
        done, one status line throughout.
      </p>
    </div>
  );
}

export const i05Lesson: Lesson = {
  id: 'i05',
  track: 'intermediate',
  lab: 'shop',
  title: 'useReducer and impossible states',
  plainGoal:
    'Keep a screen\u2019s whole status in one reducer value, so two situations such as loading and error cannot be on screen at the same time, and update it with typed actions.',
  variants: i05Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline dispatch lines',
      steps: [
        'Open the Timeline, select the Good variant and press Place order: one dispatch line is followed by a render and a commit for the new status.',
        'Select "Bad: loading and error at once" and retry: separate setState lines for the two flags run, and the screen ends up with two status lines.',
        'Select "Bad: reducer mutates the state" and press Add one: the dispatch line is followed by a render and a commit, but "Clicks" stays at 0, because React bailed out: these lines show that React ran, not that the screen changed.',
      ],
    },
    {
      tool: 'React DevTools hooks (reducer state)',
      steps: [
        'Select the checkout in React DevTools > Components and read its Hooks panel: the Good component has one reducer hook whose value is an object with a status field.',
        'Read it across a submit: the status changes from idle to submitting to error or done, and only one value is present at a time.',
        'In "Bad: loading and error at once" the panel lists three separate state hooks, and two of them are true together after the retry; in the mutating-reducer variant the hook\'s object has been changed in place while the screen still shows the committed count.',
      ],
    },
    {
      tool: 'TypeScript exhaustiveness check',
      steps: [
        'Hover the state variable in the Good demo: its type is the four-member union, so the editor offers exactly the status values the render can receive.',
        'In the reducer, hover the parameter of the default branch: it is typed never, which means every action has already been handled.',
        'Temporarily add a fifth shape to the State union (for example { status: \'cancelled\' }) and run npm run build or tsc --noEmit: the switch and the assertNever call report the unhandled case before it can reach the screen.',
      ],
    },
  ],
  versions: {
    same: 'useReducer, the reducer signature, the dispatch function and the bail-out when the reducer returns a value equal to the current state (compared with Object.is) are the same in React 18 and 19. The status union and the exhaustiveness check are TypeScript, not React features.',
    source: 'https://react.dev/learn/extracting-state-logic-into-a-reducer',
  },
  review: [
    {
      snippet: `type State = { count: number };
function reducer(state: State): State {
  state.count += 1;
  return state;
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  return <button onClick={() => dispatch({ type: 'add' })}>Clicks: {state.count}</button>;
}`,
      question: 'The learner clicks the button three times. What is on screen?',
      choices: [
        'Clicks: 0, because the reducer returns the same object and React does not update the screen',
        'Clicks: 3, because every dispatch runs the reducer and commits the new count',
        'Clicks: 1, because the first click mutates the object and later clicks see the change',
      ],
      answer: 0,
      why: 'The reducer changes state.count in place and returns the same object. React compares the old and new state with Object.is, sees the same reference and bails out without updating the screen, so the committed output still shows the count from the first render. A pure reducer returns a new object, such as { ...state, count: state.count + 1 }.',
    },
    {
      snippet: `function Checkout() {
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  function retry() {
    setIsLoading(true);
    request().then(() => setIsLoading(false)).catch(() => setIsError(true));
  }
  return (
    <div>
      {isLoading && <p>Loading…</p>}
      {isError && <p>That did not work.</p>}
      <button onClick={retry}>Try again</button>
    </div>
  );
}`,
      question:
        'The first request failed and set isError. The learner presses Try again. What is on screen while the retry runs?',
      choices: [
        'Loading… and "That did not work." together, because isError is still true',
        'Only Loading…, because starting the retry resets the other flags',
        'Only "That did not work.", because loading is not allowed after an error',
      ],
      answer: 0,
      why: 'The retry sets isLoading true but never clears isError, and the two flags render independently, so both lines appear. A single status value would move from error to submitting, and the render could only show one of them.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain useReducer and how a state union makes impossible states unreachable. I understand useState, useEffect, render versus commit and basic TypeScript union types.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (several boolean flags that can disagree, and a reducer that mutates its state), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['snapshot'],
  pitfalls: ['impossible-state-reachable'],
  // The section names the inspect and prevent steps.
  troubleshooting: {
    inspect:
      'Inspect: open the Timeline and repeat the action; a dispatch line followed by a render and a commit while the screen stays the same points at a reducer that returns the same object, while several setState lines plus two status lines point at independent flags. In React DevTools > Components read the hooks: one reducer hook with a status field is the Good shape; several boolean hooks are the flag shape. In the source, check that the reducer returns new objects and that the render switches over one status value instead of drawing each flag separately.',
    prevent:
      'Prevent: model the screen as a discriminated union with one literal status field, type the actions as a union, and switch over the status in both the reducer and the render. Add a default branch that calls an assertNever function so a new member is a compile error, and test the transitions (idle to submitting to error and done) rather than the individual flags.',
  },
};
