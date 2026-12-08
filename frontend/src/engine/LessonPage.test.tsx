import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../app/App';
import { getProgress } from '../app/progress';
import { getUiPrefs, resetUiPrefs } from '../app/uiPrefs';
import { fixtureLesson } from '../lessons/__fixtures__/lessonFixture';
import type { Lesson } from './types';

// Captured before any demo session patches the globals.
const originalSetTimeout = globalThis.setTimeout;

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.replaceState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

function codeText(): string {
  return document.querySelector('.code-viewer')?.textContent ?? '';
}

function brokeText(): string {
  return document.querySelector('.variant-broke')?.textContent ?? '';
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // The demo teardown is a microtask; wait until the patched globals are back.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  resetUiPrefs();
  window.localStorage.clear();
});

it('shows the lesson title and the Track > Lab > Lesson breadcrumb', () => {
  render(<App lessons={[fixtureLesson]} />);

  goTo('#/lesson/b99');

  expect(screen.getByRole('heading', { level: 1, name: 'Fixture lesson' })).toBeDefined();
  expect(screen.getByText('A fixture goal for the lesson page tests.')).toBeDefined();
  const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
  expect(within(breadcrumb).getByRole('link', { name: 'Beginner' }).getAttribute('href')).toBe(
    '#/track/beginner',
  );
  expect(within(breadcrumb).getByText('Clock & Counter')).toBeDefined();
  expect(within(breadcrumb).getByText('b99: Fixture lesson')).toBeDefined();
  // The rail adds its own copy; the jump list keeps exactly one.
  const jump = screen.getByRole('navigation', { name: 'Lesson sections' });
  expect(within(jump).getAllByRole('link', { name: 'React 18 vs 19' })).toHaveLength(1);
});

it('links a lesson in LESSON_CYCLE to its steps under the plain goal', () => {
  const mappedLesson: Lesson = { ...fixtureLesson, id: 'b09', title: 'Mapped fixture lesson' };
  render(<App lessons={[mappedLesson]} />);
  goTo('#/lesson/b09');

  const header = document.querySelector('.lesson-header') as HTMLElement;
  const goal = within(header).getByText('A fixture goal for the lesson page tests.');
  const cycleLine = within(header).getByText(
    /In the React update cycle, this lesson is about:/,
  );
  expect(goal.compareDocumentPosition(cycleLine) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );

  const links = within(header).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual(['Trigger', 'Render']);
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '#/react-cycle?step=trigger',
    '#/react-cycle?step=render',
  ]);
});

it('shows no cycle line for a lesson outside LESSON_CYCLE', () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');

  expect(screen.queryByText(/In the React update cycle, this lesson is about:/)).toBeNull();
  expect(document.querySelector('.lesson-cycle')).toBeNull();
});

it('puts the section jump list directly under the header and above the variant view', () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');

  const header = document.querySelector('.lesson-header') as HTMLElement;
  const jump = screen.getByRole('navigation', { name: 'Lesson sections' });
  // The header's own "React 18 vs 19" link is gone; the jump list replaces it.
  expect(header.nextElementSibling).toBe(jump);
  const versionLinks = within(jump).getAllByRole('link', { name: 'React 18 vs 19' });
  expect(versionLinks).toHaveLength(1);

  const variantView = document.querySelector('.variant-view') as HTMLElement;
  expect(jump.compareDocumentPosition(variantView) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
});

it('shows the "How to read this demo" box between the jump list and the variant view', () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');

  const jump = screen.getByRole('navigation', { name: 'Lesson sections' });
  const tour = screen.getByRole('region', { name: 'How to read this demo' });
  const variantView = document.querySelector('.variant-view') as HTMLElement;
  // Full width, outside the demo column, after the jump list.
  expect(jump.nextElementSibling).toBe(tour);
  expect(tour.querySelector('.variant-view')).toBeNull();
  expect(tour.compareDocumentPosition(variantView) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );

  expect(
    within(tour).getByRole('heading', { level: 2, name: 'How to read this demo' }),
  ).toBeDefined();
  expect(tour.textContent).toContain("Three steps: 1. Read 'What you are looking at'.");
  expect(within(tour).getByRole('link', { name: 'How React updates' }).getAttribute('href')).toBe(
    '#/react-cycle',
  );
});

it('Got it hides the demo tour, stores the flag and leaves the reopen button', () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');

  fireEvent.click(screen.getByRole('button', { name: 'Got it' }));

  expect(screen.queryByRole('region', { name: 'How to read this demo' })).toBeNull();
  expect(getUiPrefs().demoTourDismissed).toBe(true);
  expect(screen.getByRole('button', { name: 'How to read this demo' })).toBeDefined();
});

it('the reopen button shows the demo tour again and keeps the stored value', () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');
  fireEvent.click(screen.getByRole('button', { name: 'Got it' }));

  fireEvent.click(screen.getByRole('button', { name: 'How to read this demo' }));

  const tour = screen.getByRole('region', { name: 'How to read this demo' });
  expect(within(tour).getByRole('button', { name: 'Got it' })).toBeDefined();
  expect(getUiPrefs().demoTourDismissed).toBe(true);
});

it('a new lesson after dismissal shows only the reopen button', () => {
  const secondLesson: Lesson = { ...fixtureLesson, id: 'b98', title: 'Second fixture lesson' };
  render(<App lessons={[fixtureLesson, secondLesson]} />);
  goTo('#/lesson/b99');
  fireEvent.click(screen.getByRole('button', { name: 'Got it' }));

  goTo('#/lesson/b98');

  expect(screen.getByRole('heading', { level: 1, name: 'Second fixture lesson' })).toBeDefined();
  expect(screen.queryByRole('region', { name: 'How to read this demo' })).toBeNull();
  expect(screen.getByRole('button', { name: 'How to read this demo' })).toBeDefined();
});

it('shows neither the demo tour nor its reopen button on a Field Guide entry page', () => {
  render(<App />);

  goTo('#/field-guide/renders-twice-in-dev');

  expect(screen.getByRole('heading', { level: 1 })).toBeDefined();
  expect(screen.queryByRole('region', { name: 'How to read this demo' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'How to read this demo' })).toBeNull();
});

it('renders the section rail with Demo and the seven sections at the end of the page', () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');

  const rail = screen.getByRole('navigation', { name: 'Page sections' });
  expect(within(rail).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
    '#section-demo',
    '#section-plain',
    '#section-technical',
    '#section-what-breaks',
    '#section-spot-it',
    '#section-versions',
    '#section-review',
    '#section-learn-more',
  ]);
  expect(within(rail).getByRole('button', { name: 'Back to top' })).toBeDefined();

  // The existing jump list stays, with its seven links.
  const jump = screen.getByRole('navigation', { name: 'Lesson sections' });
  expect(within(jump).getAllByRole('link')).toHaveLength(7);

  // The rail comes after the sections, at the end of the lesson page, and the
  // demo is a section that wraps the variant view.
  const page = document.querySelector('.lesson-page') as HTMLElement;
  const sections = page.querySelector('.lesson-sections') as HTMLElement;
  expect(page.contains(rail)).toBe(true);
  expect(sections.compareDocumentPosition(rail) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
  const demo = document.querySelector('#section-demo') as HTMLElement;
  expect(demo.getAttribute('aria-label')).toBe('Demo');
  expect(demo.querySelector('.variant-view')).not.toBeNull();
});

it('switches the variant, the code and the live demo, and keeps the variant in the URL', async () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');
  expect(await screen.findByText('Good demo count: 0')).toBeTruthy();
  expect(codeText()).toContain('Good demo count');

  fireEvent.click(screen.getByRole('radio', { name: 'Bad: no cleanup' }));

  expect(await screen.findByText('Bad demo count: 0')).toBeTruthy();
  expect(screen.queryByText('Good demo count: 0')).toBeNull();
  expect(codeText()).toContain('bad: this effect registers side effects');
  expect(window.location.hash).toBe('#/lesson/b99?v=bad-no-cleanup');
  expect(screen.getByRole('radio', { name: 'Bad: no cleanup' })).toHaveProperty('checked', true);
});

it('shows the selected variant summary above the code viewer and updates it with the switch', () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');

  const goodSummary = fixtureLesson.variants.find((variant) => variant.id === 'good')?.summary ?? '';
  const badSummary =
    fixtureLesson.variants.find((variant) => variant.id === 'bad-no-cleanup')?.summary ?? '';

  const summary = screen.getByText('What you are looking at').closest('.variant-summary') as HTMLElement;
  expect(summary.getAttribute('aria-live')).toBe('polite');
  expect(summary.textContent).toContain('Good');
  expect(summary.textContent).toContain(goodSummary);
  expect(summary.textContent).not.toContain(badSummary);

  // The learner reads the summary before the code it explains.
  const codeViewer = document.querySelector('.code-viewer') as HTMLElement;
  expect(summary.compareDocumentPosition(codeViewer) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );

  fireEvent.click(screen.getByRole('radio', { name: 'Bad: no cleanup' }));

  expect(summary.textContent).toContain('Bad');
  expect(summary.textContent).toContain(badSummary);
  expect(summary.textContent).not.toContain(goodSummary);
});

it('opens the variant named in ?v=', async () => {
  render(<App lessons={[fixtureLesson]} />);

  goTo('#/lesson/b99?v=bad-index-key');

  expect(screen.getByRole('radio', { name: 'Bad: index keys' })).toHaveProperty('checked', true);
  expect(codeText()).toContain('items.map');
  expect(await screen.findByText('Alpha')).toBeTruthy();
});

it('falls back to the first good variant for an unknown ?v=', () => {
  render(<App lessons={[fixtureLesson]} />);

  goTo('#/lesson/b99?v=nope');

  expect(screen.getByRole('radio', { name: 'Good: with cleanup' })).toHaveProperty('checked', true);
});

it('marks the lesson visited when the page opens', async () => {
  render(<App lessons={[fixtureLesson]} />);

  goTo('#/lesson/b99');

  await waitFor(() => expect(getProgress().b99?.visited).toBe(true));
});

it('shows Lesson not found for an unknown lesson id', () => {
  render(<App lessons={[fixtureLesson]} />);

  goTo('#/lesson/nope');

  expect(screen.getByRole('heading', { level: 1, name: 'Lesson not found' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Go home' })).toBeDefined();
});

it('Diff vs Good marks the lines that differ from the first good variant', async () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99?v=bad-no-cleanup');
  await screen.findByText('Bad demo count: 0');

  fireEvent.click(screen.getByRole('button', { name: 'Diff vs Good' }));

  const marks = document.querySelectorAll('[data-diff]');
  expect(marks.length).toBeGreaterThan(0);
  expect(
    document.querySelector('[data-diff="changed"], [data-diff="added"]')?.textContent,
  ).toMatch(/[+~]/);
  expect(screen.getByRole('button', { name: 'Diff vs Good' }).getAttribute('aria-pressed')).toBe(
    'true',
  );

  fireEvent.click(screen.getByRole('button', { name: 'Diff vs Good' }));
  expect(document.querySelectorAll('[data-diff]')).toHaveLength(0);
});

it('asks a variant prediction before mounting the demo on the lesson page', async () => {
  const predictedLesson: Lesson = {
    ...fixtureLesson,
    id: 'b97',
    variants: fixtureLesson.variants.map((variant) =>
      variant.id === 'good'
        ? {
            ...variant,
            prediction: {
              question: 'What does clicking Add one render?',
              choices: ['Two renders', 'One render'],
              answer: 1,
              explain: 'One state update schedules one render.',
            },
          }
        : variant,
    ),
  };

  render(<App lessons={[predictedLesson]} />);
  goTo('#/lesson/b97');

  expect(screen.getByRole('checkbox', { name: 'Predict first' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByText('What does clicking Add one render?')).toBeDefined();
  expect(screen.queryByText('Good demo count: 0')).toBeNull();

  fireEvent.click(screen.getByRole('radio', { name: 'One render' }));

  expect(await screen.findByText('Good demo count: 0')).toBeDefined();
  expect(screen.getByRole('status').textContent).toContain('Correct');
});

it('breaks the Good variant, follows it in the URL and fixes it back to Good', async () => {
  render(<App lessons={[fixtureLesson]} />);
  goTo('#/lesson/b99');
  await screen.findByText('Good demo count: 0');

  fireEvent.click(screen.getByRole('button', { name: 'Break it' }));
  fireEvent.click(screen.getByRole('button', { name: /no cleanup/ }));

  expect(screen.getByRole('radio', { name: 'Bad: no cleanup' })).toHaveProperty('checked', true);
  expect(window.location.hash).toBe('#/lesson/b99?v=bad-no-cleanup');
  expect(brokeText()).toContain('You broke: no cleanup');
  expect(screen.getByRole('button', { name: 'Diff vs Good' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  expect(document.querySelectorAll('[data-diff]').length).toBeGreaterThan(0);
  expect(await screen.findByText('Bad demo count: 0')).toBeTruthy();

  // An outside `?v=` change is not Break it: the state clears with it.
  goTo('#/lesson/b99?v=bad-index-key');
  expect(brokeText()).toBe('');
  expect(screen.getByRole('radio', { name: 'Bad: index keys' })).toHaveProperty('checked', true);

  fireEvent.click(screen.getByRole('radio', { name: 'Good: with cleanup' }));
  fireEvent.click(screen.getByRole('button', { name: 'Break it' }));
  fireEvent.click(screen.getByRole('button', { name: /no cleanup/ }));
  expect(brokeText()).toContain('You broke: no cleanup');

  fireEvent.click(screen.getByRole('button', { name: 'Fix it' }));

  expect(screen.getByRole('radio', { name: 'Good: with cleanup' })).toHaveProperty('checked', true);
  expect(window.location.hash).toBe('#/lesson/b99?v=good');
  expect(brokeText()).toBe('');
  expect(codeText()).toContain('Good demo count');
});

it('resets the page state when the hash moves to another lesson', async () => {  const secondLesson: Lesson = {
    ...fixtureLesson,
    id: 'b98',
    title: 'Second fixture lesson',
    review: [
      ...fixtureLesson.review,
      {
        snippet: 'const total = 0;',
        question: 'Third fixture question',
        choices: ['One', 'Two'],
        answer: 0,
        why: 'Fixture third why.',
      },
    ],
  };

  render(<App lessons={[fixtureLesson, secondLesson]} />);
  goTo('#/lesson/b99');
  await screen.findByText('Good demo count: 0');

  const firstQuestion = screen.getByRole('group', { name: fixtureLesson.review[0].question });
  fireEvent.click(
    within(firstQuestion).getByRole('radio', { name: fixtureLesson.review[0].choices[0] }),
  );
  fireEvent.click(within(firstQuestion).getByRole('button', { name: 'Check' }));
  expect(within(firstQuestion).getByRole('status')).toBeDefined();

  // Same route name, different id: React must not reuse the old page state.
  goTo('#/lesson/b98');

  expect(screen.getByRole('heading', { level: 1, name: 'Second fixture lesson' })).toBeDefined();
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.getByRole('group', { name: 'Third fixture question' })).toBeDefined();
  await waitFor(() => expect(screen.getAllByText('Good demo count: 0')).toHaveLength(1));
});
