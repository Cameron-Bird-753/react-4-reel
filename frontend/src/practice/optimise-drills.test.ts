// The drills and review questions of the Optimisation track: two drills per
// Field Guide entry, and right answers that are not always in the same place.
import { expect, it } from 'vitest';
import { lessons } from '../lessons';
import optimiseDrills from './drills/performance-optimise';
import { allDrills } from './drills';

function answerCounts(items: readonly { answer: number }[]): number[] {
  return [0, 1, 2].map((place) => items.filter((item) => item.answer === place).length);
}

it('has two drills for each entry of the Optimisation track', () => {
  for (const entryId of [
    'usecallback-no-effect',
    'callback-old-value',
    'usememo-recalculates',
    'slow-although-memoised',
    'typing-renders-page',
    'huge-list-slow',
  ]) {
    expect(optimiseDrills.filter((drill) => drill.entryId === entryId), entryId).toHaveLength(2);
  }
  expect(allDrills).toEqual(expect.arrayContaining(optimiseDrills));
});

it('spreads the right answers over the three places', () => {
  const reviews = lessons
    .filter((lesson) => lesson.track === 'optimisation')
    .flatMap((lesson) => lesson.review);
  expect(answerCounts(optimiseDrills)).toEqual([4, 4, 4]);
  expect(answerCounts(reviews)).toEqual([4, 4, 4]);
});
