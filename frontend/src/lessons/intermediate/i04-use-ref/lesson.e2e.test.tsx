// End-to-end test for lesson i04 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m13-spec.md section
// i04): the lesson page shows the title, the four variants, the summary box and
// the seven sections; with the no-focus-return variant the section's "E2E wrong
// result" shows focus on the page body after the dialog closes; the Field Guide
// search finds the new ref-current-is-null entry.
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

it('shows the title, four variants, the summary box and the seven sections at #/lesson/i04', async () => {
  render(<App />);
  goTo('#/lesson/i04');

  expect(
    screen.getByRole('heading', { level: 1, name: 'useRef: DOM refs, focus and mutable values' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(4);
  expect(screen.getByRole('radio', { name: 'Good: focus moved, trapped and returned' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: ref read during render' })).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: focus lost when the dialog closes' }),
  ).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: counter kept in a ref' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/Opening the dialog moves focus to the first field/)).toBeDefined();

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

  // The Good demo mounts in a microtask and shows its dialog opener. The ref
  // counter is a diagnostic, so its exact number depends on StrictMode's
  // development double render.
  expect(await screen.findByRole('heading', { name: 'Edit product dialog' })).toBeDefined();
  expect(screen.getByText(/Renders so far \(kept in a ref\): \d+/)).toBeDefined();
});

it('the no-focus-return variant leaves focus on body (E2E wrong result)', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/lesson/i04');
  await screen.findByRole('heading', { name: 'Edit product dialog' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: focus lost when the dialog closes' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();

  const opener = await within(root).findByRole('button', { name: 'Edit product' });
  await user.click(opener);
  expect(within(root).getByRole('dialog', { name: 'Edit product' })).toBeDefined();

  // The click focuses the Close button; removing it drops focus to the body.
  await user.click(within(root).getByRole('button', { name: 'Close' }));

  expect(within(root).queryByRole('dialog')).toBeNull();
  // Nothing returns focus, so the page body holds it: the section's wrong result.
  await waitFor(() => expect(document.activeElement).toBe(document.body));
});

it('shows the ref-read and ref-counter variants in the lesson page', async () => {
  render(<App />);
  goTo('#/lesson/i04');
  await screen.findByRole('heading', { name: 'Edit product dialog' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: ref read during render' }));

  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBe(firstRoot);
  });
  const readRoot = demoRoot();
  expect(
    await within(readRoot).findByText(/The render read the ref before the input existed/),
  ).toBeDefined();

  const secondRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: counter kept in a ref' }));

  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBe(secondRoot);
  });
  const counterRoot = demoRoot();
  expect(await within(counterRoot).findByText('Clicks: 0')).toBeDefined();
});

it('finds "ref.current is null" by search on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'ref.current is null' },
  });

  const link = screen.getByRole('link', { name: 'ref.current is null' });
  expect(link.getAttribute('href')).toBe('#/field-guide/ref-current-is-null');
});

it('finds "Focus lost after closing a dialog" by search on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Focus lost after closing a dialog' },
  });

  const link = screen.getByRole('link', { name: 'Focus lost after closing a dialog' });
  expect(link.getAttribute('href')).toBe('#/field-guide/focus-lost-after-close');
});
