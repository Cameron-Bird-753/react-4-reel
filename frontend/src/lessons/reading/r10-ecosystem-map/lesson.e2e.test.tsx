// End-to-end test for lesson r10 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m11-spec.md section
// r10): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the reading checklist; with the Bad variant the viewer
// shows the server text and the client text differ, which is the section's
// "E2E wrong result"; and a Field Guide search finds the new hydration-mismatch
// entry.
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r10', async () => {
  render(<App />);
  goTo('#/lesson/r10');

  expect(
    screen.getByRole('heading', { level: 1, name: 'The ecosystem map' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: ecosystem map' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: hydration mismatch' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/A clickable map of the kinds of package and folder/),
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
    screen.getByRole('heading', { level: 3, name: 'Checklist: questions to ask of a code base' }),
  ).toBeDefined();

  // The Good demo has mounted and opens a node's explanation.
  await screen.findByRole('heading', { name: 'The ecosystem map' });
  const root = demoRoot();
  const detail = within(root).getByRole('region', { name: 'Node explanation' });
  expect(within(detail).getByRole('heading', { level: 3 })).toHaveProperty(
    'textContent',
    'Build tool and dev server',
  );

  fireEvent.click(within(root).getByRole('button', { name: 'Hydration' }));
  expect(
    within(detail).getByRole('heading', { level: 3, name: 'Hydration' }),
  ).toBeDefined();
  expect(within(detail).getByText(/takes over the HTML the server sent/)).toBeDefined();
});

it('Bad hydration mismatch shows the server and client texts differ (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r10');
  await screen.findByRole('heading', { name: 'The ecosystem map' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: hydration mismatch' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', {
      name: 'The server text and the client text',
    }),
  ).toBeDefined();

  const comparison = within(root).getByRole('region', { name: 'Server and client text' });
  const serverText = comparison.querySelector('[data-text="server"]')?.textContent ?? '';
  const clientText = comparison.querySelector('[data-text="client"]')?.textContent ?? '';
  expect(serverText).toContain('09:00');
  expect(clientText).toContain('09:01');
  expect(serverText).not.toBe(clientText);

  const warning = within(root).getByRole('region', { name: 'React hydration warning' });
  expect(
    within(warning).getByText(/Hydration failed because the server rendered text/),
  ).toBeDefined();
});

it('finds the new entry by searching "server and client text" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'server and client text' },
  });

  const link = screen.getByRole('link', {
    name: 'Text flickers or a warning about server and client text',
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/hydration-mismatch');
});
