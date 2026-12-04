import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import configSource from '../../vite.config.ts?raw';
import { Counter } from '../lessons/__fixtures__/counter';
import { getLabJsxCallCount, isDemoFile } from './jsx-runtime';

afterEach(cleanup);

// engine-spec section 1: the named variants under lessons/ and
// fieldguide/entries/, plus every non-test fixture.
it.each([
  '/opt/dev/workspaces/dsh/react-4-reel/frontend/src/lessons/beginner/b18-closure/b18.good.tsx',
  'src/lessons/advanced/a01-effects/a01.bad.tsx',
  'src/lessons/beginner/b03-list/b03.demo.tsx',
  'src/lessons/__fixtures__/counter.tsx',
  'src/lessons/__fixtures__/nested/panel.tsx',
  'src/fieldguide/entries/effects/leak.good.tsx',
  'src/fieldguide/entries/state/stale.bad.tsx',
  'src/lessons/beginner/b18-closure/b18.good.tsx?t=1234',
  '/@fs/opt/dev/frontend/src/lessons/__fixtures__/counter.tsx',
  'src\\lessons\\__fixtures__\\counter.tsx',
  'src\\lessons\\beginner\\b18-closure\\b18.good.tsx',
])('treats %s as a demo file', (id) => {
  expect(isDemoFile(id)).toBe(true);
});

it.each([
  'src/lessons/beginner/b18-closure/index.tsx',
  'src/lessons/beginner/b18-closure/b18.test.tsx',
  'src/lessons/__fixtures__/counter.test.tsx',
  'src/lessons/__fixtures__/counter.ts',
  'src/app/App.tsx',
  'src/engine/types.ts',
  'src/lab/jsx-runtime.ts',
  'src/fieldguide/entries/effects/index.tsx',
  'src/lessons/b18-closure/b18.good.ts',
  'src/lessonsomething/foo.good.tsx',
])('keeps React\'s runtime for %s', (id) => {
  expect(isDemoFile(id)).toBe(false);
});

it('renders a fixture demo through the lab JSX runtime', () => {
  const callsBefore = getLabJsxCallCount();

  render(<Counter />);

  expect(screen.getByText('Count: 0')).toBeTruthy();
  expect(getLabJsxCallCount()).toBeGreaterThan(callsBefore);
});

it('configures the inline runtime plugin and keeps names in a build', () => {
  expect(configSource).toContain('resolveId');
  expect(configSource).toContain('react/jsx-runtime');
  expect(configSource).toContain('isDemoFile');
  expect(configSource).toMatch(/minify:\s*false/);
});
