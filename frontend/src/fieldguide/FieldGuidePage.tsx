// Field Guide page: docs/architecture/engine-spec.md section 11. Search matches
// symptom, plain symptom and cause text (case-insensitive); category and track
// narrow the list; entries are always listed by their plain symptom.

import { useState } from 'react';
import type { Lesson, TrackId } from '../engine/types';
import { TRACKS } from '../engine/types';
import { lessons as registryLessons } from '../lessons';
import type { FieldGuideEntry } from './entries';
import { ENTRY_CATEGORIES, fieldGuideEntries } from './entries';
import './fieldguide.css';

export type FieldGuidePageProps = {
  entries?: FieldGuideEntry[];
  lessons?: Lesson[];
};

function tracksOf(entry: FieldGuideEntry, lessons: Lesson[]): TrackId[] {
  const tracks: TrackId[] = [];
  for (const lessonId of entry.lessons) {
    const lesson = lessons.find((candidate) => candidate.id === lessonId);
    if (lesson) {
      tracks.push(lesson.track);
    }
  }
  return tracks;
}

export function FieldGuidePage({
  entries = fieldGuideEntries,
  lessons = registryLessons,
}: FieldGuidePageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [track, setTrack] = useState('');

  const query = search.trim().toLowerCase();
  const matches = entries.filter((entry) => {
    if (category !== '' && entry.category !== category) {
      return false;
    }
    if (track !== '' && !tracksOf(entry, lessons).includes(track as TrackId)) {
      return false;
    }
    if (query === '') {
      return true;
    }
    const haystack = [entry.symptom, entry.plainSymptom, ...entry.causes.map((cause) => cause.cause)]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
  const sorted = [...matches].sort((a, b) => a.plainSymptom.localeCompare(b.plainSymptom));

  return (
    <section>
      <h1>Field Guide</h1>
      <p>Start from what you see: every entry names the causes, how to confirm them and the fix.</p>

      <div className="fieldguide-filters">
        <label className="fieldguide-filter">
          Search
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="e.g. clock runs faster"
          />
        </label>
        <label className="fieldguide-filter">
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {Object.entries(ENTRY_CATEGORIES).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="fieldguide-filter">
          Track
          <select value={track} onChange={(event) => setTrack(event.target.value)}>
            <option value="">All tracks</option>
            {Object.entries(TRACKS).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <h2>Start from what you see</h2>
      {sorted.length === 0 ? (
        <p>No entries match.</p>
      ) : (
        <ul className="fieldguide-list">
          {sorted.map((entry) => (
            <li key={entry.id}>
              <a href={`#/field-guide/${entry.id}`}>{entry.plainSymptom}</a>
              <p className="fieldguide-symptom">{entry.symptom}</p>
              <p className="fieldguide-category">{ENTRY_CATEGORIES[entry.category]}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
