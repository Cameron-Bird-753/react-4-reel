import { expect, it } from 'vitest';
import type { Route } from './router';
import { parseRoute } from './router';

it.each<[string, Route]>([
  ['', { name: 'home' }],
  ['#/', { name: 'home' }],
  ['/', { name: 'home' }],
  ['#/track/beginner', { name: 'track', track: 'beginner' }],
  ['#/track/reading', { name: 'track', track: 'reading' }],
  ['#/lesson/b14', { name: 'lesson', id: 'b14' }],
  ['#/lesson/b14?v=bad-no-cleanup', { name: 'lesson', id: 'b14', variant: 'bad-no-cleanup' }],
  ['#/lesson/b14?v=', { name: 'lesson', id: 'b14' }],
  ['#/field-guide', { name: 'coming-soon', page: 'Field Guide' }],
  ['#/field-guide/slow-network', { name: 'coming-soon', page: 'Field Guide' }],
  ['#/concepts', { name: 'coming-soon', page: 'Concepts' }],
  ['#/concepts/pure-render', { name: 'coming-soon', page: 'Concepts' }],
  ['#/glossary', { name: 'coming-soon', page: 'Glossary' }],
])('parses %s', (hash, expected) => {
  expect(parseRoute(hash)).toEqual(expected);
});

it.each([
  '#/track/unknown',
  '#/track/beginner/extra',
  '#/lesson/',
  '#/glossary/extra',
  '#/unknown',
])('treats %s as not found', (hash) => {
  expect(parseRoute(hash)).toEqual({ name: 'not-found' });
});
