// Daily five: docs/architecture/practice-spec.md section 2. A seeded shuffle
// of the drill ids by `YYYY-MM-DD`, so the same five drills run all day and a
// new date brings a fresh draw. Nothing is stored: the date plus each id seeds
// the order, so every visit on the same day agrees.
import type { Drill } from './types';

export const DAILY_COUNT = 5;

// FNV-1a over the date and id: a stable 32-bit seed, so the sort is a shuffle
// that depends only on its input.
function seed(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function dailyFive(drills: Drill[], date: string, count = DAILY_COUNT): Drill[] {
  return [...drills]
    .map((drill) => ({ drill, key: seed(`${date}:${drill.id}`) }))
    .sort((a, b) => a.key - b.key || a.drill.id.localeCompare(b.drill.id))
    .slice(0, count)
    .map(({ drill }) => drill);
}

// The local calendar day (`YYYY-MM-DD`), not UTC: the five change at the
// learner's midnight, and a check is dated with the same day.
export function todayStamp(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
