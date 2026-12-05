// End-to-end test for lesson r01 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m8-spec.md section
// r01): the lesson page shows the title, the two variants, the summary box and
// the seven sections; the Good tour ends at the CartBadge file; and with the
// Bad variant the tour ends at the unused file, which is the section's "E2E
// wrong result".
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
  // next test starts its session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r01', async () => {
  render(<App />);
  goTo('#/lesson/r01');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Reading an unfamiliar React project' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: guided tour' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: guess and grep' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/follow the project in the order its code runs/)).toBeDefined();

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

  // The reading checklist is part of the lesson text.
  expect(
    screen.getByRole('heading', {
      level: 3,
      name: 'Checklist: questions to ask at each step',
    }),
  ).toBeDefined();

  // The Good demo has mounted; finding the Cart badge opens the right file.
  await screen.findByRole('heading', { name: 'Shop project tour' });
  fireEvent.change(within(demoRoot()).getByLabelText('What is on screen'), {
    target: { value: 'cart-badge' },
  });
  fireEvent.click(within(demoRoot()).getByRole('button', { name: 'Find the file' }));

  const viewer = within(demoRoot()).getByRole('region', { name: 'File viewer' });
  expect(within(viewer).getByText('src/cart/CartContext.tsx')).toBeDefined();
  expect(within(viewer).getByText(/export function CartBadge/)).toBeDefined();
});

it('Bad tour ends at the unused file (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r01');
  await screen.findByRole('heading', { name: 'Shop project tour' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: guess and grep' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(await within(root).findByRole('heading', { name: 'Shop project tour' })).toBeDefined();

  fireEvent.click(within(root).getByRole('button', { name: 'Find the file' }));

  const viewer = within(root).getByRole('region', { name: 'File viewer' });
  expect(within(viewer).getByText('src/archive/OldCartWidget.tsx')).toBeDefined();
  expect(within(root).getByText(/unused old component/)).toBeDefined();
});
