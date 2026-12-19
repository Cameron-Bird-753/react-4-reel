import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DRAFTS_KEY, clearDraft, getDraft, resetDrafts, setDraft } from './drafts';
import { STARTERS } from './starters';

beforeEach(() => {
  resetDrafts();
});

afterEach(() => {
  vi.restoreAllMocks();
  resetDrafts();
  window.localStorage.clear();
});

it('has no drafts at first', () => {
  expect(getDraft('counter')).toBeUndefined();
});

it('stores a draft under r4r.sandbox.v1 and reads it back', () => {
  setDraft('counter', 'export default 1;');
  expect(JSON.parse(window.localStorage.getItem(DRAFTS_KEY) ?? '')).toEqual({
    drafts: { counter: 'export default 1;' },
  });
  expect(DRAFTS_KEY).toBe('r4r.sandbox.v1');
  expect(getDraft('counter')).toBe('export default 1;');
});

it('keeps drafts across a fresh read of storage', () => {
  window.localStorage.setItem(DRAFTS_KEY, JSON.stringify({ drafts: { 'list-keys': 'x' } }));
  expect(getDraft('list-keys')).toBe('x');
});

it('does not store code equal to the starter and removes an earlier draft', () => {
  setDraft('counter', 'changed');
  setDraft('counter', STARTERS[0].code);
  expect(getDraft('counter')).toBeUndefined();
  expect(JSON.parse(window.localStorage.getItem(DRAFTS_KEY) ?? '')).toEqual({ drafts: {} });
});

it('clearDraft removes one draft and keeps the others', () => {
  setDraft('counter', 'a');
  setDraft('list-keys', 'b');
  clearDraft('counter');
  expect(getDraft('counter')).toBeUndefined();
  expect(getDraft('list-keys')).toBe('b');
});

it('reads invalid JSON, a wrong shape and non-string drafts as no drafts', () => {
  for (const raw of ['{not json', '[1]', '"text"', JSON.stringify({ drafts: 5 })]) {
    window.localStorage.setItem(DRAFTS_KEY, raw);
    expect(getDraft('counter')).toBeUndefined();
  }
  window.localStorage.setItem(DRAFTS_KEY, JSON.stringify({ drafts: { counter: 7, 'list-keys': 'ok' } }));
  expect(getDraft('counter')).toBeUndefined();
  expect(getDraft('list-keys')).toBe('ok');
});

it('keeps unknown fields of the stored object', () => {
  window.localStorage.setItem(DRAFTS_KEY, JSON.stringify({ drafts: {}, later: { a: 1 } }));
  setDraft('counter', 'a');
  expect(JSON.parse(window.localStorage.getItem(DRAFTS_KEY) ?? '')).toEqual({
    drafts: { counter: 'a' },
    later: { a: 1 },
  });
});

it('reads as no drafts when storage cannot be read', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  expect(getDraft('counter')).toBeUndefined();
});

it('keeps the draft in memory when a write fails', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('full');
  });
  setDraft('counter', 'kept');
  expect(getDraft('counter')).toBe('kept');
});
