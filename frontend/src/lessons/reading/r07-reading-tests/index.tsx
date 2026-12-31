// Lesson r07: Reading tests (docs/architecture/curriculum.md, Reading &
// Reviewing track; docs/architecture/lessons-m11-spec.md section r07). The
// demos live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11. The skill is reading a React
// Testing Library test as evidence: what it queries, how it acts and what it
// asserts, so a test that passes but tests nothing is visible.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r07Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A home smoke alarm has a test button. Press it and the alarm beeps. That proves
        the speaker works, and nothing about the sensor that smells smoke. A test can be
        like that: it runs, it turns green, and it checks something other than the thing
        that matters.
      </p>
      <p>
        A test is three moves. First it finds a part of the screen. Then it does what a
        user would do: a click, a typed word, a key press. Then it states what must be
        true afterwards, such as &quot;the cart says 1 item&quot; or &quot;the total says
        $4.00&quot;. The name of the test describes the story; those three moves are the
        evidence.
      </p>
      <p>
        A test that tests nothing still makes all three sounds. It finds a part by an id
        that every version of the screen has, it calls a mock it wrote itself, or it
        checks the empty state that was already there before the slow result arrived. The
        suite turns green, and the feature can be broken underneath.
      </p>
      <p>
        The Good demo puts a CartPanel and its test together. Click a test line and the
        part of the screen that line proves is outlined and named. The Bad demo shows three
        tests that pass, then breaks the component with a mutation toggle while the
        simulated test result still says the suite passes.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="testing-library">Testing Library</Term> test reads like a tiny
        user story: <code>render</code> the component, find part of the screen with a{' '}
        <Term id="query-by-role">query by role</Term>, fire an event at that part, then
        make an <Term id="assertion">assertion</Term> about what the user can see. The
        query is where the test decides what counts as &quot;the add button&quot;; the
        assertion is where it decides what counts as &quot;it worked&quot;. Read both
        before you believe the test name.
      </p>
      <p>
        Queries by role and accessible name are the strongest evidence: they fail when the
        control is not a real button, when it has no label, or when it is not exposed to a
        screen reader. A query by a test id finds whatever carries that attribute, so an
        element that is always rendered passes that step even while the feature is broken.
        The action should be the event a user produces; calling a component function or a
        handler directly skips the part where React turns the change into UI.
      </p>
      <p>
        The assertion is only evidence when it reads the result the user sees after the
        action. <code>expect(onAdd).toHaveBeenCalled()</code> checks the mock the test
        created, not the cart. An assertion on an element that never changes checks the
        wrong moment. For an async result, test with <code>await screen.findByText(...)</code>{' '}
        or <code>waitFor</code> so the assertion runs after the update instead of before
        it.
      </p>
      <p>
        A <Term id="mutation-test">mutation test</Term> settles the doubt. Break one line of
        the component on purpose, run the same suite, and see which test fails. A behaviour
        no test fails on is a behaviour no test covers, however green the run was.
      </p>
      <h3>Checklist: what a test must show</h3>
      <ul>
        <li>
          <strong>Query by role or label:</strong> does it ask for the part by the role and
          name a user or screen reader meets, instead of a test id or a CSS class?
        </li>
        <li>
          <strong>Act like a user:</strong> does it click, type or press the way a person
          would, instead of calling a handler or a mock directly?
        </li>
        <li>
          <strong>Assert what the user sees:</strong> does the expected value come from the
          text, role or state on screen after the action, and does an async assertion wait
          for the result?
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: tests nothing</h3>
      <p>
        Select &quot;Bad: tests nothing&quot;. The viewer shows a CartPanel, a test file and
        the simulated test run: 3 tests passed, 0 failed. The three findings name what the
        tests actually check. Click &quot;Break the component (mutation)&quot; and the cart
        stops updating, so the count stays at 0 items and the total at $0.00 even after a
        click. The test run still says 3 passed, 0 failed.
      </p>
      <h4>Finding 1: it asserts on a mock it set itself</h4>
      <p>
        The first test creates its own <code>onAdd</code> with <code>vi.fn()</code>, clicks,
        and checks that the mock was called. The mock is a copy the test wrote; it says
        nothing about the count or the total on screen. A component whose button does
        nothing to the cart still calls the handler, so the test still passes.
      </p>
      <h4>Finding 2: getByTestId finds an element that always exists</h4>
      <p>
        The second test asks for <code>cart-panel</code> by a test id. That element is
        rendered on every render, broken or not, so finding it proves only that the
        component mounted. The test never checks a role, a name or the text a user reads,
        which is exactly what the mutation changes.
      </p>
      <h4>Finding 3: no await on an async result</h4>
      <p>
        The third test clicks &quot;Load cart&quot; and immediately expects the empty total
        that is already on screen. It never awaits the result, so the assertion runs before
        any async update. It passes whether the load works or not, and would fail only if
        the empty state disappeared first.
      </p>
      <p>
        The Good variant answers each finding: it queries the product list by role and
        name, clicks the real button, and asserts the count and total the user reads after
        the click. The lesson is not that every test has to be long; it is that a green
        test only proves the assertions it contains.
      </p>
    </div>
  );
}

export const r07Lesson: Lesson = {
  id: 'r07',
  track: 'reading',
  lab: 'shop',
  title: 'Reading tests',
  plainGoal:
    'Read a React Testing Library test as evidence about behaviour: what it queries, how it acts and what it asserts, so a test that passes but tests nothing is visible.',
  variants: r07Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The test run after a deliberate break (mutation)',
      steps: [
        'Run the suite green, then break one behaviour on purpose, for example stop the Add button from updating the count, and run the suite again.',
        'Read which tests fail. A test that keeps passing never executed or never asserted that behaviour, however convincing its name is.',
        'Revert the break. If a test failed, keep it: that test is the guard for the behaviour you broke.',
      ],
    },
    {
      tool: 'The test name beside its assertions',
      steps: [
        'Read the test name, then list its assertions: the expected value, the matcher, and where the value came from.',
        'Check the query. A getByTestId on an element that is always rendered cannot tell a working screen from a broken one; a role and name can.',
        'Check the action and the wait: does the test click the control the user clicks, and does it await the async result with findBy or waitFor before asserting?',
      ],
    },
  ],
  versions: {
    same: 'Reading a test is the same in React 18 and 19: Testing Library wraps the render and the events in act, so an assertion reads the screen after React has applied the change, and the query, action and assertion moves do not depend on a version API. The act page documents the function Testing Library uses for that flush. The lesson method (read the query, the action and the assertion; break the component on purpose) is identical whichever version is installed.',
    source: 'https://react.dev/reference/react/act',
  },
  review: [
    {
      snippet: `const onAdd = vi.fn();
render(<CartPanel onAdd={onAdd} />);
fireEvent.click(screen.getByTestId('add-button'));
expect(onAdd).toHaveBeenCalled();`,
      question:
        'Which of the three findings does this test show, and what should it assert instead?',
      choices: [
        'It asserts on a mock it set itself and finds the control by a test id; it should click the button by its role and name, then assert the cart text the user sees',
        'Nothing is wrong: a called mock proves the cart on screen changed',
        'It only lacks await: adding await before the click would make it prove the cart total',
      ],
      answer: 0,
      why: 'The assertion is about the mock the test created, not about the screen, and the test id finds an element that is always there. Clicking by role and name and asserting the count and total after the click would let the test fail when the cart stops updating, which is what the mutation shows.',
    },
    {
      snippet: `fireEvent.click(screen.getByRole('button', { name: 'Load cart' }));
expect(screen.getByText('Your cart is empty')).toBeDefined();`,
      question:
        'Why can this test pass while the load is broken, and what is the fix?',
      choices: [
        'It asserts the empty state that is already on screen and never awaits the result; it should await screen.findByText for the loaded cart, or put an assertion about the loaded cart inside waitFor',
        'It is fine: getByText throws when the text is missing, so the test proves the empty state',
        'It needs a longer timeout on the test and no other change',
      ],
      answer: 0,
      why: 'The empty state exists before the click and does not depend on the response, so the assertion passes immediately whether the request works or not. The test has to wait for the loaded state, for example with await screen.findByText, so it can fail when the response never arrives.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read a React Testing Library test as evidence about behaviour: what it queries, how it acts and what it asserts. I understand function components, props, state, JSX and the DOM.
1. Explain it in plain language first, then technically.
2. Show a good test and 2 common tests that pass without proving the behaviour, and what each one misses.
3. Show how I would confirm a gap by breaking the component and running the suite.
4. Note anything that differs between React 18 and 19.
5. Give me a short test to review with a hidden missing assertion, and wait for my answer.`,
  concepts: ['semantic-dom'],
  pitfalls: ['test-passes-tests-nothing'],
  // The two steps that matter when a test passes but the feature does not.
  troubleshooting: {
    hypothesis:
      'Hypothesis: name the behaviour the test claims to prove, then make the smallest break in that behaviour and run the test. If it still passes, the gap is in the query, the action or the assertion; read those three lines to find which one missed the behaviour.',
    prevent:
      'Prevent: query by role and name, act through the control a user would use, assert the text or state the user sees after the action, and await every async result with findBy or waitFor. Keep the test that fails after a deliberate break as the guard for that behaviour.',
  },
};
