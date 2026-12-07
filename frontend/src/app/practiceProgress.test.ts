import { beforeEach, expect, it, vi } from 'vitest';
import {
  PRACTICE_KEY,
  getPracticeProgress,
  recordDrillResult,
  subscribePracticeProgress,
} from './practiceProgress';

beforeEach(() => {
  window.localStorage.clear();
});

it('round-trips a drill result through localStorage', () => {
  recordDrillResult('rendering-random-value', true, '2026-12-07');

  expect(getPracticeProgress()).toEqual({
    'rendering-random-value': { correct: true, date: '2026-12-07' },
  });
  expect(JSON.parse(window.localStorage.getItem(PRACTICE_KEY) ?? 'null')).toEqual({
    'rendering-random-value': { correct: true, date: '2026-12-07' },
  });
  expect(window.localStorage.length).toBe(1);
});

it('keeps the last result and date per drill', () => {
  recordDrillResult('rendering-random-value', false, '2026-12-06');
  recordDrillResult('effects-clock-faster', true, '2026-12-06');

  recordDrillResult('rendering-random-value', true, '2026-12-07');

  expect(getPracticeProgress()).toEqual({
    'rendering-random-value': { correct: true, date: '2026-12-07' },
    'effects-clock-faster': { correct: true, date: '2026-12-06' },
  });
});

it('reads missing data as an empty progress object', () => {
  expect(getPracticeProgress()).toEqual({});
});

it.each([
  ['unparsable JSON', 'not json'],
  ['null', 'null'],
  ['a number', '42'],
  ['an array', '[]'],
  ['a string entry', '{"rendering-random-value":"correct"}'],
  ['a wrong-shaped correct flag', '{"rendering-random-value":{"correct":"yes","date":"2026-12-07"}}'],
  ['a missing date', '{"rendering-random-value":{"correct":true}}'],
  ['an empty date', '{"rendering-random-value":{"correct":true,"date":""}}'],
  ['a non-string date', '{"rendering-random-value":{"correct":true,"date":7}}'],
])('reads %s as an empty progress object without throwing', (_label, raw) => {
  window.localStorage.setItem(PRACTICE_KEY, raw);

  expect(() => getPracticeProgress()).not.toThrow();
  expect(getPracticeProgress()).toEqual({});
});

it('keeps the good entries when only some entries are wrong-shaped', () => {
  window.localStorage.setItem(
    PRACTICE_KEY,
    JSON.stringify({
      'rendering-random-value': { correct: true, date: '2026-12-07' },
      'effects-clock-faster': { correct: 'yes', date: '2026-12-07' },
    }),
  );

  expect(getPracticeProgress()).toEqual({
    'rendering-random-value': { correct: true, date: '2026-12-07' },
  });
});

it('tells subscribers about changes until they unsubscribe', () => {
  const subscriber = vi.fn();
  const unsubscribe = subscribePracticeProgress(subscriber);

  recordDrillResult('rendering-random-value', true, '2026-12-07');
  expect(subscriber).toHaveBeenCalledTimes(1);

  recordDrillResult('effects-clock-faster', false, '2026-12-07');
  expect(subscriber).toHaveBeenCalledTimes(2);

  unsubscribe();
  recordDrillResult('lists-missing-key', true, '2026-12-07');
  expect(subscriber).toHaveBeenCalledTimes(2);
});
