// Lesson page: docs/architecture/engine-spec.md section 10. Owns the variant
// selection and the URL (`?v=<variantId>`); the reusable switch/code/demo
// block is `VariantView`. Opening the page marks the lesson visited.

import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { markVisited } from '../app/progress';
import type { Lesson } from './types';
import { LABS, TRACKS } from './types';
import { VariantView } from './VariantView';
import './engine.css';

export type LessonPageProps = {
  // Undefined when the id is not registered: the page then says so.
  lesson: Lesson | undefined;
  variantId?: string;
  onVariantChange?: (variantId: string) => void;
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

// In-page jump without touching the hash router: `#/lesson/...` is the route,
// so a plain fragment link would leave it.
function jumpToSection(id: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };
}

export function LessonPage({ lesson, variantId, onVariantChange }: LessonPageProps) {
  const [selectedId, setSelectedId] = useState(() => resolveVariantId(lesson, variantId));

  useEffect(() => {
    if (lesson) {
      markVisited(lesson.id);
    }
  }, [lesson]);

  // A copied `?v=` link (or the back button) selects the variant in the URL.
  useEffect(() => {
    setSelectedId(resolveVariantId(lesson, variantId));
  }, [lesson, variantId]);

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

  const selectedVariant = lesson.variants.find((variant) => variant.id === selectedId) ?? lesson.variants[0];

  function selectVariant(nextId: string) {
    setSelectedId(nextId);
    onVariantChange?.(nextId);
  }

  return (
    <section className="lesson-page">
      <header className="lesson-header">
        <p className="lesson-track">
          {TRACKS[lesson.track]} · {LABS[lesson.lab]}
        </p>
        <h1>{lesson.title}</h1>
        <p className="lesson-goal">{lesson.plainGoal}</p>
        <a href="#section-versions" onClick={jumpToSection('section-versions')}>
          React 18 vs 19
        </a>
      </header>

      <VariantView
        variants={lesson.variants}
        controls={lesson.controls}
        selectedId={selectedVariant.id}
        onSelect={selectVariant}
      />
    </section>
  );
}
