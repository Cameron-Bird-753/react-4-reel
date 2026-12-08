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
  ['#/field-guide', { name: 'field-guide' }],
  ['#/field-guide/slow-network', { name: 'field-guide-entry', id: 'slow-network' }],
  ['#/concepts', { name: 'concepts' }],
  ['#/concepts/pure-render', { name: 'concept', id: 'pure-render' }],
  ['#/glossary', { name: 'glossary' }],
  ['#/drills', { name: 'drills' }],
  ['#/react-cycle', { name: 'react-cycle' }],
  ['#/react-cycle?step=commit', { name: 'react-cycle', step: 'commit' }],
  ['#/react-cycle?step=effects', { name: 'react-cycle', step: 'effects' }],
  // An unknown or empty step is left out, so the page falls back to Trigger.
  ['#/react-cycle?step=start', { name: 'react-cycle' }],
  ['#/react-cycle?step=', { name: 'react-cycle' }],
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
