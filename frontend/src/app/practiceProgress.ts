// Practice progress: docs/architecture/practice-spec.md sections 2 and 3.
// Drills keep their own localStorage key, separate from lesson progress
// (`progress.ts`), and use the same pattern and fallbacks: a missing,
// unparsable or wrong-shaped value reads as `{}` and never throws. The
// "Predict first" toggle (section 3) lives in the same stored object under its
// own field, so one key remembers both the drills and the toggle.

export const PRACTICE_KEY = 'r4r.practice.v1';

// The field name of the "Predict first" toggle inside the stored object. It is
// not a drill id; `parse` keeps it out of the drill results.
const PREDICT_FIRST_FIELD = 'predictFirst';

export type DrillResult = {
  // The result of the learner's last check of this drill.
  correct: boolean;
  // The day of that check, as `YYYY-MM-DD`.
  date: string;
};

export type PracticeProgress = Record<string, DrillResult>;

type ParsedPractice = {
  progress: PracticeProgress;
  // Undefined when the stored value has no valid toggle; the default is on.
  predictFirst: boolean | undefined;
};

let cachedRaw: string | null = null;
let cachedProgress: PracticeProgress = {};
let cachedPredictFirst: boolean | undefined;
const subscribers = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parse(raw: string | null): ParsedPractice {
  if (raw === null) {
    return { progress: {}, predictFirst: undefined };
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { progress: {}, predictFirst: undefined };
  }
  if (!isRecord(data)) {
    return { progress: {}, predictFirst: undefined };
  }

  const progress: PracticeProgress = {};
  let predictFirst: boolean | undefined;
  for (const [key, entry] of Object.entries(data)) {
    if (key === PREDICT_FIRST_FIELD) {
      if (typeof entry === 'boolean') {
        predictFirst = entry;
      }
      continue;
    }
    if (!isRecord(entry)) {
      continue;
    }
    const { correct, date } = entry;
    if (typeof correct !== 'boolean' || typeof date !== 'string' || date === '') {
      continue;
    }
    progress[key] = { correct, date };
  }
  return { progress, predictFirst };
}

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(PRACTICE_KEY);
  } catch {
    return null;
  }
}

// Re-reads the stored value only when it changed, so `getPracticeProgress`
// keeps returning the same object for useSyncExternalStore.
function refresh(): ParsedPractice {
  const raw = readStorage();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    const parsed = parse(raw);
    cachedProgress = parsed.progress;
    cachedPredictFirst = parsed.predictFirst;
  }
  return { progress: cachedProgress, predictFirst: cachedPredictFirst };
}

function serialize(progress: PracticeProgress): string {
  const data: Record<string, unknown> = { ...progress };
  if (cachedPredictFirst !== undefined) {
    data[PREDICT_FIRST_FIELD] = cachedPredictFirst;
  }
  return JSON.stringify(data);
}

function save(next: PracticeProgress): void {
  cachedProgress = next;
  cachedRaw = serialize(next);
  try {
    window.localStorage.setItem(PRACTICE_KEY, cachedRaw);
  } catch {
    // Storage can be unavailable (e.g. disabled); progress stays in memory.
  }
  for (const subscriber of [...subscribers]) {
    subscriber();
  }
}

export function getPracticeProgress(): PracticeProgress {
  return refresh().progress;
}

// "Predict first" is on unless the learner turned it off; a missing or
// wrong-shaped stored field reads as on (practice-spec section 3).
export function getPredictFirst(): boolean {
  return refresh().predictFirst ?? true;
}

export function setPredictFirst(on: boolean): void {
  const { progress } = refresh();
  cachedPredictFirst = on;
  save({ ...progress });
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
