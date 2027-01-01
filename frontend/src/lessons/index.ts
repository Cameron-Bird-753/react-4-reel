import type { Lesson } from '../engine/types';
import { b01Lesson } from './beginner/b01-reading-code';
import { b02Lesson } from './beginner/b02-values-references';
import { b03Lesson } from './beginner/b03-everyday-js';
import { b04Lesson } from './beginner/b04-async-order';
import { b05Lesson } from './beginner/b05-dom';
import { b06Lesson } from './beginner/b06-debug-kit-1';
import { b07Lesson } from './beginner/b07-jsx-to-dom';
import { b08Lesson } from './beginner/b08-props-and-types';
import { b09Lesson } from './beginner/b09-ownership';
import { b10Lesson } from './beginner/b10-render-commit';
import { b11Lesson } from './beginner/b11-touching-the-dom';
import { b12Lesson } from './beginner/b12-usestate';
import { b13Lesson } from './beginner/b13-events-forms';
import { b14Lesson } from './beginner/b14-semantic-html';
import { b15Lesson } from './beginner/b15-lists-keys';
import { b16Lesson } from './beginner/b16-show-hide-reset';
import { b17Lesson } from './beginner/b17-effect-deps';
import { b18Lesson } from './beginner/b18-effect-cleanup';
import { b19Lesson } from './beginner/b19-async-effects';
import { b20Lesson } from './beginner/b20-debug-kit-2';
import { r01Lesson } from './reading/r01-unfamiliar-project';
import { r02Lesson } from './reading/r02-component-top-down';
import { r03Lesson } from './reading/r03-typescript-reading';
import { r04Lesson } from './reading/r04-security-basics';
import { r05Lesson } from './reading/r05-review-generated-code';
import { r06Lesson } from './reading/r06-asking-questions';
import { r07Lesson } from './reading/r07-reading-tests';
import { r08Lesson } from './reading/r08-reading-diffs';
import { r09Lesson } from './reading/r09-reading-errors';
import { r10Lesson } from './reading/r10-ecosystem-map';
import { r11Lesson } from './reading/r11-performance-reading';
import { r12Lesson } from './reading/r12-review-capstone';
import { i01Lesson } from './intermediate/i01-lifting-state';
import { i02Lesson } from './intermediate/i02-derived-state';
import { i03Lesson } from './intermediate/i03-fetching-patterns';
import { i04Lesson } from './intermediate/i04-use-ref';
import { i05Lesson } from './intermediate/i05-use-reducer';
import { i06Lesson } from './intermediate/i06-context-basics';
import { i07Lesson } from './intermediate/i07-context-rerender';
import { i08Lesson } from './intermediate/i08-custom-hooks';
import { i09Lesson } from './intermediate/i09-subscriptions';
import { i10Lesson } from './intermediate/i10-error-boundaries';
import { i11Lesson } from './intermediate/i11-layout-effect';
import { i12Lesson } from './intermediate/i12-debug-kit-3';
import { a01Lesson } from './advanced/a01-reconciliation';
import { a02Lesson } from './advanced/a02-memoisation';
import { a03Lesson } from './advanced/a03-react-compiler';
import { a04Lesson } from './advanced/a04-batching';
import { a05Lesson } from './advanced/a05-transitions';
import { a06Lesson } from './advanced/a06-suspense-use';
import { a07Lesson } from './advanced/a07-actions';
import { a08Lesson } from './advanced/a08-external-stores';
import { a09Lesson } from './advanced/a09-portals';
import { a10Lesson } from './advanced/a10-ids-and-refs';
import { a11Lesson } from './advanced/a11-strictmode-migration';
import { a12Lesson } from './advanced/a12-dashboard-capstone';
import { o01Lesson } from './optimisation/o01-measure-first';
import { o02Lesson } from './optimisation/o02-callback-nothing';
import { o03Lesson } from './optimisation/o03-callback-old-value';
import { o04Lesson } from './optimisation/o04-memo-misses';
import { o05Lesson } from './optimisation/o05-state-placement';
import { o06Lesson } from './optimisation/o06-long-lists';

// The lesson registry, in curriculum order. Add a lesson by importing its
// `index.tsx` below and appending it to `lessons`; each lesson folder lives at
// `src/lessons/<track>/<id>-<short>/` (lesson-spec section 2). A test runs
// validateLesson over every entry and checks that ids are unique.
export const lessons: Lesson[] = [
  b01Lesson,
  b02Lesson,
  b03Lesson,
  b04Lesson,
  b05Lesson,
  b06Lesson,
  b07Lesson,
  b08Lesson,
  b09Lesson,
  b10Lesson,
  b11Lesson,
  b12Lesson,
  b13Lesson,
  b14Lesson,
  b15Lesson,
  b16Lesson,
  b17Lesson,
  b18Lesson,
  b19Lesson,
  b20Lesson,
  r01Lesson,
  r02Lesson,
  r03Lesson,
  r04Lesson,
  r05Lesson,
  r06Lesson,
  r07Lesson,
  r08Lesson,
  r09Lesson,
  r10Lesson,
  r11Lesson,
  r12Lesson,
  i01Lesson,
  i02Lesson,
  i03Lesson,
  i04Lesson,
  i05Lesson,
  i06Lesson,
  i07Lesson,
  i08Lesson,
  i09Lesson,
  i10Lesson,
  i11Lesson,
  i12Lesson,
  a01Lesson,
  a02Lesson,
  a03Lesson,
  a04Lesson,
  a05Lesson,
  a06Lesson,
  a07Lesson,
  a08Lesson,
  a09Lesson,
  a10Lesson,
  a11Lesson,
  a12Lesson,
  o01Lesson,
  o02Lesson,
  o03Lesson,
  o04Lesson,
  o05Lesson,
  o06Lesson,
];

export function findLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}
