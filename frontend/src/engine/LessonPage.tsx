// Lesson page: docs/architecture/engine-spec.md section 10. The variant
// selection is controlled by the URL (`?v=<variantId>`); the reusable
// switch/code/demo block is `VariantView`. Opening the page marks the lesson
// visited.

import { useEffect } from 'react';
import { markVisited } from '../app/progress';
import { fieldGuideEntries } from '../fieldguide/entries';
import { CycleLinks } from './CycleLinks';
import { DemoTour } from './DemoTour';
import { LESSON_CYCLE } from './cycle';
import type { Lesson } from './types';
import { LABS, TRACKS } from './types';
import { LessonJumpList, LessonSections } from './LessonSections';
import { SectionRail } from './SectionRail';
import { VariantView } from './VariantView';
import { LessonScene } from '../visuals/LessonScene';
import { scenesForLesson } from '../visuals/scenes';
import './engine.css';

export type LessonPageProps = {
  // Undefined when the id is not registered: the page then says so.
  lesson: Lesson | undefined;
  variantId?: string;
  onVariantChange: (variantId: string) => void;
};

function defaultVariantId(lesson: Lesson | undefined): string {
  if (!lesson) {
    return '';
  }
  const preferred = lesson.variants.find((variant) => variant.kind === 'good') ?? lesson.variants[0];
  return preferred?.id ?? '';
}

function resolveVariantId(lesson: Lesson | undefined, requested: string | undefined): string {
  if (!lesson) {
    return '';
  }
  if (requested && lesson.variants.some((variant) => variant.id === requested)) {
    return requested;
  }
  return defaultVariantId(lesson);
}

export function LessonPage({ lesson, variantId, onVariantChange }: LessonPageProps) {
  useEffect(() => {
    if (lesson) {
      markVisited(lesson.id);
    }
  }, [lesson]);

  if (!lesson) {
    return (
      <section>
        <h1>Lesson not found</h1>
        <p>
          <a href="#/">Go home</a>
        </p>
      </section>
    );
  }

  // Derived from the URL on every render: no copied state, so a `?v=` link and
  // the switch can never disagree for one render.
  const selectedId = resolveVariantId(lesson, variantId);
  const selectedVariant = lesson.variants.find((variant) => variant.id === selectedId) ?? lesson.variants[0];
  // Lessons outside `LESSON_CYCLE` show no cycle line at all (usability-spec
  // section 7).
  const cycleSteps = LESSON_CYCLE[lesson.id];
  const scenes = scenesForLesson(lesson.id);
  const hasScene = scenes.length > 0;

  return (
    <section className="lesson-page">
      <header className="lesson-header">
        <p className="lesson-track">
          {TRACKS[lesson.track]} · {LABS[lesson.lab]}
        </p>
        {/* Focusable target for the rail's Back to top button. */}
        <h1 tabIndex={-1}>{lesson.title}</h1>
        <p className="lesson-goal">{lesson.plainGoal}</p>
        {cycleSteps && cycleSteps.length > 0 && (
          <p className="lesson-cycle">
            In the React update cycle, this lesson is about:{' '}
            <CycleLinks steps={cycleSteps} />
          </p>
        )}
      </header>

      <LessonJumpList hasScene={hasScene} />

      {scenes.map((scene, index) => (
        <LessonScene
          key={scene.id}
          scene={scene}
          // The jump list and the rail go to the first one.
          id={index === 0 ? 'section-watch' : undefined}
          open={index === 0 && scene.lessons[0] === lesson.id}
        />
      ))}

      {/* Full width, outside the demo column (usability-spec section 8). */}
      <DemoTour />

      {/* The rail targets the demo section first, then LESSON_SECTIONS. */}
      <section id="section-demo" className="lesson-demo" aria-label="Demo">
        <VariantView
          variants={lesson.variants}
          controls={lesson.controls}
          selectedId={selectedVariant.id}
          onSelect={onVariantChange}
          predict
          entries={fieldGuideEntries}
        />
      </section>

      <LessonSections lesson={lesson} />

      <SectionRail hasScene={hasScene} />
    </section>
  );
}
