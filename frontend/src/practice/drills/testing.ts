// Testing drills: docs/architecture/practice-spec.md section 2. Both drills
// train the same Field Guide entry: a green test that does not test the feature.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'testing-mock-only',
    entryId: 'test-passes-tests-nothing',
    snippet: `it('adds an item', () => {
  const onAdd = vi.fn();
  render(<Cart onAdd={onAdd} />);

  fireEvent.click(screen.getByRole('button', { name: 'Add' }));

  expect(onAdd).toHaveBeenCalled();
});`,
    question: 'The test passes, but the cart count on screen never changes. Why did the test miss it?',
    choices: [
      'fireEvent is asynchronous and must be awaited.',
      'The test only checks the callback mock; it never asserts the visible count after the click.',
      'vi.fn cannot be used with expect.',
      'render must be wrapped in act for every test.',
    ],
    answer: 1,
    why: 'A passing mock call says the callback fired, not that the screen updated. Assert what the learner sees after the action (the count or total), so a broken component fails the test.',
  },
  {
    id: 'testing-testid-only',
    entryId: 'test-passes-tests-nothing',
    snippet: `it('renders the panel', () => {
  render(<CartPanel />);

  expect(screen.getByTestId('cart-panel')).toBeInTheDocument();
});`,
    question: "The panel's count text breaks, yet this test stays green. Why?",
    choices: [
      'Finding the container proves only that it mounted; assert the visible count or total after an action.',
      'getByTestId is removed from production builds.',
      'The test needs to await render.',
      'CartPanel cannot be rendered without props.',
    ],
    answer: 0,
    why: 'A query by test id succeeds while the content is wrong, so the test cannot fail when the feature breaks. Query by role and name, act through the control, then check the visible result.',
  },
];

export default drills;
