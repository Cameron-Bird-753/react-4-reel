import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentType } from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import type { Lesson } from '../engine/types';
import { lessons as registryLessons } from '../lessons';
import { App } from './App';
import { markVisited } from './progress';

const Demo: ComponentType = () => null;

// The home page's count line, so the test derives it from the lesson list
// instead of hard-coding a number that every new lesson would break.
function trackCountText(count: number, visited = 0): string {
  return `${count} ${count === 1 ? 'lesson' : 'lessons'} · ${visited} visited`;
}

function makeLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: 'b99',
    track: 'beginner',
    lab: 'clock',
    title: 'Fixture lesson',
    plainGoal: 'A fixture goal for the shell tests.',
    variants: [
      {
        id: 'good',
        label: 'Good',
        kind: 'good',
        summary: 'The good fixture counts up in state.',
        Demo,
        source: 'export const good = true;',
      },
      {
        id: 'bad',
        label: 'Bad',
        kind: 'bad',
        summary: 'The bad fixture counts up too, without a cleanup.',
        Demo,
        source: 'export const good = false;',
      },
    ],
    Plain: Demo,
    Technical: Demo,
    whatBreaks: Demo,
    spotIt: [{ tool: 'Console', steps: ['Read the error'] }],
    versions: { same: 'The same in React 18 and 19.', source: 'https://react.dev/learn' },
    review: [{ snippet: 'x', question: 'Why?', choices: ['Because'], answer: 0, why: 'It is.' }],
    learnMore: 'Explain this to me.',
    concepts: [],
    pitfalls: [],
    ...overrides,
  };
}

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

// Captured before any lesson page demo patches the timer globals.
const originalSetTimeout = globalThis.setTimeout;

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask to restore
  // the patched globals before the next test.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
});

it('shows the app heading and the five tracks as links with counts', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: 'react-4-reel' })).toBeDefined();
  const tracks = [
    ['beginner', 'Beginner'],
    ['intermediate', 'Intermediate'],
    ['advanced', 'Advanced'],
    ['optimisation', 'Optimisation'],
    ['reading', 'Reading & Reviewing'],
  ];
  for (const [id, name] of tracks) {
    const link = screen.getByRole('link', { name });
    expect(link.getAttribute('href')).toBe(`#/track/${id}`);
    expect(screen.getByText(name)).toBeDefined();
  }
  // Counts come from the registry, so adding a lesson cannot break this test.
  for (const [id] of tracks) {
    const count = registryLessons.filter((lesson) => lesson.track === id).length;
    expect(screen.getAllByText(trackCountText(count)).length).toBeGreaterThan(0);
  }
});

it('shows the home links to the field guide, concepts and glossary', () => {
  render(<App />);

  expect(screen.getByRole('link', { name: 'Field Guide' }).getAttribute('href')).toBe(
    '#/field-guide',
  );
  expect(screen.getByRole('link', { name: 'Concepts' }).getAttribute('href')).toBe('#/concepts');
  expect(screen.getByRole('link', { name: 'Glossary' }).getAttribute('href')).toBe('#/glossary');
  expect(screen.getByRole('link', { name: 'Drills' }).getAttribute('href')).toBe('#/drills');
});

it('links to the update-cycle guide from the top bar (after Drills) and the home page', () => {
  render(<App />);

  const header = screen.getByRole('banner');
  const headerLinks = within(header)
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')]);
  expect(headerLinks.slice(0, 5)).toEqual([
    ['Home', '#/'],
    ['Drills', '#/drills'],
    ['How React updates', '#/react-cycle'],
    ['Sandbox', '#/sandbox'],
    ['Visuals', '#/visuals'],
  ]);

  // The Reference list repeats the link on the home page.
  const guideLinks = screen
    .getAllByRole('link', { name: 'How React updates' })
    .map((link) => link.getAttribute('href'));
  expect(guideLinks).toEqual(['#/react-cycle', '#/react-cycle']);
});

it('ends the home Reference list with the Sandbox link', () => {
  render(<App />);

  const items = within(document.querySelector('.reference-links') as HTMLElement).getAllByRole('link');
  expect(items.map((link) => [link.textContent, link.getAttribute('href')]).at(-1)).toEqual([
    'Sandbox',
    '#/sandbox',
  ]);
});

it('shows the Sandbox page with its breadcrumb', () => {
  render(<App />);

  goTo('#/sandbox');

  expect(screen.getByRole('heading', { level: 1, name: 'Sandbox' })).toBeDefined();
  const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
  expect(within(breadcrumb).getByText('Sandbox')).toBeDefined();
});

it('shows the update-cycle guide with its breadcrumb', () => {
  render(<App />);

  goTo('#/react-cycle');

  expect(
    screen.getByRole('heading', { level: 1, name: 'How React updates the page' }),
  ).toBeDefined();
  const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
  expect(within(breadcrumb).getByText('How React updates')).toBeDefined();
  expect(screen.getByRole('heading', { level: 2, name: 'Trigger' })).toBeDefined();
});

it('opens the guide at the step in the URL and falls back to Trigger for an unknown step', () => {
  render(<App />);

  goTo('#/react-cycle?step=commit');
  expect(screen.getByRole('heading', { level: 2, name: 'Commit' })).toBeDefined();

  goTo('#/react-cycle?step=start');
  expect(screen.getByRole('heading', { level: 2, name: 'Trigger' })).toBeDefined();
});

it('changes the guide step and the URL from the diagram and Previous / Next', () => {
  render(<App />);
  goTo('#/react-cycle');

  // A diagram box selects its step and keeps it in the URL.
  fireEvent.click(screen.getByRole('button', { name: 'Commit' }));
  expect(screen.getByRole('heading', { level: 2, name: 'Commit' })).toBeDefined();
  expect(window.location.hash).toBe('#/react-cycle?step=commit');

  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('heading', { level: 2, name: 'Paint' })).toBeDefined();
  expect(window.location.hash).toBe('#/react-cycle?step=paint');

  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  expect(screen.getByRole('heading', { level: 2, name: 'Commit' })).toBeDefined();
  expect(window.location.hash).toBe('#/react-cycle?step=commit');
});

it('navigates to a track page grouped by lab', () => {
  render(<App lessons={[makeLesson()]} />);

  goTo('#/track/beginner');

  expect(screen.getByRole('heading', { level: 1, name: 'Beginner' })).toBeDefined();
  expect(screen.getByRole('heading', { level: 2, name: 'Clock & Counter' })).toBeDefined();
});

it('shows a registered lesson as not started, then visited after markVisited', () => {
  render(<App lessons={[makeLesson()]} />);
  goTo('#/track/beginner');

  expect(screen.getByRole('link', { name: 'b99: Fixture lesson' })).toBeDefined();
  expect(screen.getByText('A fixture goal for the shell tests.')).toBeDefined();
  expect(screen.getByText('not started')).toBeDefined();

  act(() => {
    markVisited('b99');
  });

  expect(screen.queryByText('not started')).toBeNull();
  expect(screen.getByText('visited')).toBeDefined();
});

it('counts visited lessons on the home page', () => {
  markVisited('b99');

  render(<App lessons={[makeLesson()]} />);

  expect(screen.getByText('1 lesson · 1 visited')).toBeDefined();
  expect(screen.getAllByText('0 lessons · 0 visited')).toHaveLength(4);
});

it('shows the lesson page for a known lesson id', () => {
  render(<App lessons={[makeLesson()]} />);

  goTo('#/lesson/b99');

  expect(screen.getByRole('heading', { level: 1, name: 'Fixture lesson' })).toBeDefined();
  expect(screen.getByRole('group', { name: 'Variant' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Good: Good' })).toHaveProperty('checked', true);
});

it('shows the glossary page', () => {
  render(<App />);

  goTo('#/glossary');
  expect(screen.getByRole('heading', { level: 1, name: 'Glossary' })).toBeDefined();
  expect(screen.getByText('Cleanup')).toBeDefined();
});

it('shows the concepts list and says when a concept card is missing', () => {
  render(<App />);

  goTo('#/concepts');
  expect(screen.getByRole('heading', { level: 1, name: 'Concepts' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Ownership' })).toBeDefined();

  // Every model of the eight now has a card, so use an id that has none.
  goTo('#/concepts/not-a-model');
  expect(screen.getByRole('heading', { level: 1, name: 'Concept not found' })).toBeDefined();
});

it('shows the field guide list and says when an entry is missing', () => {
  render(<App />);

  goTo('#/field-guide');
  expect(screen.getByRole('heading', { level: 1, name: 'Field Guide' })).toBeDefined();
  expect(screen.getByRole('heading', { level: 2, name: 'Start from what you see' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Clock runs faster each time' })).toBeDefined();

  goTo('#/field-guide/nope');
  expect(screen.getByRole('heading', { level: 1, name: 'Entry not found' })).toBeDefined();
});

it('shows the drills page from the top bar', () => {
  render(<App />);

  goTo('#/drills');

  expect(screen.getByRole('heading', { level: 1, name: 'Spot the bug' })).toBeDefined();
  expect(screen.getByRole('button', { name: 'Daily five' })).toBeDefined();
  expect(screen.getByRole('button', { name: 'By category' })).toBeDefined();
});

it('shows Page not found for an unknown hash', () => {
  render(<App />);

  goTo('#/does-not-exist');

  expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Go home' })).toBeDefined();
});
