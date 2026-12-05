// End-to-end test for lesson b09 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the three variants, the summary box and the seven sections; with the
// Bad two-cart-counts variant the header says 0 items while the panel says 2;
// a Field Guide search finds the new ownership entry.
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/b09', async () => {
  render(<App />);
  goTo('#/lesson/b09');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Ownership: who owns what' }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    3,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: one owner, props down' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: two cart counts' })).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: a child pushes into the parent array' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/ShopPage owns the cart array/)).toBeDefined();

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

  // The Good demo has mounted and shows its single-owner cart.
  expect(await screen.findByText('Cart: 0 items')).toBeTruthy();
});

it('the two-cart-counts variant shows header 0 items and panel 2 items', async () => {
  render(<App />);
  goTo('#/lesson/b09');
  await screen.findByText('Cart: 0 items');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: two cart counts' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const addDeskLamp = await within(demoRoot).findByRole('button', { name: 'Add Desk lamp' });
  fireEvent.click(addDeskLamp);
  fireEvent.click(addDeskLamp);

  // The wrong result: the two displays kept separate counts.
  expect(within(demoRoot).getByText('Header: 0 items')).toBeDefined();
  expect(within(demoRoot).getByText('Cart panel: 2 items')).toBeDefined();
});

it('finds the ownership entry by searching "Two places show different values" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Two places show different values for the same thing' },
  });

  const link = screen.getByRole('link', {
    name: 'Two places show different values for the same thing',
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/two-places-different-values');
});
