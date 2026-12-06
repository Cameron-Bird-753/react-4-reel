// End-to-end test for lesson a10 through the app shell
// (docs/architecture/lesson-spec.md sections 1 and 11 and
// lessons-m16-spec.md section a10): the lesson page shows the title, the three
// variants, the summary box and the seven sections; with the Bad hardcoded-ids
// variant the second "Name" label focuses the first input (the section's "E2E
// wrong result"); and the new Field Guide entry is found by a search.
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a10', async () => {
  render(<App />);
  goTo('#/lesson/a10');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'useId, useImperativeHandle and ref as a prop',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', {
      name: 'Good: a unique id per field, a method per chart',
    }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: two widgets share one id' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', {
      name: 'Bad: the parent rewrites the child\u2019s DOM',
    }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/each copy builds its label, input and hint ids from useId/),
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

  // The Good demo mounts and shows both field copies and the chart.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: a unique id per field, a method per chart',
    }),
  ).toBeTruthy();
  expect(await screen.findByLabelText('Widget title')).toBeDefined();
  expect(screen.getByLabelText('Widget owner')).toBeDefined();
});

it('the hardcoded-ids demo focuses the first input from the second label (E2E wrong result)', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/lesson/a10');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: a unique id per field, a method per chart',
  });

  const firstRoot = document.querySelector('.demo-root');
  // Keep one act open across the variant switch and the new root's first
  // renders, so the new session settles before the test reads it.
  await act(async () => {
    fireEvent.click(
      screen.getByRole('radio', { name: 'Bad: two widgets share one id' }),
    );
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 100);
    });
  });

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  expect(
    await within(demoRoot).findByRole('heading', {
      name: 'Ops Dashboard: two widgets that share one id',
    }),
  ).toBeTruthy();

  const labels = within(demoRoot).getAllByText('Name');
  const inputs = within(demoRoot).getAllByRole('textbox');
  expect(labels).toHaveLength(2);
  expect(inputs).toHaveLength(2);

  // The wrong result: the second label focuses the first input, because both
  // copies of the field use id="name".
  await user.click(labels[1]);
  expect(document.activeElement).toBe(inputs[0]);
  expect(document.activeElement).not.toBe(inputs[1]);
});

it('finds the new Field Guide entry by searching "forwardRef everywhere" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'forwardRef everywhere' },
  });

  const link = screen.getByRole('link', {
    name: 'forwardRef everywhere, or a ref that never arrives',
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/forwardref-everywhere');
});
