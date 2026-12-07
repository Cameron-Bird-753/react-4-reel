// Concept card coverage: docs/architecture/lesson-spec.md section 10 and
// docs/architecture/practice-spec.md section 1. All eight ids of the core
// mental models (curriculum.md) must have a card, in curriculum order, with
// Plain, Technical and Visual and lessons that exist on main. The expected ids
// are CONCEPT_IDS itself, so a deleted, renamed or mis-filed card fails this
// test instead of quietly leaving the list short.
import { expect, it } from 'vitest';
import { lessons } from '../lessons';
import { CONCEPT_IDS, conceptCards, conceptRegistryProblems } from './concepts';

const lessonIds = new Set(lessons.map((lesson) => lesson.id));

it('has a card for each of the eight concept ids, in curriculum order', () => {
  expect(conceptRegistryProblems).toEqual([]);
  expect(conceptCards.map((card) => card.id)).toEqual([...CONCEPT_IDS]);
});

it('gives every concept card Plain, Technical, Visual and lessons on main', () => {
  for (const card of conceptCards) {
    expect(card.title.trim(), `${card.id}: title`).not.toBe('');
    expect(typeof card.Plain, `${card.id}: Plain`).toBe('function');
    expect(typeof card.Technical, `${card.id}: Technical`).toBe('function');
    expect(typeof card.Visual, `${card.id}: Visual`).toBe('function');
    expect(card.lessons.length, `${card.id}: lessons`).toBeGreaterThan(0);
    for (const lessonId of card.lessons) {
      expect(lessonIds.has(lessonId), `${card.id} links missing lesson ${lessonId}`).toBe(true);
    }
  }
});
