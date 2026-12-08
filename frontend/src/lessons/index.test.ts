import { expect, it } from 'vitest';
import { validateLesson } from '../engine/validateLesson';
import { findLesson, lessons } from './index';

it('every registered lesson passes validateLesson', () => {
  const problems = lessons.flatMap((lesson) => validateLesson(lesson));

  expect(problems).toEqual([]);
});

it('lesson ids are unique', () => {
  const ids = lessons.map((lesson) => lesson.id);

  expect(new Set(ids).size).toBe(ids.length);
});

it('findLesson returns a registered lesson and undefined otherwise', () => {
  expect(findLesson('not-registered')).toBeUndefined();
  for (const lesson of lessons) {
    expect(findLesson(lesson.id)).toBe(lesson);
  }
});

// Usability-spec section 3: only these variants' point (a double render, a
// double effect run, a double send) needs StrictMode on. Ids repeat across
// lessons, so the comparison uses `<lessonId>:<variantId>` pairs.
it('flags exactly the variants that need StrictMode', () => {
  const flagged = lessons
    .flatMap((lesson) =>
      lesson.variants
        .filter((variant) => variant.needsStrictMode)
        .map((variant) => `${lesson.id}:${variant.id}`),
    )
    .sort();

  expect(flagged).toEqual(
    [
      'a11:effect-not-idempotent',
      'a11:good',
      'a12:seeded-dashboard-bugs',
      'b10:bad-side-effect-in-render',
      'b18:good',
    ].sort(),
  );
});
