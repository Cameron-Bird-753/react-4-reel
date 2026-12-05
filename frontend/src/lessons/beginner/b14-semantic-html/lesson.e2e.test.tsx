// End-to-end test for lesson b14 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m7-spec.md section 0):
// the lesson page shows the title, the four variants, the summary box and the
// seven sections; with the Bad div-onclick variant, Tab skips the div and lands
// on the next control; the semantic-dom concept page renders; the four new
// Field Guide entries are reachable by search.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('shows the title, four variants, the summary box and the seven sections at #/lesson/b14', async () => {
  render(<App />);
  goTo('#/lesson/b14');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Semantic HTML and accessibility: div vs button',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    4,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: real button, label and link' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: div with onClick' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: tabIndex half fix' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: link without href' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/Each "Add to cart" is a real button with a visible name/),
  ).toBeDefined();

  for (const section of [
    'Plain',
    'Technical',
    'What breaks & why',
    'How to spot it',
    'React 18 vs 19',
    'Code review',
    'Want to know more?',
  ]) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }

  // The Good demo has mounted and shows its real controls.
  expect(await screen.findByRole('heading', { name: 'Shop with real controls' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Add to cart: Dawn Watch' })).toBeDefined();
});

it('the div-onclick variant cannot be reached with Tab; focus skips it', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/lesson/b14');
  await screen.findByRole('heading', { name: 'Shop with real controls' });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: div with onClick' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const details = await within(demoRoot).findByRole('link', { name: 'Details' });
  const div = within(demoRoot).getByText('Add to cart');

  details.focus();
  await user.tab();

  // The wrong result: focus skips the div and lands on the next real control.
  const viewCart = within(demoRoot).getByRole('button', { name: 'View cart' });
  expect(document.activeElement).toBe(viewCart);
  expect(document.activeElement).not.toBe(div);
  expect(screen.queryByRole('button', { name: 'Add to cart' })).toBeNull();
});

it('renders the semantic-dom concept page with Plain, Technical, Visual and the b14 lesson link', () => {
  render(<App />);
  goTo('#/concepts/semantic-dom');

  expect(screen.getByRole('heading', { level: 1, name: 'Semantic DOM' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(
    screen
      .getByRole('link', {
        name: 'b14: Semantic HTML and accessibility: div vs button',
      })
      .getAttribute('href'),
  ).toBe('#/lesson/b14');
});

it('finds the new b14 accessibility entries by searching the Field Guide on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: "Can't reach a button with Tab" } });
  expect(
    screen.getByRole('link', { name: "Can't reach a button with Tab" }).getAttribute('href'),
  ).toBe('#/field-guide/cant-reach-with-tab');

  fireEvent.change(search, { target: { value: 'Screen reader reads a control as nothing' } });
  expect(
    screen.getByRole('link', { name: 'Screen reader reads a control as nothing' }).getAttribute(
      'href',
    ),
  ).toBe('#/field-guide/screen-reader-says-nothing');

  fireEvent.change(search, { target: { value: 'Focus outline gone' } });
  expect(screen.getByRole('link', { name: 'Focus outline gone' }).getAttribute('href')).toBe(
    '#/field-guide/focus-outline-gone',
  );

  fireEvent.change(search, { target: { value: 'Input without label' } });
  expect(screen.getByRole('link', { name: 'Input without label' }).getAttribute('href')).toBe(
    '#/field-guide/input-without-label',
  );
});
