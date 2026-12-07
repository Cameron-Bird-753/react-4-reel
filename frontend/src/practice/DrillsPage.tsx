// Spot-the-bug drills page: docs/architecture/practice-spec.md section 2. Two
// modes: "Daily five" (a seeded shuffle by date, the same five all day) and
// "By category" (the same drills filtered by Field Guide category). Progress
// is the practice key; "N of M solved" counts the drills last answered
// correctly.
import { useState, useSyncExternalStore } from 'react';
import {
  getPracticeProgress,
  subscribePracticeProgress,
} from '../app/practiceProgress';
import type { EntryCategory } from '../fieldguide/entries';
import { ENTRY_CATEGORIES } from '../fieldguide/entries';
import { DrillCard } from './DrillCard';
import { allDrills, drillsByCategory } from './drills';
import { dailyFive, todayStamp } from './daily';

type Mode = 'daily' | 'category';

const CATEGORY_IDS = Object.keys(ENTRY_CATEGORIES) as EntryCategory[];

export function DrillsPage() {
  const [mode, setMode] = useState<Mode>('daily');
  const [category, setCategory] = useState<EntryCategory>('rendering');
  const progress = useSyncExternalStore(subscribePracticeProgress, getPracticeProgress);
  const today = todayStamp();
  const daily = dailyFive(allDrills, today);
  const solved = allDrills.filter((drill) => progress[drill.id]?.correct).length;
  const shown = mode === 'daily' ? daily : drillsByCategory[category];

  return (
    <section className="drills-page">
      <h1>Spot the bug</h1>
      <p>
        Read a short snippet, find the bug and check your answer. Each drill links to the Field
        Guide entry it trains.
      </p>
      <p className="drill-progress" role="status">
        {solved} of {allDrills.length} solved
      </p>

      <div className="drill-modes" role="group" aria-label="Practice mode">
        <button type="button" aria-pressed={mode === 'daily'} onClick={() => setMode('daily')}>
          Daily five
        </button>
        <button type="button" aria-pressed={mode === 'category'} onClick={() => setMode('category')}>
          By category
        </button>
      </div>

      {mode === 'daily' ? (
        <section aria-labelledby="drills-daily">
          <h2 id="drills-daily">Daily five</h2>
          <p className="drill-note">Five drills for {today}. The same five all day.</p>
          <div className="drill-list">
            {daily.map((drill) => (
              <DrillCard key={drill.id} drill={drill} previous={progress[drill.id]} />
            ))}
          </div>
        </section>
      ) : (
        <section aria-labelledby="drills-category">
          <h2 id="drills-category">By category</h2>
          <label className="drill-category">
            Category
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as EntryCategory)}
            >
              {CATEGORY_IDS.map((categoryId) => (
                <option key={categoryId} value={categoryId}>
                  {ENTRY_CATEGORIES[categoryId]}
                </option>
              ))}
            </select>
          </label>
          <div className="drill-list">
            {shown.map((drill) => (
              <DrillCard key={drill.id} drill={drill} previous={progress[drill.id]} />
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
