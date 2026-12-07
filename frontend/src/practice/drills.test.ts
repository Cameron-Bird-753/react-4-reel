// Guards the drill data: docs/architecture/practice-spec.md section 2 requires
// at least 24 drills, at least two per Field Guide category that has entries,
// unique ids, an in-range answer and an entryId that exists.
import { expect, it } from 'vitest';
import type { EntryCategory } from '../fieldguide/entries';
import { ENTRY_CATEGORIES, fieldGuideEntries } from '../fieldguide/entries';
import { allDrills, drillsByCategory } from './drills';

const categories = Object.keys(ENTRY_CATEGORIES) as EntryCategory[];

it('has at least 24 drills', () => {
  expect(allDrills.length).toBeGreaterThanOrEqual(24);
});

it('has unique drill ids', () => {
  const ids = allDrills.map((drill) => drill.id);
  expect(new Set(ids).size).toBe(ids.length);
});

it('gives every drill at least two choices and an answer in range', () => {
  for (const drill of allDrills) {
    expect(drill.choices.length, drill.id).toBeGreaterThanOrEqual(2);
    expect(Number.isInteger(drill.answer), drill.id).toBe(true);
    expect(drill.answer, drill.id).toBeGreaterThanOrEqual(0);
    expect(drill.answer, drill.id).toBeLessThan(drill.choices.length);
  }
});

it('links every drill to an existing Field Guide entry of its own category', () => {
  const entries = new Map(fieldGuideEntries.map((entry) => [entry.id, entry]));

  for (const category of categories) {
    for (const drill of drillsByCategory[category]) {
      const entry = entries.get(drill.entryId);
      expect(entry, `${drill.id}: entryId "${drill.entryId}" does not exist`).toBeDefined();
      expect(entry?.category, `${drill.id}: entry category`).toBe(category);
    }
  }
});

it('gives every category that has entries at least two drills', () => {
  for (const category of categories) {
    if (fieldGuideEntries.some((entry) => entry.category === category)) {
      expect(drillsByCategory[category].length, category).toBeGreaterThanOrEqual(2);
    }
  }
});
