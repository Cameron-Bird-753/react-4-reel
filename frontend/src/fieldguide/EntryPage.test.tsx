import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { EntryPage } from './EntryPage';
import {
  blankPageEntry,
  clockEntry,
  fixtureEntries,
  fixtureLessons,
} from './__fixtures__/fieldGuideFixtures';

// Captured before any demo session patches the globals.
const originalSetTimeout = globalThis.setTimeout;

afterEach(async () => {
  cleanup();
  // The demo teardown is a microtask; wait until the patched globals are back.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
});

it('shows the causes, how-to-confirm steps and the fix', () => {
  render(<EntryPage id={clockEntry.id} entries={fixtureEntries} lessons={fixtureLessons} />);

  expect(
    screen.getByRole('heading', { level: 1, name: clockEntry.symptom }),
  ).toBeDefined();
  expect(screen.getByText(clockEntry.plainSymptom)).toBeDefined();
  expect(screen.getByRole('heading', { level: 3, name: 'The interval is never cleared' })).toBeDefined();
  expect(screen.getByRole('heading', { level: 4, name: 'How to confirm' })).toBeDefined();
  const confirm = document.querySelector('.entry-confirm') as HTMLElement;
  expect(within(confirm).getByText('Timeline')).toBeDefined();
  expect(within(confirm).getByText('Reopen it once')).toBeDefined();
  expect(screen.getByText(/Return a cleanup that clears the interval/)).toBeDefined();
});

it('links to the lessons and concepts of the entry', () => {
  render(<EntryPage id={clockEntry.id} entries={fixtureEntries} lessons={fixtureLessons} />);

  expect(
    screen.getByRole('link', { name: 'b18: Fixture effect cleanup' }).getAttribute('href'),
  ).toBe('#/lesson/b18');
  // The effects-sync card now exists in the real registry, so the concept is a link.
  expect(screen.getByRole('link', { name: 'Effects synchronise' }).getAttribute('href')).toBe(
    '#/concepts/effects-sync',
  );
});

it('shows the VariantView when the entry has a demo', async () => {
  render(<EntryPage id={clockEntry.id} entries={fixtureEntries} lessons={fixtureLessons} />);

  expect(screen.getByRole('group', { name: 'Variant' })).toBeDefined();
  expect(await screen.findByText('Good fixture demo.')).toBeDefined();

  fireEvent.click(screen.getByRole('radio', { name: 'Bad: no cleanup' }));
  expect(await screen.findByText('Bad fixture demo.')).toBeDefined();
});

it('gives the entry demo a Mount/Unmount control, which how-to-confirm steps use', async () => {
  render(<EntryPage id={clockEntry.id} entries={fixtureEntries} lessons={fixtureLessons} />);

  expect(await screen.findByText('Good fixture demo.')).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(screen.queryByText('Good fixture demo.')).toBeNull());
  expect(screen.getByRole('button', { name: 'Mount' })).toBeDefined();
});

it('shows no demo for an entry without one', () => {
  render(<EntryPage id={blankPageEntry.id} entries={fixtureEntries} lessons={fixtureLessons} />);

  expect(screen.queryByRole('heading', { name: 'Demo' })).toBeNull();
  expect(screen.queryByRole('group', { name: 'Variant' })).toBeNull();
});

it('shows Entry not found for an unknown id', () => {
  render(<EntryPage id="nope" entries={fixtureEntries} lessons={fixtureLessons} />);

  expect(screen.getByRole('heading', { level: 1, name: 'Entry not found' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Back to the Field Guide' }).getAttribute('href')).toBe(
    '#/field-guide',
  );
});
