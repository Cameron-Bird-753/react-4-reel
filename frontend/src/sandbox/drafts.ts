// Drafts of the Sandbox page: the learner's edits per starter, kept in
// localStorage under `r4r.sandbox.v1` as `{ "drafts": { "<starterId>": "<code>" } }`
// (docs/architecture/sandbox-spec.md section 6). Same pattern and fallbacks as
// `app/uiPrefs.ts`: a missing, unparsable or unreadable store reads as no
// drafts and never throws; a failed write keeps the value in memory; unknown
// fields of the stored object are kept.
import { STARTERS } from './starters';

export const DRAFTS_KEY = 'r4r.sandbox.v1';

let cachedRaw: string | null = null;
let cachedDrafts: Record<string, string> = {};
let cachedExtras: Record<string, unknown> = {};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parse(raw: string | null): { drafts: Record<string, string>; extras: Record<string, unknown> } {
  if (raw === null) {
    return { drafts: {}, extras: {} };
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { drafts: {}, extras: {} };
  }
  if (!isRecord(data)) {
    return { drafts: {}, extras: {} };
  }
  const { drafts, ...extras } = data;
  const kept: Record<string, string> = {};
  if (isRecord(drafts)) {
    for (const [id, code] of Object.entries(drafts)) {
      if (typeof code === 'string') {
        kept[id] = code;
      }
    }
  }
  return { drafts: kept, extras };
}

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(DRAFTS_KEY);
  } catch {
    return null;
  }
}

function refresh(): Record<string, string> {
  const raw = readStorage();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    const parsed = parse(raw);
    cachedDrafts = parsed.drafts;
    cachedExtras = parsed.extras;
  }
  return cachedDrafts;
}

function save(next: Record<string, string>): void {
  const raw = JSON.stringify({ ...cachedExtras, drafts: next });
  cachedDrafts = next;
  cachedRaw = raw;
  try {
    window.localStorage.setItem(DRAFTS_KEY, raw);
  } catch {
    // Storage can be unavailable; the draft stays in memory. Keep the cache
    // aligned with what storage really holds so a later read does not revert it.
    cachedRaw = readStorage();
  }
}

export function getDraft(id: string): string | undefined {
  const drafts = refresh();
  return Object.hasOwn(drafts, id) ? drafts[id] : undefined;
}

// Stores the code only when it differs from the starter's own code, else the
// draft is removed.
export function setDraft(id: string, code: string): void {
  const starter = STARTERS.find((candidate) => candidate.id === id);
  if (starter && starter.code === code) {
    clearDraft(id);
    return;
  }
  save({ ...refresh(), [id]: code });
}

export function clearDraft(id: string): void {
  const drafts = { ...refresh() };
  if (!Object.hasOwn(drafts, id)) {
    return;
  }
  delete drafts[id];
  save(drafts);
}

// Tests only: forget the cache and the stored object.
export function resetDrafts(): void {
  cachedRaw = null;
  cachedDrafts = {};
  cachedExtras = {};
  try {
    window.localStorage.removeItem(DRAFTS_KEY);
  } catch {
    // Storage can be unavailable; the in-memory reset still happened.
  }
}
