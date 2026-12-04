// Lesson progress: docs/architecture/engine-spec.md section 3 and
// lesson-spec.md section 7. The only persisted state is one localStorage key;
// missing, unparsable or wrong-shaped data reads as `{}` and never throws.

export const PROGRESS_KEY = 'r4r.progress.v1';

export type ProgressEntry = {
  visited: boolean;
  reviewCorrect: number;
};

export type Progress = Record<string, ProgressEntry>;

let cachedRaw: string | null = null;
let cachedProgress: Progress = {};
const subscribers = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parse(raw: string | null): Progress {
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

  const progress: Progress = {};
  for (const [lessonId, entry] of Object.entries(data)) {
    if (!isRecord(entry)) {
      continue;
    }
    const { visited, reviewCorrect } = entry;
    if (typeof visited !== 'boolean' || typeof reviewCorrect !== 'number') {
      continue;
    }
    if (!Number.isFinite(reviewCorrect)) {
      continue;
    }
    progress[lessonId] = { visited, reviewCorrect };
  }
  return progress;
}

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(PROGRESS_KEY);
  } catch {
    return null;
  }
}

function save(next: Progress): void {
  cachedRaw = JSON.stringify(next);
  cachedProgress = next;
  try {
    window.localStorage.setItem(PROGRESS_KEY, cachedRaw);
  } catch {
    // Storage can be unavailable (e.g. disabled); progress stays in memory.
  }
  for (const subscriber of [...subscribers]) {
    subscriber();
  }
}

// Returns the same object until the stored value changes, so it can back
// useSyncExternalStore.
export function getProgress(): Progress {
  const raw = readStorage();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedProgress = parse(raw);
  }
  return cachedProgress;
}

export function markVisited(id: string): void {
  const current = getProgress();
  const entry = current[id] ?? { visited: false, reviewCorrect: 0 };
  if (entry.visited) {
    return;
  }
  save({ ...current, [id]: { ...entry, visited: true } });
}

export function recordReview(id: string, correctCount: number): void {
  const current = getProgress();
  const entry = current[id] ?? { visited: false, reviewCorrect: 0 };
  save({ ...current, [id]: { ...entry, reviewCorrect: correctCount } });
}

export function subscribeProgress(callback: () => void): () => void {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}
