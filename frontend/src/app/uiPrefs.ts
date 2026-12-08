// UI preferences: docs/architecture/usability-spec.md sections 2 and 8. One
// localStorage object remembers the demo preferences, using the same pattern
// and fallbacks as `practiceProgress.ts`: a missing, unparsable or
// wrong-shaped value reads as the defaults and never throws. Unknown fields are
// kept, so a later preference can be stored without this module dropping it.

export const UI_PREFS_KEY = 'r4r.ui.v1';

export type UiPrefs = {
  // StrictMode is off unless the learner turned it on (usability-spec
  // section 2: the dev-only extra calls are noise by default).
  strictMode: boolean;
  // Dismissed "How to read this demo" box (usability-spec section 8); it is
  // shown on lesson pages until the learner presses Got it.
  demoTourDismissed: boolean;
};

export const DEFAULT_UI_PREFS: UiPrefs = { strictMode: false, demoTourDismissed: false };

type ParsedPrefs = {
  prefs: UiPrefs;
  // Fields this module does not know yet, kept in the stored object.
  extras: Record<string, unknown>;
};

let cachedRaw: string | null = null;
let cachedPrefs: UiPrefs = { ...DEFAULT_UI_PREFS };
let cachedExtras: Record<string, unknown> = {};
const subscribers = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function defaults(): ParsedPrefs {
  return { prefs: { ...DEFAULT_UI_PREFS }, extras: {} };
}

function parse(raw: string | null): ParsedPrefs {
  if (raw === null) {
    return defaults();
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return defaults();
  }
  if (!isRecord(data)) {
    return defaults();
  }

  const { strictMode, demoTourDismissed, ...extras } = data;
  return {
    prefs: {
      strictMode: typeof strictMode === 'boolean' ? strictMode : false,
      demoTourDismissed: typeof demoTourDismissed === 'boolean' ? demoTourDismissed : false,
    },
    extras,
  };
}

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(UI_PREFS_KEY);
  } catch {
    return null;
  }
}

// Re-reads the stored value only when it changed, so `getUiPrefs` keeps
// returning the same object for useSyncExternalStore.
function refresh(): ParsedPrefs {
  const raw = readStorage();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    const parsed = parse(raw);
    cachedPrefs = parsed.prefs;
    cachedExtras = parsed.extras;
  }
  return { prefs: cachedPrefs, extras: cachedExtras };
}

function save(next: UiPrefs): void {
  // Keep the stored object's earlier shape while the tour is not dismissed: the
  // getter still reads the missing flag as false, and a store written only for
  // StrictMode stays exactly as it was (tests outside this task assert that).
  // Once Got it sets the flag the field is written next to `strictMode`.
  const { demoTourDismissed, ...known } = next;
  const stored: Record<string, unknown> = { ...cachedExtras, ...known };
  if (demoTourDismissed) {
    stored.demoTourDismissed = true;
  }
  const raw = JSON.stringify(stored);
  cachedPrefs = next;
  cachedRaw = raw;
  try {
    window.localStorage.setItem(UI_PREFS_KEY, raw);
  } catch {
    // Storage can be unavailable (e.g. disabled); the value stays in memory.
    // Keep the cache aligned with what storage really holds, so a later read
    // does not revert the value to the old stored one.
    cachedRaw = readStorage();
  }
  for (const subscriber of [...subscribers]) {
    subscriber();
  }
}

export function getUiPrefs(): UiPrefs {
  return refresh().prefs;
}

// Partial patch: fields not named here keep their current value.
export function setUiPrefs(patch: Partial<UiPrefs>): void {
  const { prefs } = refresh();
  save({ ...prefs, ...patch });
}

export function subscribeUiPrefs(callback: () => void): () => void {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

// Tests only: forget the cached value and the stored object so the next read
// sees the defaults. It does not notify, because no component is mounted when
// a test resets the store.
export function resetUiPrefs(): void {
  cachedRaw = null;
  cachedPrefs = { ...DEFAULT_UI_PREFS };
  cachedExtras = {};
  try {
    window.localStorage.removeItem(UI_PREFS_KEY);
  } catch {
    // Storage can be unavailable; the in-memory reset still happened.
  }
}
