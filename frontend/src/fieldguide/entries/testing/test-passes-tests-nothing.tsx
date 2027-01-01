// Field Guide entry: a test passes but the feature is broken (lesson r07,
// docs/architecture/lesson-spec.md section 11 and lessons-m11-spec.md section
// r07). The demo reuses the r07 Good test reader and its Bad test file, whose
// mutation toggle breaks the component while the simulated test result still
// passes.
import {
  goodTestReaderVariant,
  testThatTestsNothingVariant,
} from '../../../lessons/reading/r07-reading-tests/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'test-passes-tests-nothing',
  symptom:
    'The test suite is green, but the feature is still wrong when you use it by hand',
  plainSymptom: 'A test passes but the feature is broken',
  category: 'testing',
  causes: [
    {
      cause:
        'The test asserts on a mock or a value it set itself, so the assertion is about the test setup instead of the screen the user sees.',
      howToConfirm: [
        {
          tool: "This entry's demo (the Bad test fixture)",
          steps: [
            'Select "Bad: tests nothing" and read the first test: it creates onAdd with vi.fn(), clicks, and only checks that the mock was called.',
            'Click "Break the component (mutation)": the cart count and total stop changing.',
            'Read the test run: it still says 3 tests passed, because no assertion reads the count or the total.',
          ],
        },
        {
          tool: 'A deliberate break (mutation)',
          steps: [
            'Change the handler so it never updates the state the screen shows, then run the suite.',
            'If the test still passes, the assertion is on the mock and not on the visible result; the test cannot fail when the feature does.',
          ],
        },
      ],
      fix: 'Assert what the user sees after the action: query by role and name, act through the control, then expect the visible text or state (for the cart: the count and the total). Keep a mock assertion only for a callback contract the test is really about.',
    },
    {
      cause:
        'The test queries by a test id that every version of the screen renders, so finding the element proves only that it mounted.',
      howToConfirm: [
        {
          tool: "This entry's demo (the Bad test fixture)",
          steps: [
            'Read the second test: it renders CartPanel and expects getByTestId("cart-panel") to be in the document.',
            'Break the component with the mutation toggle; the cart-panel element is still rendered, so the test still passes.',
            'Compare with the Good test reader: its queries use the role and name of the list and the button, which fail when the control is missing or has no accessible name.',
          ],
        },
        {
          tool: 'The DOM panel while the demo runs',
          steps: [
            'Watch the demo root after the mutation: the same cart-panel element stays on screen while its text is wrong.',
            'A query by test id is satisfied by that element; a query by role and name plus an assertion on the text would not be.',
          ],
        },
      ],
      fix: 'Query the part by its role and accessible name (getByRole with a name, or getByLabelText for a field), then assert the text or state that changes with the behaviour. Use a test id only for a part with no accessible meaning.',
    },
    {
      cause:
        'The test does not await an async result, so the assertion reads the state from before the update and passes whether the update works or not.',
      howToConfirm: [
        {
          tool: "This entry's demo (the Bad test fixture)",
          steps: [
            'Read the third test: it clicks "Load cart" and immediately expects the empty total already on screen.',
            'There is no await, findBy or waitFor, so the assertion runs before any async result could arrive.',
            'The test passes because the empty state is already on screen; it never checks the result of the load at all.',
          ],
        },
        {
          tool: 'The test run with the response delayed',
          steps: [
            'Make the simulated request slower, or break it, and run the test.',
            'A test that never showed a failing state for the delayed or failed response confirms it asserted too early.',
          ],
        },
      ],
      fix: 'Wait for the result the user will see: await screen.findByText(...) for the loaded content, or wrap the assertion in waitFor. Assert the state after the update, not the placeholder that was already there.',
    },
  ],
  demo: { good: goodTestReaderVariant, bad: testThatTestsNothingVariant },
  concepts: ['semantic-dom'],
  lessons: ['r07'],
  scene: 'what-a-test-proves',
  learnMore: `I am learning React (reading level). Explain how a test can pass while the feature is broken. I understand function components, props, state, JSX and the DOM, and what a React Testing Library test looks like.
1. Explain it in plain language first, then technically.
2. Show a correct test and 2 common tests that pass without proving the behaviour, and what each one misses.
3. Show how I would confirm the gap by breaking the component and running the suite.
4. Note anything that differs between React 18 and 19.
5. Give me a short test to review with a hidden missing assertion, and wait for my answer.`,
};

export default entry;
