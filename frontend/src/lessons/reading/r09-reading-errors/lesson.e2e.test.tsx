// End-to-end test for lesson r09 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m11-spec.md section
// r09): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the reading checklist; with the Bad variant the viewer
// shows the library-frame dead end, which is the section's "E2E wrong result".
// The section links an existing Field Guide entry rather than a new one, so
// there is no new-entry search here.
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r09', async () => {
  render(<App />);
  goTo('#/lesson/r09');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Reading error messages and stack traces' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: error reader' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: wrong line' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/Five errors of the kinds a React project produces/),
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

  // The reading checklist is part of the lesson text.
  expect(
    screen.getByRole('heading', { level: 3, name: 'Checklist: questions to ask of an error' }),
  ).toBeDefined();

  // The Good demo has mounted and splits the first error into its parts: the
  // React fixture shows its component stack and the first frame in the file.
  await screen.findByRole('heading', { name: 'Read the error by its parts' });
  const root = demoRoot();
  const parts = within(root).getByRole('region', { name: 'Error parts' });
  expect(parts.querySelector('[data-part="first-frame"]')?.textContent).toContain(
    'ProductCard at Shop.tsx:18:24',
  );
  expect(parts.querySelector('[data-part="component-stack"]')?.textContent).toContain(
    'ProductList (Shop.tsx:41:11)',
  );
});

it('Bad wrong line shows the library-frame dead end (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r09');
  await screen.findByRole('heading', { name: 'Read the error by its parts' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: wrong line' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'A stack read from the bottom' }),
  ).toBeDefined();

  const deadEnd = within(root).getByRole('region', { name: 'The library-frame dead end' });
  expect(
    within(deadEnd).getByRole('heading', { name: 'The library-frame dead end' }),
  ).toBeDefined();
  expect(
    within(deadEnd).getAllByText(/react-dom\.development\.js/).length,
  ).toBeGreaterThan(0);
  expect(
    within(deadEnd).getByText(/ProductCard at Shop\.tsx:18:24/),
  ).toBeDefined();
  expect(within(deadEnd).getByText(/https:\/\/react\.dev\/errors\/185/)).toBeDefined();
});
