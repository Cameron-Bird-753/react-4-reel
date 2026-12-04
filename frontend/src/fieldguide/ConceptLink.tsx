// Link to a concept card: docs/architecture/engine-spec.md section 11. A card
// that does not exist yet must not become a dead link, so its concept name is
// shown as plain text instead.

import type { ReactNode } from 'react';
import type { ConceptCard } from './concepts';
import { conceptCards, conceptDisplayName } from './concepts';
import './fieldguide.css';

export type ConceptLinkProps = {
  id: string;
  cards?: ConceptCard[];
  children?: ReactNode;
};

export function ConceptLink({ id, cards = conceptCards, children }: ConceptLinkProps) {
  const card = cards.find((candidate) => candidate.id === id);
  if (!card) {
    return <span className="concept-missing">{children ?? conceptDisplayName(id)}</span>;
  }
  return <a href={`#/concepts/${card.id}`}>{children ?? card.title}</a>;
}
