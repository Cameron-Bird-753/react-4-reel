import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { GlossaryPage } from './GlossaryPage';

afterEach(cleanup);

it('says so while the glossary has no terms', () => {
  render(<GlossaryPage entries={[]} />);

  expect(screen.getByRole('heading', { level: 1, name: 'Glossary' })).toBeDefined();
  expect(screen.getByText('No terms yet.')).toBeDefined();
});

it('lists terms sorted by their display term, with plain and technical meanings', () => {
  render(
    <GlossaryPage
      entries={[
        { id: 'zeta', entry: { term: 'Zebra', plain: 'Plain zebra.', technical: 'Technical zebra.' } },
        { id: 'alpha', entry: { term: 'Apple', plain: 'Plain apple.', technical: 'Technical apple.' } },
        { id: 'middle', entry: { term: 'Mango', plain: 'Plain mango.', technical: 'Technical mango.' } },
      ]}
    />,
  );

  const terms = Array.from(document.querySelectorAll('.glossary-entry dt')).map(
    (node) => node.textContent,
  );
  expect(terms).toEqual(['Apple', 'Mango', 'Zebra']);
  expect(screen.getByText('Plain zebra.')).toBeDefined();
  expect(screen.getByText('Technical zebra.')).toBeDefined();
});
