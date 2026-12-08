import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
// @ts-expect-error -- @types/node is not a frontend dependency; only readFileSync
// is used, as a fallback when Vitest stubs the CSS import below.
import { readFileSync } from 'node:fs';
import { fixtureLesson } from '../lessons/__fixtures__/lessonFixture';
import engineCssRaw from './engine.css?raw';
import { LESSON_SECTIONS, LessonJumpList, LessonSections } from './LessonSections';

afterEach(cleanup);

// Vitest stubs CSS imports, so the `?raw` import may come back empty; read the
// same file from disk then, exactly like src/theme.test.ts.
function cssText(raw: string, fileUrl: string): string {
  return raw || readFileSync(new URL(fileUrl, import.meta.url), 'utf8');
}

const SECTION_TITLES = [
  'Plain',
  'Technical',
  'What breaks & why',
  'How to spot it',
  'React 18 vs 19',
  'Code review',
  'Want to know more?',
];

it('renders the seven sections as h2 headings in engine-spec order', () => {
  render(<LessonSections lesson={fixtureLesson} />);

  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(
    SECTION_TITLES,
  );
  expect(LESSON_SECTIONS.map((section) => section.title)).toEqual(SECTION_TITLES);
});

it('renders a jump list in the same order, each link pointing at its section', () => {
  // The lesson page renders the jump list above the variant view, separately
  // from the sections, so the test puts the two pieces on one page.
  render(
    <>
      <LessonJumpList />
      <LessonSections lesson={fixtureLesson} />
    </>,
  );

  const jump = screen.getByRole('navigation', { name: 'Lesson sections' });
  const links = within(jump).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual(SECTION_TITLES);
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '#section-plain',
    '#section-technical',
    '#section-what-breaks',
    '#section-spot-it',
    '#section-versions',
    '#section-review',
    '#section-learn-more',
  ]);
  for (const link of links) {
    const id = link.getAttribute('href')?.slice(1) ?? '';
    expect(document.getElementById(id)).not.toBeNull();
  }
});

it('renders Plain, Technical and What breaks & why from the lesson', () => {
  render(<LessonSections lesson={fixtureLesson} />);

  expect(screen.getByText(/Fixture plain:/)).toBeDefined();
  expect(screen.getByText(/Fixture technical:/)).toBeDefined();
  expect(screen.getByText(/Fixture breaks:/)).toBeDefined();
});

it('renders each How to spot it tool with numbered steps', () => {
  render(<LessonSections lesson={fixtureLesson} />);

  expect(screen.getByRole('heading', { level: 3, name: 'React DevTools' })).toBeDefined();
  const article = screen.getByRole('article');
  const steps = within(article).getByRole('list');
  expect(within(steps).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'Open Components',
    'Select the demo',
    'Read the hook values',
  ]);
});

it('opens a mapped lesson\'s Technical section with where it fits in the cycle', () => {
  // i11 is in LESSON_CYCLE as Commit, Paint, Effects.
  render(<LessonSections lesson={{ ...fixtureLesson, id: 'i11' }} />);

  const technicalHeading = screen.getByRole('heading', { level: 2, name: 'Technical' });
  const technical = technicalHeading.closest('section') as HTMLElement;
  const fits = screen.getByText(/Where this fits:/);
  expect(fits.textContent).toBe(
    'Where this fits: Commit -> Paint -> Effects. See How React updates for each step.',
  );
  expect(screen.getByRole('link', { name: 'How React updates' }).getAttribute('href')).toBe(
    '#/react-cycle',
  );
  // The paragraph is the first thing after the heading, above the lesson text.
  expect(technical.children[1]).toBe(fits);
});

it('shows no where-this-fits line for a lesson outside the cycle map', () => {
  render(<LessonSections lesson={fixtureLesson} />);

  expect(screen.queryByText(/Where this fits:/)).toBeNull();
});

it('shows same, both sides of changed with their own code viewer, the note, the New in 19 badge and every source (list)', () => {
  render(<LessonSections lesson={fixtureLesson} />);
  const versions = fixtureLesson.versions;

  expect(screen.getByText(versions.same)).toBeDefined();
  const r18Viewer = screen.getByRole('group', { name: 'React 18 code' });
  const r19Viewer = screen.getByRole('group', { name: 'React 19 code' });
  expect(r18Viewer.textContent).toContain(versions.changed?.r18 ?? '');
  expect(r19Viewer.textContent).toContain(versions.changed?.r19 ?? '');
  expect(screen.getByText(versions.changed?.note ?? '')).toBeDefined();
  expect(screen.getByText('New in 19')).toBeDefined();
  expect(r18Viewer).not.toBe(r19Viewer);

  const sources = versions.source as string[];
  for (const source of sources) {
    const link = screen.getByRole('link', { name: source });
    expect(link.getAttribute('href')).toBe(source);
  }
});

it('lays the React 18/19 blocks out in two equal columns, each code viewer scrolling on its own', () => {
  const css = cssText(engineCssRaw, './engine.css');

  // The first `.versions-changed` rule is the base layout. A fixed two-column
  // track is required: `auto-fit` created empty tracks that left each code
  // block a narrow fraction of the row (the owner's wide-screen bug).
  const baseRule = css.match(/\.versions-changed\s*\{[^}]*\}/)?.[0] ?? '';
  expect(baseRule).not.toMatch(/auto-fit/);
  expect(baseRule).toMatch(/repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  expect(css).toMatch(/@media \(max-width: 60rem\)[\s\S]*?\.versions-changed\s*\{[^}]*minmax\(0,\s*1fr\)/);
});

it('shows a single string source as a link and hides the badge when not new in 19', () => {
  const singleSourceLesson = {
    ...fixtureLesson,
    versions: {
      ...fixtureLesson.versions,
      newIn19: false,
      source: 'https://react.dev/reference/react/useEffect',
    },
  };

  render(<LessonSections lesson={singleSourceLesson} />);

  expect(
    screen
      .getByRole('link', { name: 'https://react.dev/reference/react/useEffect' })
      .getAttribute('href'),
  ).toBe('https://react.dev/reference/react/useEffect');
  expect(screen.queryByText('New in 19')).toBeNull();
});

it('links only https sources and marks external links noopener noreferrer', () => {
  const mixedSourceLesson = {
    ...fixtureLesson,
    versions: {
      ...fixtureLesson.versions,
      source: ['javascript:alert(1)', 'http://insecure.example/lesson', 'https://react.dev/learn'],
    },
  };

  render(<LessonSections lesson={mixedSourceLesson} />);

  const httpsLink = screen.getByRole('link', { name: 'https://react.dev/learn' });
  expect(httpsLink.getAttribute('href')).toBe('https://react.dev/learn');
  expect(httpsLink.getAttribute('rel')).toBe('noopener noreferrer');

  // Non-https sources stay visible as text but are not links.
  expect(screen.queryByRole('link', { name: 'javascript:alert(1)' })).toBeNull();
  expect(screen.getByText('javascript:alert(1)')).toBeDefined();
  expect(screen.queryByRole('link', { name: 'http://insecure.example/lesson' })).toBeNull();
  expect(screen.getByText('http://insecure.example/lesson')).toBeDefined();
  const versionsSection = screen
    .getByRole('heading', { level: 2, name: 'React 18 vs 19' })
    .closest('section') as HTMLElement;
  expect(within(versionsSection).getAllByRole('link')).toHaveLength(1);
});
