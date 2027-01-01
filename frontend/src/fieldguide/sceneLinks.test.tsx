// Every animation that a Field Guide entry or a glossary term names exists, and
// the entry page links to it.
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { findScene } from '../visuals/scenes';
import { EntryPage } from './EntryPage';
import { fieldGuideEntries } from './entries';
import { glossaryEntries } from './glossary';

afterEach(cleanup);

it('names only animations that exist', () => {
  const named = [
    ...fieldGuideEntries.map((entry) => ({ from: entry.id, scene: entry.scene })),
    ...glossaryEntries().map(({ id, entry }) => ({ from: id, scene: entry.scene })),
  ].filter((each) => each.scene !== undefined);
  expect(named.length).toBeGreaterThan(0);
  expect(named.filter((each) => !findScene(each.scene ?? ''))).toEqual([]);
});

it('shows the link on the entry page, and none without an animation', () => {
  const view = render(<EntryPage id="stack-trace-reading" />);
  expect(screen.getByRole('link', { name: /^Watch it: / }).getAttribute('href')).toBe('#/visuals/error-stack');
  view.unmount();

  render(<EntryPage id="secret-visible-in-browser" />);
  expect(screen.queryByRole('link', { name: /^Watch it: / })).toBeNull();
});
