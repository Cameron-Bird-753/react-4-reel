// Section rail: docs/architecture/usability-spec.md section 4 and
// engine-spec.md section 10. A fixed rail beside a lesson page that lists the
// demo section and the seven lesson sections, marks the one being read and
// shows how far down the page the reader is. It only ever renders on a lesson
// page; widths and the small-screen variant are decided in engine.css, so the
// component does not need matchMedia (jsdom has none).
//
// The scroll listener is passive and coalesced to one update per animation
// frame. jsdom has no layout either: tests mock `getBoundingClientRect` and the
// window metrics, and stub `requestAnimationFrame`, so the update runs at once.

import { useEffect, useState } from 'react';
import { LESSON_SECTIONS, sectionId } from './LessonSections';
import { jumpToSection } from './jumpToSection';

export type RailTarget = { id: string; title: string };

// The variant view is wrapped in `section-demo` by `LessonPage`; it comes
// before the seven `LESSON_SECTIONS`, matching the page order.
export const RAIL_TARGETS: RailTarget[] = [
  { id: sectionId('demo'), title: 'Demo' },
  ...LESSON_SECTIONS.map((section) => ({ id: sectionId(section.slug), title: section.title })),
];

// A lesson with an animation has a "Watch it" section before the demo
// (visuals-spec section 1).
export const RAIL_TARGETS_WITH_SCENE: RailTarget[] = [
  { id: sectionId('watch'), title: 'Watch it' },
  ...RAIL_TARGETS,
];

// The spec rule: the current section is the last target whose top is at or
// above 40 % of the window height. The first target is the fallback.
const CURRENT_LINE_RATIO = 0.4;

function currentTargetId(targets: RailTarget[]): string {
  const line = window.innerHeight * CURRENT_LINE_RATIO;
  let current = targets[0].id;
  for (const target of targets) {
    const element = document.getElementById(target.id);
    if (element && element.getBoundingClientRect().top <= line) {
      current = target.id;
    }
  }
  return current;
}

// `scrollY / (scrollHeight - innerHeight)`, clamped: 0 when the page does not
// scroll. The track is decorative, so a missing metric is never an error.
function scrollProgress(): number {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollable <= 0) {
    return 0;
  }
  return Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
}

// Back to top: the lesson `h1` is focusable (`tabIndex={-1}` in LessonPage), so
// focus moves there and the reader can carry on with the keyboard. `scrollTo`
// is guarded because jsdom does not implement it.
function backToTop() {
  const title =
    document.querySelector<HTMLElement>('.lesson-page h1') ?? document.querySelector<HTMLElement>('h1');
  // `preventScroll` keeps the focus change from jumping the page before the
  // smooth scroll runs (focusing a far-away element would scroll it into view).
  title?.focus({ preventScroll: true });
  if (typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function SectionRail({ hasScene = false }: { hasScene?: boolean }) {
  const targets = hasScene ? RAIL_TARGETS_WITH_SCENE : RAIL_TARGETS;
  const [currentId, setCurrentId] = useState(targets[0].id);
  const [progress, setProgress] = useState(0);
  // Below 60rem the rail is hidden and only this button shows, once the reader
  // is more than one window height down. The width itself is CSS-only.
  const [showSmallBackToTop, setShowSmallBackToTop] = useState(false);

  useEffect(() => {
    let scheduled = false;
    let frame = 0;
    const update = () => {
      setCurrentId(currentTargetId(targets));
      setProgress(scrollProgress());
      setShowSmallBackToTop(window.scrollY > window.innerHeight);
    };
    const onScroll = () => {
      // At most one update per frame: extra scroll events in the same frame
      // reuse the pending one instead of scheduling another.
      if (scheduled) {
        return;
      }
      scheduled = true;
      frame = window.requestAnimationFrame(() => {
        scheduled = false;
        update();
      });
    };

    // On mount, before the first scroll: no flash of the wrong section.
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scheduled) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [targets]);

  return (
    <>
      <nav className="section-rail" aria-label="Page sections">
        <div className="section-rail-track" aria-hidden="true">
          <div className="section-rail-fill" style={{ height: `${progress}%` }} />
        </div>
        <ol className="section-rail-list">
          {targets.map((target) => {
            const current = target.id === currentId;
            return (
              <li key={target.id}>
                <a
                  className={current ? 'section-rail-link is-current' : 'section-rail-link'}
                  href={`#${target.id}`}
                  onClick={jumpToSection(target.id)}
                  {...(current ? { 'aria-current': 'location' } : {})}
                >
                  <span className="section-rail-marker" aria-hidden="true" />
                  <span className="section-rail-label">{target.title}</span>
                  {current && (
                    <span className="section-rail-here" aria-hidden="true">
                      &gt;
                    </span>
                  )}
                </a>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          className="section-rail-back"
          onClick={backToTop}
          aria-label="Back to top"
        >
          <span className="section-rail-back-label" aria-hidden="true">
            Back to top
          </span>
          <span className="section-rail-back-glyph" aria-hidden="true">
            ↑
          </span>
        </button>
      </nav>
      <button
        type="button"
        className="section-rail-back-small"
        onClick={backToTop}
        hidden={!showSmallBackToTop}
      >
        Back to top
      </button>
    </>
  );
}
