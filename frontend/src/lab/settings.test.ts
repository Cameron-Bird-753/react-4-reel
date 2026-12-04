import { beforeEach, expect, it, vi } from 'vitest';
import { labSettings } from './settings';

beforeEach(() => {
  labSettings.set({ networkDelayMs: 600 });
});

it('defaults to 600 ms', async () => {
  vi.resetModules();
  const fresh = await import('./settings');

  expect(fresh.labSettings.get()).toEqual({ networkDelayMs: 600 });
});

it('sets the delay and notifies once per microtask batch', async () => {
  const seen: number[] = [];
  const unsubscribe = labSettings.subscribe(() => seen.push(labSettings.get().networkDelayMs));

  labSettings.set({ networkDelayMs: 250 });
  labSettings.set({ networkDelayMs: 750 });

  expect(seen).toEqual([]);
  expect(labSettings.get().networkDelayMs).toBe(750);
  await Promise.resolve();
  expect(seen).toEqual([750]);

  unsubscribe();
  labSettings.set({ networkDelayMs: 900 });
  await Promise.resolve();
  expect(seen).toEqual([750]);
});

it('keeps the settings object stable until something changes', () => {
  const before = labSettings.get();

  expect(labSettings.get()).toBe(before);

  labSettings.set({ networkDelayMs: 900 });
  expect(labSettings.get()).not.toBe(before);
  expect(labSettings.get()).toEqual({ networkDelayMs: 900 });
});
