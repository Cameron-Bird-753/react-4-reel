// Concept cards: docs/architecture/engine-spec.md section 11 and
// docs/architecture/lesson-spec.md section 10. One module per card at
// `fieldguide/concepts/<id>.tsx`, default-exporting a ConceptCard; the eight
// ids are the mental models of docs/architecture/curriculum.md. Content comes
// with the content tasks, so the registry is empty here.

import type { ComponentType } from 'react';

export const CONCEPT_IDS = [
  'ownership',
  'data-flow',
  'pure-render',
  'snapshot',
  'identity',
  'effects-sync',
  'async-order',
  'semantic-dom',
] as const;

export type ConceptId = (typeof CONCEPT_IDS)[number];

// Short display names for links, including a link to a card that does not
// exist yet (it then shows the name as plain text).
const CONCEPT_NAMES: Record<ConceptId, string> = {
  ownership: 'Ownership',
  'data-flow': 'Data flow',
  'pure-render': 'Pure render',
  snapshot: 'Snapshot',
  identity: 'Identity',
  'effects-sync': 'Effects synchronise',
  'async-order': 'Async order',
  'semantic-dom': 'Semantic DOM',
};

export type ConceptCard = {
  id: string;
  title: string;
  Plain: ComponentType;
  Technical: ComponentType;
  Visual: ComponentType;
  // Lesson ids that teach this concept.
  lessons: string[];
};

export function isConceptId(value: string): value is ConceptId {
  return (CONCEPT_IDS as readonly string[]).includes(value);
}

export function conceptDisplayName(id: string): string {
  if (isConceptId(id)) {
    return CONCEPT_NAMES[id];
  }
  // Unknown ids still get a readable name: `some-id` -> `Some id`.
  const spaced = id.replace(/-/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function conceptFileId(file: string): string {
  const name = file.replace(/\\/g, '/').split('/').pop() ?? '';
  return name.replace(/\.tsx$/, '');
}

// The rules of lesson-spec section 10: an allowed id, equal to the file name.
export function validateConceptCard(file: string, card: ConceptCard): string[] {
  const problems: string[] = [];
  const expectedId = conceptFileId(file);
  if (!isConceptId(card.id)) {
    problems.push(
      `${file}: id "${card.id}" is not one of the eight concept ids of lesson-spec section 10`,
    );
  }
  if (card.id !== expectedId) {
    problems.push(`${file}: id "${card.id}" must equal the file name "${expectedId}"`);
  }
  return problems;
}

type ConceptModule = { default?: ConceptCard };

// One order for the registry and the list page: the eight mental models in
// curriculum order, then any unknown id alphabetically by title.
export function sortConcepts(cards: ConceptCard[]): ConceptCard[] {
  return [...cards].sort((a, b) => {
    const aIndex = isConceptId(a.id) ? CONCEPT_IDS.indexOf(a.id) : CONCEPT_IDS.length;
    const bIndex = isConceptId(b.id) ? CONCEPT_IDS.indexOf(b.id) : CONCEPT_IDS.length;
    return aIndex - bIndex || a.title.localeCompare(b.title);
  });
}

// Eager: a card page must not wait for a network chunk.
const modules = import.meta.glob<ConceptModule>('./concepts/*.tsx', { eager: true });

// A module without a default export must be a registry problem, not a crash at
// import time (a broken card file would otherwise take the whole app down).
export function buildConceptRegistry(modules: Record<string, ConceptModule>): {
  cards: ConceptCard[];
  problems: string[];
} {
  const cards: ConceptCard[] = [];
  const problems: string[] = [];
  for (const [file, module] of Object.entries(modules)) {
    if (!module.default) {
      problems.push(`${file}: must default-export a ConceptCard`);
      continue;
    }
    const cardProblems = validateConceptCard(file, module.default);
    if (cardProblems.length > 0) {
      problems.push(...cardProblems);
    } else {
      cards.push(module.default);
    }
  }
  return { cards: sortConcepts(cards), problems };
}

const registry = buildConceptRegistry(modules);

export const conceptCards: ConceptCard[] = registry.cards;
export const conceptRegistryProblems: string[] = registry.problems;

export function findConcept(id: string, cards: ConceptCard[] = conceptCards): ConceptCard | undefined {
  return cards.find((card) => card.id === id);
}
