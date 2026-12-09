import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  DEFAULT_UI_PREFS,
  UI_PREFS_KEY,
  getUiPrefs,
  resetUiPrefs,
  setUiPrefs,
  subscribeUiPrefs,
} from './uiPrefs';

beforeEach(() => {
  resetUiPrefs();
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it('defaults StrictMode off and the demo tour not dismissed when nothing is stored', () => {
  expect(getUiPrefs()).toEqual(DEFAULT_UI_PREFS);
  expect(getUiPrefs().strictMode).toBe(false);
  expect(getUiPrefs().demoTourDismissed).toBe(false);
});

it.each([
  ['unparsable JSON', 'not json'],
  ['null', 'null'],
  ['a number', '42'],
  ['an array', '[]'],
  ['a string value', '"on"'],
  ['a wrong-shaped strictMode', '{"strictMode":"yes"}'],
  ['a wrong-shaped demoTourDismissed', '{"demoTourDismissed":"yes"}'],
])('reads %s as the default without throwing', (_label, raw) => {
  window.localStorage.setItem(UI_PREFS_KEY, raw);

  expect(() => getUiPrefs()).not.toThrow();
  expect(getUiPrefs()).toEqual(DEFAULT_UI_PREFS);
});

it('reads a stored value back and remembers it under one key', () => {
  window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify({ strictMode: true }));

  expect(getUiPrefs().strictMode).toBe(true);

  setUiPrefs({ strictMode: false });
  expect(getUiPrefs().strictMode).toBe(false);
  expect(JSON.parse(window.localStorage.getItem(UI_PREFS_KEY) ?? 'null')).toEqual({
    strictMode: false,
  });
  expect(window.localStorage.length).toBe(1);
});

it('stores the demo tour flag next to StrictMode and keeps the other field', () => {
  setUiPrefs({ strictMode: true, demoTourDismissed: true });

  expect(getUiPrefs()).toEqual({ strictMode: true, demoTourDismissed: true });
  expect(JSON.parse(window.localStorage.getItem(UI_PREFS_KEY) ?? 'null')).toEqual({
    strictMode: true,
    demoTourDismissed: true,
  });

  setUiPrefs({ demoTourDismissed: false });

  expect(getUiPrefs()).toEqual({ strictMode: true, demoTourDismissed: false });
  // A not-dismissed tour keeps the pre-r4r-1109 shape; the getter defaults it.
  expect(JSON.parse(window.localStorage.getItem(UI_PREFS_KEY) ?? 'null')).toEqual({
    strictMode: true,
  });
});

it('keeps unknown fields when it writes a known one', () => {
  window.localStorage.setItem(
    UI_PREFS_KEY,
    JSON.stringify({ strictMode: true, demoTourDismissed: true, future: 'kept' }),
  );

  setUiPrefs({ strictMode: false });

  expect(getUiPrefs().strictMode).toBe(false);
  expect(getUiPrefs().demoTourDismissed).toBe(true);
  expect(JSON.parse(window.localStorage.getItem(UI_PREFS_KEY) ?? 'null')).toEqual({
    demoTourDismissed: true,
    future: 'kept',
    strictMode: false,
  });
});

it('keeps the new value in memory when the write fails', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('storage disabled');
  });

  expect(() => setUiPrefs({ strictMode: true })).not.toThrow();
  expect(getUiPrefs().strictMode).toBe(true);
});

it('tells subscribers about changes until they unsubscribe', () => {
  const subscriber = vi.fn();
  const unsubscribe = subscribeUiPrefs(subscriber);

  setUiPrefs({ strictMode: true });
  expect(subscriber).toHaveBeenCalledTimes(1);

  setUiPrefs({ strictMode: false });
  expect(subscriber).toHaveBeenCalledTimes(2);

  unsubscribe();
  setUiPrefs({ strictMode: true });
  expect(subscriber).toHaveBeenCalledTimes(2);
});

it('resets to the defaults and removes the stored object', () => {
  setUiPrefs({ strictMode: true });

  resetUiPrefs();

  expect(getUiPrefs()).toEqual(DEFAULT_UI_PREFS);
  expect(window.localStorage.getItem(UI_PREFS_KEY)).toBeNull();
});
