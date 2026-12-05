// End-to-end test for lesson i05 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m13-spec.md section
// i05): the lesson page shows the title, the three variants, the summary box
// and the seven sections; with the boolean-soup variant the section's "E2E
// wrong result" shows "Loading…" and the error text together after a retry; the
// existing impossible-state-reachable Field Guide entry now links lesson i05.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

function demoRoot(): HTMLElement {
  return document.querySelector('.demo-root') as HTMLElement;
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i05', async () => {
  render(<App />);
  goTo('#/lesson/i05');

  expect(
    screen.getByRole('heading', { level: 1, name: 'useReducer and impossible states' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: one status value at a time' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: loading and error at once' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: reducer mutates the state' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The checkout keeps its whole status in one reducer value/),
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

  // spotIt steps are plain strings rendered as text, so an HTML entity would
  // show literally (for example "&gt;" instead of ">"). Check the real text.
  expect(
    screen.getByText(
      'Select the checkout in React DevTools > Components and read its Hooks panel: the Good component has one reducer hook whose value is an object with a status field.',
    ),
  ).toBeDefined();
  expect(
    screen.getByText(
      'Select "Bad: loading and error at once" and retry: separate setState lines for the two flags run, and the screen ends up with two status lines.',
    ),
  ).toBeDefined();
  expect(screen.queryByText(/&quot;|&gt;|&apos;/)).toBeNull();

  // The Good checkout mounts in a microtask and shows its single status line.
  expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeDefined();
  expect(screen.getAllByRole('status')).toHaveLength(1);
  expect(screen.getByRole('status').textContent).toBe('Ready to place your order.');
});

it('the boolean-soup variant shows Loading and Error together (E2E wrong result)', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/lesson/i05');
  await screen.findByRole('heading', { name: 'Checkout' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: loading and error at once' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();

  await user.click(await within(root).findByRole('button', { name: 'Place order' }));
  expect(
    await within(root).findByText('Error: the shop could not confirm the order.'),
  ).toBeDefined();
  expect(within(root).queryByText('Loading…')).toBeNull();

  // The retry turns loading back on but leaves the error flag true.
  await user.click(within(root).getByRole('button', { name: 'Try again' }));

  expect(within(root).getByText('Loading…')).toBeDefined();
  expect(within(root).getByText('Error: the shop could not confirm the order.')).toBeDefined();
  expect(within(root).getAllByRole('status')).toHaveLength(2);
});

it('links the impossible-state-reachable entry to lesson i05', () => {
  render(<App />);
  goTo('#/field-guide/impossible-state-reachable');

  const link = screen.getByRole('link', {
    name: 'i05: useReducer and impossible states',
  });
  expect(link.getAttribute('href')).toBe('#/lesson/i05');
});
