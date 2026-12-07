import { expect, it } from 'vitest';
import { DAILY_COUNT, dailyFive, todayStamp } from './daily';
import { allDrills } from './drills';

it('picks the same five drills for the same date', () => {
  const first = dailyFive(allDrills, '2026-12-07');

  expect(first).toHaveLength(DAILY_COUNT);
  expect(new Set(first.map((drill) => drill.id)).size).toBe(DAILY_COUNT);
  expect(dailyFive(allDrills, '2026-12-07')).toEqual(first);
});

it('draws a different five on the next day', () => {
  const ids = (date: string) => dailyFive(allDrills, date).map((drill) => drill.id);

  expect(ids('2026-12-08')).not.toEqual(ids('2026-12-07'));
});

it('formats the local calendar day with two-digit fields', () => {
  expect(todayStamp(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});
