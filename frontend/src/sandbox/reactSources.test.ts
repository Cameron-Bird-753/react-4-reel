import { version as appReactVersion } from 'react';
import { describe, expect, it } from 'vitest';
import { loadReactSources } from './reactSources';

describe('loadReactSources', () => {
  it('has the same version as the app React', async () => {
    const { version } = await loadReactSources();
    expect(version).toBe(appReactVersion);
  });

  it('has six non-empty sources', async () => {
    const { sources } = await loadReactSources();
    const ids = Object.keys(sources).sort();
    expect(ids).toEqual(
      ['react', 'react-dom', 'react-dom/client', 'react/jsx-dev-runtime', 'react/jsx-runtime', 'scheduler'].sort(),
    );
    for (const id of ids) {
      expect(sources[id as keyof typeof sources].length).toBeGreaterThan(100);
    }
  });

  it('the react source carries its version', async () => {
    const { sources, version } = await loadReactSources();
    expect(sources.react).toContain(`exports.version = "${version}"`);
  });

  it('keeps the first load', async () => {
    expect(loadReactSources()).toBe(loadReactSources());
  });
});
