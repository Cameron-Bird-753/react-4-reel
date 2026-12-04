import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { FieldGuidePage } from './FieldGuidePage';
import { fixtureEntries, fixtureLessons } from './__fixtures__/fieldGuideFixtures';

afterEach(cleanup);

function renderPage() {
  render(<FieldGuidePage entries={fixtureEntries} lessons={fixtureLessons} />);
}

function linkNames(): (string | null)[] {
  return screen.getAllByRole('link').map((link) => link.textContent);
}

it('lists entries by plain symptom with a link to each entry page', () => {
  renderPage();

  expect(screen.getByRole('heading', { level: 1, name: 'Field Guide' })).toBeDefined();
  expect(screen.getByRole('heading', { level: 2, name: 'Start from what you see' })).toBeDefined();
  expect(linkNames()).toEqual([
    'Clock runs faster each time',
    'Typed text jumps to another row',
    'Whole page goes blank',
  ]);
  expect(
    screen.getByRole('link', { name: 'Clock runs faster each time' }).getAttribute('href'),
  ).toBe('#/field-guide/clock-runs-faster');
});

it('searches symptom, plain symptom and cause text case-insensitively', () => {
  renderPage();
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: 'CLOCK RUNS FASTER' } });
  expect(linkNames()).toEqual(['Clock runs faster each time']);

  fireEvent.change(search, { target: { value: 'index keys' } });
  expect(linkNames()).toEqual(['Typed text jumps to another row']);

  fireEvent.change(search, { target: { value: 'zzz' } });
  expect(screen.getByText('No entries match.')).toBeDefined();
});

it('filters by category', () => {
  renderPage();

  fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), {
    target: { value: 'errors' },
  });

  expect(linkNames()).toEqual(['Whole page goes blank']);
});

it('filters by the track of the linked lessons', () => {
  renderPage();

  fireEvent.change(screen.getByRole('combobox', { name: 'Track' }), {
    target: { value: 'advanced' },
  });
  expect(linkNames()).toEqual(['Whole page goes blank']);

  fireEvent.change(screen.getByRole('combobox', { name: 'Track' }), {
    target: { value: 'beginner' },
  });
  expect(linkNames()).toEqual(['Clock runs faster each time', 'Typed text jumps to another row']);
});
