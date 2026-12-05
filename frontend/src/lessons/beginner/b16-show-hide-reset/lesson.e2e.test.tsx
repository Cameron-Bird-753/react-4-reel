// End-to-end test for lesson b16 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m7-spec.md section 0):
// the lesson page shows the title, the four variants, the summary box and the
// seven sections; with the Bad no-reset-on-switch variant, Customer B shows
// Customer A's draft after "Switch customer"; the two new Field Guide entries
// are reachable by search.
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

it('shows the title, four variants, the summary box and the seven sections at #/lesson/b16', async () => {
  render(<App />);
  goTo('#/lesson/b16');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Showing, hiding and resetting' }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    4,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: hide without unmounting' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: component inside component' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: unmount loses the draft' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: no reset on switch' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The draft is hidden with the hidden attribute/),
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

  // The Good demo has mounted and shows Customer A's note form.
  expect(await screen.findByRole('heading', { name: 'Customer note' })).toBeTruthy();
  expect(screen.getByRole('textbox', { name: 'Draft note' })).toBeDefined();
});

it('the no-reset variant shows Customer A\u2019s draft under Customer B', async () => {
  render(<App />);
  goTo('#/lesson/b16');
  await screen.findByRole('heading', { name: 'Customer note' });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: no reset on switch' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const noteA = await within(demoRoot).findByRole('textbox', { name: 'Draft note' });
  fireEvent.change(noteA, { target: { value: 'milk first' } });
  fireEvent.click(within(demoRoot).getByRole('button', { name: 'Switch customer' }));

  // The wrong result: the heading names the new customer, the draft did not reset.
  expect(
    within(demoRoot).getByRole('heading', { name: 'Note for Customer B' }),
  ).toBeDefined();
  const noteB = within(demoRoot).getByRole('textbox', {
    name: 'Draft note',
  }) as HTMLInputElement;
  expect(noteB.value).toBe('milk first');
});

it('finds the two new b16 rendering and state entries by searching the Field Guide', () => {
  render(<App />);
  goTo('#/field-guide');
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: 'Input loses focus on every keystroke' } });
  expect(
    screen
      .getByRole('link', { name: 'Input loses focus on every keystroke' })
      .getAttribute('href'),
  ).toBe('#/field-guide/subtree-resets-focus-lost');

  fireEvent.change(search, { target: { value: 'State resets when it should persist' } });
  expect(
    screen
      .getByRole('link', {
        name: 'State resets when it should persist, or persists when it should reset',
      })
      .getAttribute('href'),
  ).toBe('#/field-guide/reset-or-persist-wrong');
});
