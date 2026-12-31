// End-to-end test for lesson i10 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m14-spec.md section
// i10): the lesson page shows the title, the three variants, the summary box
// and the seven sections; the one-boundary-for-all variant leaves no widgets
// after the error (the section's "E2E wrong result"); and a Field Guide search
// finds the new whole-page-blank and boundary-does-not-catch entries. React
// logs the caught render error to the Console, so the tests silence
// console.error and restore it afterwards.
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

function demoRoot(): HTMLElement {
  return document.querySelector('.demo-root') as HTMLElement;
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  // React 19 reports a render error caught by a boundary with console.error;
  // the demo shows its own box, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // A lesson or entry page mounts DemoLab; wait for its teardown microtask
  // before the next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i10', async () => {
  render(<App />);
  goTo('#/lesson/i10');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Error boundaries' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: each widget has its own boundary' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: one boundary for everything' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: the boundary misses a click-handler error' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/Each widget sits in its own error boundary/)).toBeDefined();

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
  // show literally. Check the real text.
  expect(
    screen.getByText(
      'Reproduce the error and read the Console: React 19 prints the error, then "The above error occurred in the <FragileReactions> component." and a sentence naming the boundary it used.',
    ),
  ).toBeDefined();
  expect(screen.queryByText(/&quot;|&gt;|&apos;/)).toBeNull();

  // The Good demo mounts and shows its three widget headings.
  await screen.findByRole('heading', { name: 'One widget breaks, the rest keep working' });
  const root = demoRoot();
  expect(root).not.toBeNull();
  expect(within(root).getByRole('heading', { name: 'Room: the north wall' })).toBeDefined();
  expect(within(root).getByRole('heading', { name: 'Composer' })).toBeDefined();
});

it('the one-boundary-for-all variant leaves no widgets after the error (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i10');
  await screen.findByRole('heading', { name: 'One widget breaks, the rest keep working' });

  const firstRoot = demoRoot();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: one boundary for everything' }),
  );

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  await within(root).findByRole('heading', {
    name: 'One boundary, one fallback for everything',
  });
  expect(within(root).getByRole('heading', { name: 'Members' })).toBeDefined();

  fireEvent.click(
    within(root).getByRole('button', { name: 'Break the reactions widget' }),
  );

  const alert = await within(root).findByRole('alert');
  expect(alert.textContent).toContain('The whole panel stopped');
  expect(alert.textContent).toContain('The reactions widget could not read the room.');
  // None of the widgets remain: the single boundary replaced its whole subtree.
  expect(within(root).queryByRole('heading', { name: 'Room: the north wall' })).toBeNull();
  expect(within(root).queryByRole('heading', { name: 'Reactions' })).toBeNull();
  expect(within(root).queryByRole('heading', { name: 'Members' })).toBeNull();
});

it('finds the new i10 error entries from a Field Guide search', async () => {
  render(<App />);
  goTo('#/field-guide');
  await screen.findByRole('searchbox', { name: 'Search' });

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Whole page goes blank' },
  });
  const blankLink = screen.getByRole('link', { name: 'Whole page goes blank' });
  expect(blankLink.getAttribute('href')).toBe('#/field-guide/whole-page-blank');

  goTo('#/field-guide/whole-page-blank');
  await screen.findByRole('heading', { level: 1, name: /The screen goes blank/ });
  expect(screen.getByRole('link', { name: 'i10: Error boundaries' })).toBeDefined();

  goTo('#/field-guide');
  await screen.findByRole('searchbox', { name: 'Search' });
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: "Error boundary doesn't catch it" },
  });
  const missLink = screen.getByRole('link', { name: "Error boundary doesn't catch it" });
  expect(missLink.getAttribute('href')).toBe('#/field-guide/boundary-does-not-catch');

  goTo('#/field-guide/boundary-does-not-catch');
  await screen.findByRole('heading', { level: 1, name: /A widget is wrapped in an error boundary/ });
  expect(screen.getByRole('link', { name: 'i10: Error boundaries' })).toBeDefined();
});
