// End-to-end test for lesson b10 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the three variants, the summary box and the seven sections; with the
// Bad side-effect-in-render variant the sent list holds more events than Send
// clicks after typing; the pure-render concept page and the two new Field Guide
// entries are reachable.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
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
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/b10', async () => {
  render(<App />);
  goTo('#/lesson/b10');

  expect(screen.getByRole('heading', { level: 1, name: 'Render and commit' })).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    3,
  );
  expect(screen.getByRole('radio', { name: 'Good: one ticket, once' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: a side effect in render' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: random values in render' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/The ticket number is made once in a useState initializer/)).toBeDefined();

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

  // The Good demo has mounted and shows the ticket made once.
  expect(await screen.findByText(/Ticket: T-\d+/)).toBeTruthy();
});

it('the side-effect-in-render variant shows more sent events than Send clicks after typing', async () => {
  render(<App />);
  goTo('#/lesson/b10');
  await screen.findByText(/Ticket: T-\d+/);

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: a side effect in render' }));
  // The variant asks a prediction first; turn Predict first off so this test
  // can go straight to the demo it checks.
  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const sendButton = await within(demoRoot).findByRole('button', { name: 'Send' });
  fireEvent.click(sendButton);

  const nameInput = within(demoRoot).getByRole('textbox', { name: 'Name' });
  for (const value of ['n', 'ni', 'nig', 'nigh']) {
    fireEvent.change(nameInput, { target: { value } });
  }

  const numberIn = (text: string | null) => Number((text ?? '').replace(/[^0-9]/g, ''));
  const clicks = numberIn(within(demoRoot).getByText(/^Send clicks: /).textContent);
  const events = numberIn(within(demoRoot).getByText(/^Sent events: /).textContent);

  // The wrong result: every render wrote a line, so typing produced far more
  // events than the one click.
  expect(events).toBeGreaterThan(clicks);
});

it('shows the pure-render concept card at #/concepts/pure-render', () => {
  render(<App />);
  goTo('#/concepts/pure-render');

  expect(screen.getByRole('heading', { level: 1, name: 'Pure render' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(
    screen.getByRole('link', { name: 'b10: Render and commit' }).getAttribute('href'),
  ).toBe('#/lesson/b10');
});

it('finds the two new b10 entries by searching the Field Guide on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: 'Component renders twice in dev' } });
  expect(
    screen
      .getByRole('link', { name: 'Component renders twice in dev' })
      .getAttribute('href'),
  ).toBe('#/field-guide/renders-twice-in-dev');

  fireEvent.change(search, { target: { value: 'Random values change on every render' } });
  expect(
    screen
      .getByRole('link', { name: 'Random values change on every render' })
      .getAttribute('href'),
  ).toBe('#/field-guide/random-values-every-render');
});

it('asks a prediction before the side-effect demo and marks the right choice correct', () => {
  render(<App />);
  goTo('#/lesson/b10');

  fireEvent.click(screen.getByRole('radio', { name: 'Bad: a side effect in render' }));

  expect(screen.getByText(/one keystroke in the Name field adds how many/)).toBeDefined();
  fireEvent.click(screen.getByRole('radio', { name: 'Two lines' }));

  const result = document.querySelector('.variant-prediction-result') as HTMLElement;
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain('StrictMode renders the component twice');
});
