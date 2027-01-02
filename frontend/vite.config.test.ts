// @vitest-environment node
// The demo files must get one single copy of the trace runtime. Vite's own ids
// have `/`; a `\` path from Windows would make a second copy in the build.
import type { Plugin } from 'vite';
import { expect, it } from 'vitest';
import config from './vite.config';

it('resolves the trace runtime with forward slashes on every system', () => {
  const plugin = (config.plugins as Plugin[]).find((each) => each.name === 'react-4-reel:lab-jsx-runtime');
  const resolveId = plugin?.resolveId as unknown as (source: string, importer: string) => string | null;
  const id = resolveId('react/jsx-runtime', '/app/src/lessons/x/clock.good.tsx');
  expect(id).toMatch(/\/src\/lab\/jsx-runtime\.ts$/);
  expect(id).not.toContain('\\');
});
