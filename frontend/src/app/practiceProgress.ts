// Practice progress: docs/architecture/practice-spec.md section 2. Drills keep
// their own localStorage key, separate from lesson progress (`progress.ts`),
// and use the same pattern and fallbacks: a missing, unparsable or wrong-shaped
// value reads as `{}` and never throws.

export const PRACTICE_KEY = 'r4r.practice.v1';

export type DrillResult = {
  // The result of the learner's last check of this drill.
  correct: boolean;
  // The day of that check, as `YYYY-MM-DD`.
  date: string;
};

export type PracticeProgress = Record<string, DrillResult>;

let cachedRaw: string | null = null;
let cachedProgress: PracticeProgress = {};
const subscribers = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parse(raw: string | null): PracticeProgress {
  if (raw === null) {
    return {};
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!isRecord(data)) {
    return {};
  }

  const progress: PracticeProgress = {};
  for (const [drillId, entry] of Object.entries(data)) {
    if (!isRecord(entry)) {
      continue;
    }
    const { correct, date } = entry;
    if (typeof correct !== 'boolean' || typeof date !== 'string' || date === '') {
      continue;
    }
    progress[drillId] = { correct, date };
  }
  return progress;
}

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(PRACTICE_KEY);
  } catch {
    return null;
  }
}

function save(next: PracticeProgress): void {
  cachedRaw = JSON.stringify(next);
  cachedProgress = next;
  try {
    window.localStorage.setItem(PRACTICE_KEY, cachedRaw);
  } catch {
    // Storage can be unavailable (e.g. disabled); progress stays in memory.
  }
  for (const subscriber of [...subscribers]) {
    subscriber();
  }
}

// Returns the same object until the stored value changes, so it can back
// useSyncExternalStore.
export function getPracticeProgress(): PracticeProgress {
  const raw = readStorage();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedProgress = parse(raw);
  }
  return cachedProgress;
}

// `date` is the day of the check (`YYYY-MM-DD`), passed by the page so the
// module stays free of clock reads and easy to test.
export function recordDrillResult(drillId: string, correct: boolean, date: string): void {
  save({ ...getPracticeProgress(), [drillId]: { correct, date } });
}

export function subscribePracticeProgress(callback: () => void): () => void {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}
