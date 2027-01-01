import { useSyncExternalStore } from 'react';
import { LessonPage } from '../engine/LessonPage';
import { findConcept } from '../fieldguide/concepts';
import { ConceptPage, ConceptsListPage } from '../fieldguide/ConceptsPage';
import { findEntry } from '../fieldguide/entries';
import { EntryPage } from '../fieldguide/EntryPage';
import { FieldGuidePage } from '../fieldguide/FieldGuidePage';
import { GlossaryPage } from '../fieldguide/GlossaryPage';
import { ReactCyclePage } from '../guide/ReactCyclePage';
import type { CycleStepId } from '../engine/cycle';
import type { LabId, Lesson, TrackId } from '../engine/types';
import { DrillsPage } from '../practice/DrillsPage';
import { SandboxPage } from '../sandbox/SandboxPage';
import { LABS, TRACKS } from '../engine/types';
import { OptimisePage } from '../guide/OptimisePage';
import { findScene } from '../visuals/scenes';
import { ScenePage, ScenesPage } from '../visuals/ScenesPage';
import { lessons as registryLessons } from '../lessons';
import { getProgress, subscribeProgress } from './progress';
import type { Progress } from './progress';
import type { Route } from './router';
import { useRoute } from './router';

export type AppProps = {
  // Test hook: the shell renders whatever list it is given, default registry.
  lessons?: Lesson[];
};

type Crumb = { label: string; href?: string };

const TRACK_ENTRIES = Object.entries(TRACKS) as [TrackId, string][];
const LAB_ENTRIES = Object.entries(LABS) as [LabId, string][];

export function App({ lessons = registryLessons }: AppProps = {}) {
  const route = useRoute();
  const progress = useSyncExternalStore(subscribeProgress, getProgress);

  return (
    <>
      <TopBar crumbs={breadcrumbFor(route, lessons)} />
      <main className="app">{renderRoute(route, lessons, progress)}</main>
    </>
  );
}

function renderRoute(route: Route, lessons: Lesson[], progress: Progress) {
  switch (route.name) {
    case 'home':
      return <HomePage lessons={lessons} progress={progress} />;
    case 'track':
      return <TrackPage track={route.track} lessons={lessons} progress={progress} />;
    case 'lesson':
      return (
        <LessonPage
          // The route stays `lesson` when the id changes (back/forward or a
          // typed hash). Keying the page by id drops per-lesson state
          // (variant switch, review answers) instead of reusing it.
          key={route.id}
          lesson={lessons.find((candidate) => candidate.id === route.id)}
          variantId={route.variant}
          onVariantChange={(variantId) => showLessonVariant(route.id, variantId)}
        />
      );
    case 'field-guide':
      return <FieldGuidePage lessons={lessons} />;
    case 'field-guide-entry':
      return <EntryPage key={route.id} id={route.id} lessons={lessons} />;
    case 'glossary':
      return <GlossaryPage />;
    case 'concepts':
      return <ConceptsListPage />;
    case 'concept':
      return <ConceptPage key={route.id} id={route.id} />;
    case 'drills':
      return <DrillsPage />;
    case 'react-cycle':
      return <ReactCyclePage step={route.step} onStepChange={showCycleStep} />;
    case 'sandbox':
      return <SandboxPage starterId={route.starter} />;
    case 'visuals':
      return <ScenesPage lessons={lessons} />;
    case 'visual':
      return <ScenePage key={route.id} id={route.id} lessons={lessons} />;
    case 'optimise':
      return <OptimisePage />;
    case 'not-found':
      return <NotFoundPage />;
  }
}

function showLessonVariant(lessonId: string, variantId: string): void {
  const hash = `#/lesson/${encodeURIComponent(lessonId)}?v=${encodeURIComponent(variantId)}`;
  window.history.replaceState(null, '', hash);
  // replaceState does not fire hashchange, but the router snapshot must change
  // so the URL and the rendered route stay in step.
  window.dispatchEvent(new Event('hashchange'));
}

function showCycleStep(step: CycleStepId): void {
  const hash = `#/react-cycle?step=${encodeURIComponent(step)}`;
  window.history.replaceState(null, '', hash);
  window.dispatchEvent(new Event('hashchange'));
}

function breadcrumbFor(route: Route, lessons: Lesson[]): Crumb[] {
  switch (route.name) {
    case 'home':
      return [];
    case 'track':
      return [{ label: TRACKS[route.track] }];
    case 'lesson': {
      const lesson = lessons.find((candidate) => candidate.id === route.id);
      if (!lesson) {
        return [{ label: 'Lesson not found' }];
      }
      return [
        { label: TRACKS[lesson.track], href: `#/track/${lesson.track}` },
        { label: LABS[lesson.lab] },
        { label: `${lesson.id}: ${lesson.title}` },
      ];
    }
    case 'field-guide':
      return [{ label: 'Field Guide' }];
    case 'field-guide-entry':
      return [
        { label: 'Field Guide', href: '#/field-guide' },
        { label: findEntry(route.id)?.plainSymptom ?? 'Entry not found' },
      ];
    case 'glossary':
      return [{ label: 'Glossary' }];
    case 'concepts':
      return [{ label: 'Concepts' }];
    case 'concept':
      return [
        { label: 'Concepts', href: '#/concepts' },
        { label: findConcept(route.id)?.title ?? 'Concept not found' },
      ];
    case 'drills':
      return [{ label: 'Spot the bug' }];
    case 'react-cycle':
      return [{ label: 'How React updates' }];
    case 'sandbox':
      return [{ label: 'Sandbox' }];
    case 'visuals':
      return [{ label: 'Visuals' }];
    case 'visual':
      return [
        { label: 'Visuals', href: '#/visuals' },
        { label: findScene(route.id)?.title ?? 'Animation not found' },
      ];
    case 'optimise':
      return [{ label: 'Should I optimise this?' }];
    case 'not-found':
      return [{ label: 'Page not found' }];
  }
}

function TopBar({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <header className="topbar">
      <a className="home-link" href="#/">
        Home
      </a>
      <a href="#/drills">Drills</a>
      <a href="#/react-cycle">How React updates</a>
      <a href="#/sandbox">Sandbox</a>
      <a href="#/visuals">Visuals</a>
      {crumbs.length > 0 && (
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            {crumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`}>
                {crumb.href ? <a href={crumb.href}>{crumb.label}</a> : <span>{crumb.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
    </header>
  );
}

function HomePage({ lessons, progress }: { lessons: Lesson[]; progress: Progress }) {
  return (
    <section>
      <h1>react-4-reel</h1>
      <p>Learn to read React: good and bad versions, side by side.</p>
      <h2>Tracks</h2>
      <ul className="track-list">
        {TRACK_ENTRIES.map(([trackId, name]) => {
          const trackLessons = lessons.filter((lesson) => lesson.track === trackId);
          const visitedCount = trackLessons.filter((lesson) => progress[lesson.id]?.visited).length;
          return (
            <li key={trackId}>
              <a href={`#/track/${trackId}`}>
                <span className="track-name">{name}</span>
              </a>
              <span className="track-counts">
                {trackLessons.length} {trackLessons.length === 1 ? 'lesson' : 'lessons'} ·{' '}
                {visitedCount} visited
              </span>
            </li>
          );
        })}
      </ul>
      <h2>Reference</h2>
      <ul className="reference-links">
        <li>
          <a href="#/field-guide">Field Guide</a>
        </li>
        <li>
          <a href="#/concepts">Concepts</a>
        </li>
        <li>
          <a href="#/glossary">Glossary</a>
        </li>
        <li>
          <a href="#/react-cycle">How React updates</a>
        </li>
        <li>
          <a href="#/visuals">Visuals</a>
        </li>
        <li>
          <a href="#/optimise">Should I optimise this?</a>
        </li>
        <li>
          <a href="#/sandbox">Sandbox</a>
        </li>
      </ul>
    </section>
  );
}

function TrackPage({
  track,
  lessons,
  progress,
}: {
  track: TrackId;
  lessons: Lesson[];
  progress: Progress;
}) {
  const trackLessons = lessons.filter((lesson) => lesson.track === track);

  return (
    <section>
      <h1>{TRACKS[track]}</h1>
      {trackLessons.length === 0 ? (
        <p>No lessons in this track yet.</p>
      ) : (
        LAB_ENTRIES.map(([labId, labName]) => {
          const group = trackLessons.filter((lesson) => lesson.lab === labId);
          if (group.length === 0) {
            return null;
          }
          return (
            <section key={labId} aria-labelledby={`lab-${labId}`}>
              <h2 id={`lab-${labId}`}>{labName}</h2>
              <ul className="lesson-list">
                {group.map((lesson) => (
                  <li key={lesson.id}>
                    <a href={`#/lesson/${lesson.id}`}>
                      {lesson.id}: {lesson.title}
                    </a>
                    <p>{lesson.plainGoal}</p>
                    <p className="lesson-status">
                      {progress[lesson.id]?.visited ? 'visited' : 'not started'}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </section>
  );
}

function NotFoundPage() {
  return (
    <section>
      <h1>Page not found</h1>
      <p>
        <a href="#/">Go home</a>
      </p>
    </section>
  );
}
