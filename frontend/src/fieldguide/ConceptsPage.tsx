// Concept pages: docs/architecture/engine-spec.md section 11. The list is in
// curriculum order (the eight mental models); a card page shows Plain,
// Technical, Visual and links to the lessons that teach the concept.

import type { Lesson } from '../engine/types';
import { lessons as registryLessons } from '../lessons';
import type { ConceptCard } from './concepts';
import { conceptCards, CONCEPT_IDS, isConceptId } from './concepts';
import './fieldguide.css';

function inConceptOrder(cards: ConceptCard[]): ConceptCard[] {
  return [...cards].sort((a, b) => {
    const aIndex = isConceptId(a.id) ? CONCEPT_IDS.indexOf(a.id) : CONCEPT_IDS.length;
    const bIndex = isConceptId(b.id) ? CONCEPT_IDS.indexOf(b.id) : CONCEPT_IDS.length;
    return aIndex - bIndex || a.title.localeCompare(b.title);
  });
}

export type ConceptsListPageProps = {
  cards?: ConceptCard[];
};

export function ConceptsListPage({ cards = conceptCards }: ConceptsListPageProps) {
  const sorted = inConceptOrder(cards);

  return (
    <section>
      <h1>Concepts</h1>
      <p>The mental models behind every lesson.</p>
      {sorted.length === 0 ? (
        <p>No concept cards yet.</p>
      ) : (
        <ul className="concept-list">
          {sorted.map((card) => (
            <li key={card.id}>
              <a href={`#/concepts/${card.id}`}>{card.title}</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export type ConceptPageProps = {
  id: string;
  cards?: ConceptCard[];
  lessons?: Lesson[];
};

export function ConceptPage({ id, cards = conceptCards, lessons = registryLessons }: ConceptPageProps) {
  const card = cards.find((candidate) => candidate.id === id);

  if (!card) {
    return (
      <section>
        <h1>Concept not found</h1>
        <p>
          <a href="#/concepts">All concepts</a>
        </p>
      </section>
    );
  }

  const CardPlain = card.Plain;
  const CardTechnical = card.Technical;
  const CardVisual = card.Visual;

  return (
    <section className="concept-page">
      <p className="concept-back">
        <a href="#/concepts">All concepts</a>
      </p>
      <h1>{card.title}</h1>

      <section aria-labelledby="concept-plain">
        <h2 id="concept-plain">Plain</h2>
        <CardPlain />
      </section>
      <section aria-labelledby="concept-technical">
        <h2 id="concept-technical">Technical</h2>
        <CardTechnical />
      </section>
      <section aria-labelledby="concept-visual">
        <h2 id="concept-visual">Visual</h2>
        <CardVisual />
      </section>
      <section aria-labelledby="concept-lessons">
        <h2 id="concept-lessons">Lessons</h2>
        {card.lessons.length === 0 ? (
          <p>No lesson uses this concept yet.</p>
        ) : (
          <ul>
            {card.lessons.map((lessonId) => {
              const lesson = lessons.find((candidate) => candidate.id === lessonId);
              return (
                <li key={lessonId}>
                  {lesson ? (
                    <a href={`#/lesson/${lesson.id}`}>
                      {lesson.id}: {lesson.title}
                    </a>
                  ) : (
                    <span>{lessonId}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
