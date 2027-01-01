// Lesson sections and the jump list: docs/architecture/engine-spec.md section
// 10. The order of `LESSON_SECTIONS` is the order on the page and in the jump
// list: Plain, Technical, What breaks & why, How to spot it, React 18 vs 19,
// Code review, Want to know more? The lesson page renders the jump list under
// the header, above the variant view; the sections come below it.

import type { Lesson } from './types';
// The card lives in fieldguide/ because the task and engine-spec section 11 put
// it there. The dependency is one-way: fieldguide imports engine types, never
// the other direction, so there is no cycle. If this grows into more shared
// UI, move the card into engine/.
import { TroubleshootingCard } from '../fieldguide/TroubleshootingCard';
import { CycleLinks } from './CycleLinks';
import { LESSON_CYCLE } from './cycle';
import { CodeReviewQuiz } from './CodeReviewQuiz';
import { CodeViewer } from './CodeViewer';
import { jumpToSection } from './jumpToSection';
import { LearnMore } from './LearnMore';
import './engine.css';

export const LESSON_SECTIONS = [
  { slug: 'plain', title: 'Plain' },
  { slug: 'technical', title: 'Technical' },
  { slug: 'what-breaks', title: 'What breaks & why' },
  { slug: 'spot-it', title: 'How to spot it' },
  { slug: 'versions', title: 'React 18 vs 19' },
  { slug: 'review', title: 'Code review' },
  { slug: 'learn-more', title: 'Want to know more?' },
] as const;

// Exported for the section rail, which targets the same ids.
export function sectionId(slug: string): string {
  return `section-${slug}`;
}

function headingId(slug: string): string {
  return `section-heading-${slug}`;
}

function sourcesOf(lesson: Lesson): string[] {
  return Array.isArray(lesson.versions.source) ? lesson.versions.source : [lesson.versions.source];
}

// Lesson data is authored in-repo, but it is still data: only an `https:` URL
// becomes a link, so a `javascript:` value cannot become one. Anything else
// stays visible as plain text.
function isHttpsUrl(source: string): boolean {
  try {
    return new URL(source).protocol === 'https:';
  } catch {
    return false;
  }
}

export function LessonJumpList({ hasScene = false }: { hasScene?: boolean }) {
  return (
    <nav className="lesson-jump" aria-label="Lesson sections">
      <ol>
        {hasScene && (
          <li>
            <a href={`#${sectionId('watch')}`} onClick={jumpToSection(sectionId('watch'))}>
              Watch it
            </a>
          </li>
        )}
        {LESSON_SECTIONS.map((section) => (
          <li key={section.slug}>
            <a href={`#${sectionId(section.slug)}`} onClick={jumpToSection(sectionId(section.slug))}>
              {section.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function LessonSections({ lesson }: { lesson: Lesson }) {
  const versions = lesson.versions;
  const sources = sourcesOf(lesson);
  // Lessons outside `LESSON_CYCLE` get no "Where this fits" paragraph
  // (usability-spec section 7).
  const cycleSteps = LESSON_CYCLE[lesson.id];

  return (
    <div className="lesson-sections">
      <section id={sectionId('plain')} aria-labelledby={headingId('plain')}>
        <h2 id={headingId('plain')}>Plain</h2>
        <lesson.Plain />
      </section>

      <section id={sectionId('technical')} aria-labelledby={headingId('technical')}>
        <h2 id={headingId('technical')}>Technical</h2>
        {cycleSteps && cycleSteps.length > 0 && (
          <CycleLinks steps={cycleSteps} variant="fits" />
        )}
        <lesson.Technical />
      </section>

      <section id={sectionId('what-breaks')} aria-labelledby={headingId('what-breaks')}>
        <h2 id={headingId('what-breaks')}>What breaks &amp; why</h2>
        <lesson.whatBreaks />
      </section>

      <section id={sectionId('spot-it')} aria-labelledby={headingId('spot-it')}>
        <h2 id={headingId('spot-it')}>How to spot it</h2>
        {lesson.spotIt.map((item, index) => (
          <article key={`${item.tool}-${index}`} className="spot-it">
            <h3>{item.tool}</h3>
            <ol>
              {item.steps.map((step, stepIndex) => (
                <li key={stepIndex}>{step}</li>
              ))}
            </ol>
          </article>
        ))}
        {lesson.troubleshooting && <TroubleshootingCard notes={lesson.troubleshooting} />}
      </section>

      <section id={sectionId('versions')} aria-labelledby={headingId('versions')}>
        <h2 id={headingId('versions')}>React 18 vs 19</h2>
        <p>{versions.same}</p>

        {versions.changed && (
          <div className="versions-changed">
            <div className="version-side">
              <h3>React 18</h3>
              <CodeViewer code={versions.changed.r18} label="React 18 code" />
            </div>
            <div className="version-side">
              <h3>React 19</h3>
              <CodeViewer code={versions.changed.r19} label="React 19 code" />
            </div>
            <p className="version-note">{versions.changed.note}</p>
          </div>
        )}

        {versions.newIn19 && <p className="version-badge">New in 19</p>}

        <div className="version-sources">
          <h3>Sources</h3>
          <ul>
            {sources.map((source) => (
              <li key={source}>
                {isHttpsUrl(source) ? (
                  <a href={source} rel="noopener noreferrer">
                    {source}
                  </a>
                ) : (
                  <span>{source}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id={sectionId('review')} aria-labelledby={headingId('review')}>
        <h2 id={headingId('review')}>Code review</h2>
        <CodeReviewQuiz lessonId={lesson.id} review={lesson.review} />
      </section>

      <section id={sectionId('learn-more')} aria-labelledby={headingId('learn-more')}>
        <h2 id={headingId('learn-more')}>Want to know more?</h2>
        <LearnMore prompt={lesson.learnMore} />
      </section>
    </div>
  );
}
