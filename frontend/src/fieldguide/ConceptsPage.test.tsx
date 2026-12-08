import { cleanup, render, screen, within } from '@testing-library/react';
import type { ComponentType } from 'react';
import { afterEach, expect, it } from 'vitest';
import { fixtureLesson } from '../lessons/__fixtures__/lessonFixture';
import type { ConceptCard } from './concepts';
import {
  buildConceptRegistry,
  conceptDisplayName,
  conceptRegistryProblems,
  sortConcepts,
  validateConceptCard,
} from './concepts';
import { ConceptLink } from './ConceptLink';
import { ConceptPage, ConceptsListPage } from './ConceptsPage';

const Plain: ComponentType = () => <p>Fixture plain: one owner per value.</p>;
const Technical: ComponentType = () => <p>Fixture technical: state lives in one component.</p>;
const Visual: ComponentType = () => <div className="concept-visual">Fixture visual: one box owns the count.</div>;

const fixtureCard: ConceptCard = {
  id: 'ownership',
  title: 'Ownership fixture',
  Plain,
  Technical,
  Visual,
  lessons: ['b99'],
};

const snapshotCard: ConceptCard = { ...fixtureCard, id: 'snapshot', title: 'Snapshot fixture' };

afterEach(cleanup);

it('lists concept cards with a link to each card page', () => {
  render(<ConceptsListPage cards={[fixtureCard]} />);

  expect(screen.getByRole('heading', { level: 1, name: 'Concepts' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Ownership fixture' }).getAttribute('href')).toBe(
    '#/concepts/ownership',
  );
});

it('shows Plain, Technical, Visual and lesson links on a card page', () => {
  render(<ConceptPage id="ownership" cards={[fixtureCard]} lessons={[fixtureLesson]} />);

  expect(screen.getByRole('heading', { level: 1, name: 'Ownership fixture' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(screen.getByText('Fixture plain: one owner per value.')).toBeDefined();
  expect(screen.getByText('Fixture technical: state lives in one component.')).toBeDefined();
  expect(screen.getByText('Fixture visual: one box owns the count.')).toBeDefined();
  expect(screen.getByRole('link', { name: 'b99: Fixture lesson' }).getAttribute('href')).toBe(
    '#/lesson/b99',
  );
});

it('links a card in CONCEPT_CYCLE to its steps under the title', () => {
  render(<ConceptPage id="snapshot" cards={[snapshotCard]} lessons={[fixtureLesson]} />);

  const title = screen.getByRole('heading', { level: 1, name: 'Snapshot fixture' });
  const line = screen.getByText(/In the React update cycle:/);
  expect(title.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );

  const links = within(line.closest('.concept-cycle') as HTMLElement).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual(['Trigger', 'Render']);
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '#/react-cycle?step=trigger',
    '#/react-cycle?step=render',
  ]);
});

it('shows no cycle line for a card outside CONCEPT_CYCLE', () => {
  render(<ConceptPage id="ownership" cards={[fixtureCard]} lessons={[fixtureLesson]} />);

  expect(screen.queryByText(/In the React update cycle:/)).toBeNull();
  expect(document.querySelector('.concept-cycle')).toBeNull();
});

it('shows Concept not found for an id without a card', () => {
  render(<ConceptPage id="snapshot" cards={[fixtureCard]} />);

  expect(screen.getByRole('heading', { level: 1, name: 'Concept not found' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'All concepts' }).getAttribute('href')).toBe('#/concepts');
});

it('links to a card that exists', () => {
  render(<ConceptLink id="ownership" cards={[fixtureCard]} />);

  expect(screen.getByRole('link', { name: 'Ownership fixture' }).getAttribute('href')).toBe(
    '#/concepts/ownership',
  );
});

it('shows the concept name as plain text for a card that does not exist yet', () => {
  render(<ConceptLink id="snapshot" cards={[fixtureCard]} />);

  expect(screen.getByText('Snapshot')).toBeDefined();
  expect(screen.queryByRole('link', { name: 'Snapshot' })).toBeNull();
});

it('has no registry problems while the card folder is empty', () => {
  expect(conceptRegistryProblems).toEqual([]);
});

it('reports a module without a default export as a registry problem', () => {
  const { cards, problems } = buildConceptRegistry({
    './concepts/ownership.tsx': { default: fixtureCard },
    './concepts/nothing.tsx': {},
  });

  expect(cards).toEqual([fixtureCard]);
  expect(problems).toEqual(['./concepts/nothing.tsx: must default-export a ConceptCard']);
});

it('orders cards with the shared sortConcepts helper', () => {
  expect(sortConcepts([snapshotCard, fixtureCard]).map((card) => card.id)).toEqual([
    'ownership',
    'snapshot',
  ]);

  render(<ConceptsListPage cards={[snapshotCard, fixtureCard]} />);
  const names = screen.getAllByRole('link').map((link) => link.textContent);
  expect(names).toEqual(['Ownership fixture', 'Snapshot fixture']);
});

it('rejects a card id outside the eight allowed ids', () => {
  const problems = validateConceptCard('./concepts/ownership.tsx', {
    ...fixtureCard,
    id: 'not-allowed',
  });

  expect(problems.join('\n')).toContain('not-allowed');
  expect(problems.join('\n')).toContain('lesson-spec section 10');
});

it('rejects a card whose id does not match the file name', () => {
  const problems = validateConceptCard('./concepts/snapshot.tsx', fixtureCard);

  expect(problems.join('\n')).toContain('must equal the file name "snapshot"');
});

it('names known and unknown concept ids for plain-text links', () => {
  expect(conceptDisplayName('semantic-dom')).toBe('Semantic DOM');
  expect(conceptDisplayName('not-a-concept')).toBe('Not a concept');
});
