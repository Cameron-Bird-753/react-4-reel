// End-to-end test for lesson r02 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m8-spec.md section
// r02): the lesson page shows the title, the two variants, the summary box and
// the seven sections; the Good reading order shows the six labelled parts; and
// with the Bad variant, "Show findings" shows the three findings, which is the
// section's "E2E wrong result". A Field Guide search finds the new
// derived-value-out-of-sync entry.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

const PART_LABELS = ['Props', 'State', 'Derived values', 'Effects', 'Handlers', 'JSX'];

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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/r02', async () => {
  render(<App />);
  goTo('#/lesson/r02');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Reading a component top to bottom' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: reading order' })).toHaveProperty(
    'checked',
    true,
  );
  expect(
    screen.getByRole('radio', { name: 'Bad: tangled component' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/split into the six parts a reader meets from top to bottom/)).toBeDefined();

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
      name: 'Checklist: questions to ask at each part',
    }),
  ).toBeDefined();

  // The Good demo has mounted and shows the six labelled parts in order.
  await screen.findByRole('heading', { name: 'Read the CartPanel top to bottom' });
  const parts = within(demoRoot()).getByRole('region', { name: 'Reading parts' });
  expect(
    within(parts)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent),
  ).toEqual(PART_LABELS);
});

it('Bad tangled component shows the three findings (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/r02');
  await screen.findByRole('heading', { name: 'Read the CartPanel top to bottom' });

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: tangled component' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const root = demoRoot();
  expect(
    await within(root).findByRole('heading', { name: 'Read the tangled CartPanel' }),
  ).toBeDefined();

  expect(within(root).queryByRole('heading', { name: 'Findings' })).toBeNull();

  fireEvent.click(within(root).getByRole('button', { name: 'Show findings' }));

  const findings = within(root).getByRole('region', { name: 'Findings' });
  const findingHeadings = within(findings).getAllByRole('heading', { level: 4 });
  expect(findingHeadings).toHaveLength(3);
  expect(findingHeadings.map((heading) => heading.textContent)).toEqual([
    'Derived total is stored in state and synced by an effect',
    'The remove handler mutates the items prop',
    'The list hides an && whose left side is a number',
  ]);
});

it('finds the derived-value entry by searching "derived value out of sync" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'derived value out of sync' },
  });

  expect(
    screen
      .getByRole('link', { name: 'Derived value out of sync' })
      .getAttribute('href'),
  ).toBe('#/field-guide/derived-value-out-of-sync');
});
