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
