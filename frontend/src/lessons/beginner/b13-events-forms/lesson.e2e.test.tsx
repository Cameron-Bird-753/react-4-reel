// End-to-end test for lesson b13 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m7-spec.md section 0):
// the lesson page shows the title, the five variants, the summary box and the
// seven sections; with the Bad getElementById variant, submitting Order B shows
// Order A's name; the four new Field Guide entries are reachable by search.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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
  // The Bad value-without-onChange variant on the page warns in the Console;
  // keep the output quiet, the demo tests assert on the warning itself.
  vi.spyOn(console, 'error').mockImplementation(() => {});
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

it('shows the title, five variants, the summary box and the seven sections at #/lesson/b13', async () => {
  render(<App />);
  goTo('#/lesson/b13');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Events and forms: controlled inputs',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    5,
  );
  expect(screen.getByRole('radio', { name: 'Good: controlled inputs' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: value without onChange' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: undefined becomes a string' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: read by getElementById' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: quantity stays a string' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/Every input gets its value from state and reports each keystroke/),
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

  // The Good demo has mounted and shows its two independent forms.
  expect(await screen.findByRole('heading', { name: 'A form per order' })).toBeTruthy();
  expect(screen.getByRole('form', { name: 'Order A' })).toBeDefined();
  expect(screen.getByRole('form', { name: 'Order B' })).toBeDefined();
});

it('the getElementById variant shows Order A’s name after submitting Order B', async () => {
  render(<App />);
  goTo('#/lesson/b13');
  await screen.findByRole('heading', { name: 'A form per order' });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: read by getElementById' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const orderA = await within(demoRoot).findByRole('form', { name: 'Order A' });
  const orderB = within(demoRoot).getByRole('form', { name: 'Order B' });

  fireEvent.change(within(orderA).getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Wren' },
  });
  fireEvent.change(within(orderB).getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Ash' },
  });

  fireEvent.click(within(orderB).getByRole('button', { name: 'Place order' }));

  // The wrong result: Order B shows the name typed into Order A.
  expect(within(orderB).getByText('Order B: Wren')).toBeDefined();
  expect(within(orderB).queryByText('Order B: Ash')).toBeNull();
});

it('finds the new b13 entries by searching the Field Guide on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: "Input won't let you type" } });
  expect(
    screen.getByRole('link', { name: "Input won't let you type" }).getAttribute('href'),
  ).toBe('#/field-guide/input-wont-type');

  fireEvent.change(search, { target: { value: 'Changing an uncontrolled input to be controlled' } });
  expect(
    screen
      .getByRole('link', { name: 'Changing an uncontrolled input to be controlled' })
      .getAttribute('href'),
  ).toBe('#/field-guide/uncontrolled-to-controlled');

  fireEvent.change(search, { target: { value: 'Page reloads on submit' } });
  expect(screen.getByRole('link', { name: 'Page reloads on submit' }).getAttribute('href')).toBe(
    '#/field-guide/page-reloads-on-submit',
  );

  fireEvent.change(search, { target: { value: 'Number input gives a string' } });
  expect(
    screen.getByRole('link', { name: 'Number input gives a string' }).getAttribute('href'),
  ).toBe('#/field-guide/number-input-gives-string');
});
