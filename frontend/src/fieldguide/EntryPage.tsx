// Field Guide entry page: docs/architecture/engine-spec.md section 11. Shows
// the symptom, causes with how-to-confirm steps and the fix, links to lessons
// and concepts, and the reusable VariantView when the entry has a demo.

import { useState } from 'react';
import type { Lesson } from '../engine/types';
import { VariantView } from '../engine/VariantView';
import { lessons as registryLessons } from '../lessons';
import { findScene } from '../visuals/scenes';
import { ConceptLink } from './ConceptLink';
import type { FieldGuideEntry } from './entries';
import { ENTRY_CATEGORIES, fieldGuideEntries } from './entries';
import './fieldguide.css';

export type EntryPageProps = {
  id: string;
  entries?: FieldGuideEntry[];
  lessons?: Lesson[];
};

export function EntryPage({ id, entries = fieldGuideEntries, lessons = registryLessons }: EntryPageProps) {
  const entry = entries.find((candidate) => candidate.id === id);
  // Hooks run before the not-found return (rules of hooks). If `entries`
  // changes while a variant is selected, the fallback below picks variants[0];
  // the demo variant is not in the URL, so nothing stale is shown.
  const [selectedId, setSelectedId] = useState('');

  if (!entry) {
    return (
      <section>
        <h1>Entry not found</h1>
        <p>
          <a href="#/field-guide">Back to the Field Guide</a>
        </p>
      </section>
    );
  }

  const scene = entry.scene ? findScene(entry.scene) : undefined;
  const variants = entry.demo ? [entry.demo.good, entry.demo.bad] : [];
  const selectedVariant = variants.find((variant) => variant.id === selectedId) ?? variants[0];

  return (
    <section className="entry-page">
      <p className="entry-back">
        <a href="#/field-guide">Field Guide</a>
      </p>
      <h1>{entry.symptom}</h1>
      <p className="entry-plain-symptom">{entry.plainSymptom}</p>
      <p className="entry-category">Category: {ENTRY_CATEGORIES[entry.category]}</p>
      {scene && (
        <p>
          <a href={`#/visuals/${scene.id}`}>Watch it: {scene.question}</a>
        </p>
      )}

      <section aria-labelledby="entry-causes">
        <h2 id="entry-causes">Causes</h2>
        {entry.causes.map((cause) => (
          <article key={cause.cause} className="entry-cause">
            <h3>{cause.cause}</h3>
            <h4>How to confirm</h4>
            <ul className="entry-confirm">
              {cause.howToConfirm.map((check, index) => (
                <li key={`${check.tool}-${index}`}>
                  <strong>{check.tool}</strong>
                  <ol>
                    {check.steps.map((step, stepIndex) => (
                      <li key={stepIndex}>{step}</li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
            <p className="entry-fix">
              <strong>Fix:</strong> {cause.fix}
            </p>
          </article>
        ))}
      </section>

      <section aria-labelledby="entry-links">
        <h2 id="entry-links">Links</h2>
        <h3>Lessons</h3>
        {entry.lessons.length === 0 ? (
          <p>No lessons link to this entry yet.</p>
        ) : (
          <ul>
            {entry.lessons.map((lessonId) => {
              const lesson = lessons.find((candidate) => candidate.id === lessonId);
              return (
                <li key={lessonId}>
                  {lesson ? (
                    <a href={`#/lesson/${lesson.id}`}>
                      {lesson.id}: {lesson.title}
                    </a>
                  ) : (
                    <span>{lessonId}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <h3>Concepts</h3>
        {entry.concepts.length === 0 ? (
          <p>No concepts link to this entry yet.</p>
        ) : (
          <ul>
            {entry.concepts.map((conceptId) => (
              <li key={conceptId}>
                <ConceptLink id={conceptId} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {selectedVariant && (
        <section aria-labelledby="entry-demo">
          <h2 id="entry-demo">Demo</h2>
          <VariantView
            variants={variants}
            selectedId={selectedVariant.id}
            onSelect={setSelectedId}
            entries={entries}
            controls={['mount']}
          />
        </section>
      )}
    </section>
  );
}
