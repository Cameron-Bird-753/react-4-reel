import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import type { GlossaryEntry } from './glossary';
import { Term } from './Term';

const entry: GlossaryEntry = {
  term: 'Stale closure',
  plain: 'A function that still remembers an old value.',
  technical: 'A closure captured in an earlier render, so it reads that render’s snapshot.',
};

afterEach(cleanup);

it('renders the text as a dfn with a link to the glossary page', () => {
  render(
    <p>
      The <Term id="stale-closure" entry={entry}>stale closure</Term> reads an old value.
    </p>,
  );

  const link = screen.getByRole('link', { name: 'stale closure' });
  expect(link.getAttribute('href')).toBe('#/glossary');

  const dfn = link.closest('dfn');
  expect(dfn).not.toBeNull();
  expect(dfn?.getAttribute('data-term')).toBe('stale-closure');
  expect(dfn?.hasAttribute('data-term-missing')).toBe(false);
});

it('shows the plain meaning on keyboard focus and hides it on blur', () => {
  render(<Term id="stale-closure" entry={entry}>stale closure</Term>);
  const link = screen.getByRole('link', { name: 'stale closure' });
  expect(screen.queryByText(entry.plain)).toBeNull();

  fireEvent.focus(link);
  expect(screen.getByText(entry.plain)).toBeDefined();

  fireEvent.blur(link);
  expect(screen.queryByText(entry.plain)).toBeNull();
});

it('shows the plain meaning on hover and hides it when the pointer leaves', () => {
  render(<Term id="stale-closure" entry={entry}>stale closure</Term>);
  const link = screen.getByRole('link', { name: 'stale closure' });

  fireEvent.mouseEnter(link);
  expect(screen.getByText(entry.plain)).toBeDefined();

  fireEvent.mouseLeave(link);
  expect(screen.queryByText(entry.plain)).toBeNull();
});

it('marks a Term whose id has no glossary entry', () => {
  render(<Term id="not-registered">not registered</Term>);

  const dfn = screen.getByText('not registered').closest('dfn');
  expect(dfn?.getAttribute('data-term')).toBe('not-registered');
  expect(dfn?.getAttribute('data-term-missing')).toBe('true');
});
