import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RAIL_TARGETS, SectionRail } from './SectionRail';

// jsdom has no layout and no matchMedia: the tests place the targets by id and
// mock the metrics. Most tests run animation frames at once so one scroll is
// one update; the coalescing test queues them to show that several scroll
// events in one frame schedule only one update. Widths are CSS-only and
// therefore not asserted here.
let tops: Record<string, number> = {};

function setViewport(innerHeight: number, scrollY: number, scrollHeight = 3000) {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: innerHeight });
  Object.defineProperty(window, 'scrollY', { configurable: true, value: scrollY });
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: scrollHeight,
  });
}

function placeTargets(nextTops: Record<string, number>) {
  tops = nextTops;
}

function appendTargets() {
  for (const target of RAIL_TARGETS) {
    const element = document.createElement('section');
    element.id = target.id;
    document.body.appendChild(element);
  }
}

function renderRail() {
  appendTargets();
  return render(<SectionRail />);
}

function scroll() {
  act(() => {
    fireEvent.scroll(window);
  });
}

function railNav() {
  return screen.getByRole('navigation', { name: 'Page sections' });
}

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return { top: tops[this.id] ?? 5000 } as DOMRect;
  });
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
  setViewport(800, 0);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  tops = {};
});

it('lists Demo and the seven lesson sections in page order', () => {
  setViewport(800, 0);
  placeTargets({});
  renderRail();

  const links = Array.from(railNav().querySelectorAll('a'));
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '#section-demo',
    '#section-plain',
    '#section-technical',
    '#section-what-breaks',
    '#section-spot-it',
    '#section-versions',
    '#section-review',
    '#section-learn-more',
  ]);
  expect(links.map((link) => link.querySelector('.section-rail-label')?.textContent)).toEqual([
    'Demo',
    'Plain',
    'Technical',
    'What breaks & why',
    'How to spot it',
    'React 18 vs 19',
    'Code review',
    'Want to know more?',
  ]);
  expect(within(railNav()).getByRole('link', { name: 'Demo' })).toBeDefined();
});

it('marks the last target at or above 40 % of the window, starting on mount', () => {
  setViewport(800, 0);
  // 40 % of 800 is 320: `what-breaks` is the last target at or above it.
  placeTargets({
    'section-demo': 600,
    'section-plain': 400,
    'section-technical': 200,
    'section-what-breaks': 100,
    'section-spot-it': 900,
  });
  renderRail();

  const current = within(railNav()).getByRole('link', { name: 'What breaks & why' });
  expect(current.getAttribute('aria-current')).toBe('location');
  expect(current.className).toContain('is-current');
  expect(current.textContent).toContain('>');
  expect(within(railNav()).getByRole('link', { name: 'Plain' }).getAttribute('aria-current')).toBe(
    null,
  );
});

it('falls back to the first target when every target is below the line', () => {
  setViewport(800, 0);
  placeTargets({ 'section-demo': 900, 'section-plain': 1000 });
  renderRail();

  expect(within(railNav()).getByRole('link', { name: 'Demo' }).getAttribute('aria-current')).toBe(
    'location',
  );
});

it('moves the current section with the scroll position', () => {
  setViewport(800, 0);
  placeTargets({
    'section-demo': 600,
    'section-plain': 400,
    'section-technical': 200,
    'section-what-breaks': 100,
    'section-spot-it': 900,
  });
  renderRail();

  placeTargets({
    'section-demo': 600,
    'section-plain': 500,
    'section-technical': 450,
    'section-what-breaks': 400,
    'section-spot-it': 300,
    'section-versions': 250,
    'section-review': 700,
  });
  scroll();

  expect(within(railNav()).getByRole('link', { name: 'React 18 vs 19' }).getAttribute('aria-current')).toBe(
    'location',
  );
  expect(
    within(railNav()).getByRole('link', { name: 'What breaks & why' }).getAttribute('aria-current'),
  ).toBe(null);
});

it('shows scroll progress in the decorative track, 0 when the page does not scroll', () => {
  setViewport(800, 0, 3000);
  placeTargets({});
  renderRail();

  expect(document.querySelector('.section-rail-track')?.getAttribute('aria-hidden')).toBe('true');
  expect((document.querySelector('.section-rail-fill') as HTMLElement).style.height).toBe('0%');

  setViewport(800, 1100, 3000);
  scroll();
  // 1100 / (3000 - 800) = 50 %
  expect((document.querySelector('.section-rail-fill') as HTMLElement).style.height).toBe('50%');

  // A page shorter than the window has nothing to show.
  setViewport(800, 0, 500);
  scroll();
  expect((document.querySelector('.section-rail-fill') as HTMLElement).style.height).toBe('0%');
});

it('adds a passive scroll listener and removes it on unmount', () => {
  const addSpy = vi.spyOn(window, 'addEventListener');
  placeTargets({});
  const view = renderRail();

  const scrollCall = addSpy.mock.calls.find(([type]) => type === 'scroll');
  expect(scrollCall?.[2]).toEqual({ passive: true });

  const removeSpy = vi.spyOn(window, 'removeEventListener');
  view.unmount();

  expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
});

it('coalesces several scroll events in one frame into one update', () => {
  const pending: FrameRequestCallback[] = [];
  vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => {
    pending.push(callback);
    return pending.length;
  });
  placeTargets({});
  renderRail();
  expect(within(railNav()).getByRole('link', { name: 'Demo' }).getAttribute('aria-current')).toBe(
    'location',
  );

  // Three scroll events in the same frame: one queued callback, no update yet.
  placeTargets({ 'section-plain': 100 });
  act(() => {
    fireEvent.scroll(window);
    fireEvent.scroll(window);
    fireEvent.scroll(window);
  });
  expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1);
  expect(pending).toHaveLength(1);
  expect(within(railNav()).getByRole('link', { name: 'Demo' }).getAttribute('aria-current')).toBe(
    'location',
  );

  act(() => {
    pending[0](0);
  });
  expect(within(railNav()).getByRole('link', { name: 'Plain' }).getAttribute('aria-current')).toBe(
    'location',
  );

  // Only after a frame has run may the next scroll schedule another one.
  act(() => {
    fireEvent.scroll(window);
  });
  expect(window.requestAnimationFrame).toHaveBeenCalledTimes(2);
});

it('cancels a pending frame when unmounted', () => {
  const pending: FrameRequestCallback[] = [];
  vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => {
    pending.push(callback);
    return 7;
  });
  placeTargets({});
  const view = renderRail();

  act(() => {
    fireEvent.scroll(window);
  });
  expect(pending).toHaveLength(1);

  view.unmount();

  expect(window.cancelAnimationFrame).toHaveBeenCalledWith(7);
});

it('Back to top scrolls to the top and focuses the lesson h1', () => {
  placeTargets({});
  appendTargets();
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  render(
    <div className="lesson-page">
      <h1 tabIndex={-1}>Fixture lesson</h1>
      <SectionRail />
    </div>,
  );
  const title = screen.getByRole('heading', { level: 1, name: 'Fixture lesson' });
  const focus = vi.spyOn(title, 'focus');

  expect(title.getAttribute('tabindex')).toBe('-1');
  fireEvent.click(within(railNav()).getByRole('button', { name: 'Back to top' }));

  expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  // Without preventScroll the focus change could cancel the smooth scroll.
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(document.activeElement).toBe(title);
});

it('shows the small-screen Back to top only after more than one window height', () => {
  setViewport(800, 0);
  placeTargets({});
  renderRail();

  const smallButton = document.querySelector('.section-rail-back-small') as HTMLButtonElement;
  expect(smallButton.hidden).toBe(true);

  // Exactly one window height is not enough.
  setViewport(800, 800);
  scroll();
  expect(smallButton.hidden).toBe(true);

  setViewport(800, 801);
  scroll();
  expect(smallButton.hidden).toBe(false);

  setViewport(800, 0);
  scroll();
  expect(smallButton.hidden).toBe(true);
});
