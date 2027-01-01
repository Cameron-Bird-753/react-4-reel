// The Optimisation lessons through the app shell (docs/architecture/
// lesson-spec.md section 1): each page shows its sections and its animation,
// and one bad variant shows its wrong result.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../../app/App';
import { labValues } from '../../lab/values';
import { lessons } from '..';

vi.mock('./slow-work', () => ({
  drawChart: () => [10, 20],
  timed: <T,>(work: () => T) => ({ value: work(), cost: '5 ms' }),
}));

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
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

const track = lessons.filter((lesson) => lesson.track === 'optimisation');

it.each(track.map((lesson) => [lesson.id, lesson] as const))('%s shows its sections and an open animation', async (id, lesson) => {
  render(<App />);
  goTo(`#/lesson/${id}`);

  expect(screen.getByRole('heading', { level: 1, name: lesson.title })).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(3);
  for (const section of ['Plain', 'Technical', 'What breaks & why', 'How to spot it', 'Code review']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(document.querySelector<HTMLDetailsElement>('#section-watch')?.open).toBe(true);
  expect(await screen.findByRole('heading', { name: /^Ops Dashboard: / })).toBeDefined();
});

it('o03 "stuck at one" stays at 1 (wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/o03?v=empty-deps');

  // The prediction comes first; "3" is the wrong guess most people make.
  fireEvent.click(screen.getByRole('radio', { name: '3' }));
  expect(screen.getByText('Incorrect')).toBeDefined();
  const button = await screen.findByRole('button', { name: 'Add alert' });
  fireEvent.click(button);
  fireEvent.click(button);
  fireEvent.click(button);
  expect(await screen.findByText('Alerts: 1')).toBeDefined();
});

it('opens a closed animation from the jump list', () => {
  render(<App />);
  goTo('#/lesson/b17');

  const watch = document.querySelector<HTMLDetailsElement>('#section-watch');
  expect(watch?.open).toBe(false);
  const jump = screen.getByRole('navigation', { name: 'Lesson sections' });
  fireEvent.click(within(jump).getByRole('link', { name: 'Watch it' }));
  expect(watch?.open).toBe(true);
});
