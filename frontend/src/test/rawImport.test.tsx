import { expect, it } from 'vitest';
import fixtureSource from './fixtures/sampleDemo.txt?raw';

it('imports a fixture with ?raw as its source text', () => {
  expect(typeof fixtureSource).toBe('string');
  expect(fixtureSource).toContain("const greeting = 'hello from a raw fixture';");
});
