import { beforeEach, expect, it, vi } from 'vitest';
import {
  PROGRESS_KEY,
  getProgress,
  markVisited,
  recordReview,
  subscribeProgress,
} from './progress';

beforeEach(() => {
  window.localStorage.clear();
});

it('round-trips visited state and review count through localStorage', () => {
  markVisited('b14');
  recordReview('b14', 2);

  expect(getProgress()).toEqual({ b14: { visited: true, reviewCorrect: 2 } });
  expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? 'null')).toEqual({
    b14: { visited: true, reviewCorrect: 2 },
  });
  expect(window.localStorage.length).toBe(1);
});

it('recordReview keeps the visited flag', () => {
  markVisited('b14');

  recordReview('b14', 3);

  expect(getProgress().b14).toEqual({ visited: true, reviewCorrect: 3 });
});

it('reads missing data as an empty progress object', () => {
  expect(getProgress()).toEqual({});
});

it.each([
  ['unparsable JSON', 'not json'],
  ['null', 'null'],
  ['a number', '42'],
  ['an array', '[]'],
  ['a string entry', '{"b14":"done"}'],
  ['a wrong-shaped entry', '{"b14":{"visited":"yes","reviewCorrect":0}}'],
  ['an unknown extra field only', '{"b14":{"reviewCorrect":1}}'],
])('reads %s as an empty progress object without throwing', (_label, raw) => {
  window.localStorage.setItem(PROGRESS_KEY, raw);

  expect(() => getProgress()).not.toThrow();
  expect(getProgress()).toEqual({});
});

it('tells subscribers about changes until they unsubscribe', () => {
  const subscriber = vi.fn();
  const unsubscribe = subscribeProgress(subscriber);

  markVisited('b01');
  expect(subscriber).toHaveBeenCalledTimes(1);

  recordReview('b01', 1);
  expect(subscriber).toHaveBeenCalledTimes(2);

  unsubscribe();
  markVisited('b02');
  expect(subscriber).toHaveBeenCalledTimes(2);
});
