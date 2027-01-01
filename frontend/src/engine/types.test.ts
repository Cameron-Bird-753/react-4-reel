import { expect, it } from 'vitest';
import { LABS, TRACKS } from './types';

it('names the five tracks, including Reading & Reviewing', () => {
  expect(TRACKS).toEqual({
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    optimisation: 'Optimisation',
    reading: 'Reading & Reviewing',
  });
});

it('names the four labs plus the no-lab option', () => {
  expect(LABS).toEqual({
    clock: 'Clock & Counter',
    shop: 'Shop',
    chat: 'Team Chat',
    dashboard: 'Ops Dashboard',
    none: 'No lab',
  });
});
