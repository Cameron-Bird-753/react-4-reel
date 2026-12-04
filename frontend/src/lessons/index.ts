import type { Lesson } from '../engine/types';

// The lesson registry, in curriculum order. Add a lesson by importing its
// `index.tsx` below and appending it to `lessons`; each lesson folder lives at
// `src/lessons/<track>/<id>-<short>/` (lesson-spec section 2). A test runs
// validateLesson over every entry and checks that ids are unique.
export const lessons: Lesson[] = [];

export function findLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}
