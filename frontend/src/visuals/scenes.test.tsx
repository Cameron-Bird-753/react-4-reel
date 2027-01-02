// The scene registry and the player (docs/architecture/visuals-spec.md
// sections 1 and 5).
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lessons } from '../lessons';
import { clips } from './clips';
import { ScenePage, ScenesPage } from './ScenesPage';
import { STEP_MS, ScenePlayer } from './ScenePlayer';
import { findScene, scenes, scenesForLesson } from './scenes';

const sources = import.meta.glob<string>('./{draw,scenes/**/*}.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

afterEach(cleanup);

describe('the registry', () => {
  it('has unique ids and existing lessons', () => {
    const ids = scenes.map((scene) => scene.id);
    expect(new Set(ids).size).toBe(ids.length);
    const lessonIds = lessons.map((lesson) => lesson.id);
    for (const scene of scenes) {
      expect(scene.lessons.length, scene.id).toBeGreaterThan(0);
      for (const id of scene.lessons) {
        expect(lessonIds, scene.id).toContain(id);
      }
    }
  });

  it.each(scenes.map((scene) => [scene.id, scene] as const))('%s has clear steps and a pure picture', (_, scene) => {
    expect(scene.steps.length).toBeGreaterThanOrEqual(4);
    expect(scene.steps.length).toBeLessThanOrEqual(8);
    scene.steps.forEach((step, index) => {
      expect(step.title.trim()).not.toBe('');
      expect(step.caption.trim()).not.toBe('');
      const picture = renderToStaticMarkup(<scene.Picture step={index} />);
      expect(picture).not.toMatch(/NaN|undefined/);
      expect(renderToStaticMarkup(<scene.Picture step={index} />)).toBe(picture);
    });
  });

  it('uses no colour literals in the drawings', () => {
    expect(Object.keys(sources)).toHaveLength(scenes.length + 1);
    for (const [path, source] of Object.entries(sources)) {
      expect(source, path).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(/);
    }
  });

  it('gives a lesson the scenes it is the main lesson of, else one that names it', () => {
    const ids = (lesson: string) => scenesForLesson(lesson).map((scene) => scene.id);
    expect(ids('a02')).toEqual(['rerender-wave']);
    expect(ids('a10')).toEqual(['one-id-each', 'ref-handle']);
    expect(ids('i08')).toEqual(['effect-cleanup']);
    expect(ids('b16')).toEqual(['hide-or-remove', 'page-moves']);
    expect(ids('i12')).toEqual(['seven-steps']);
    expect(ids('r06')).toEqual([]);
  });
});

describe('the player', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  const scene = scenes[0];
  const last = scene.steps.length;
  const position = () => screen.getByText(/^Step \d+ of \d+$/).textContent;

  it('starts paused, plays to the end and can play again', () => {
    render(<ScenePlayer scene={scene} />);
    act(() => vi.advanceTimersByTime(60_000));
    expect(position()).toBe(`Step 1 of ${last}`);

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    act(() => vi.advanceTimersByTime(STEP_MS.normal));
    expect(position()).toBe(`Step 2 of ${last}`);
    for (let step = 0; step < last; step += 1) {
      act(() => vi.advanceTimersByTime(STEP_MS.normal));
    }
    expect(position()).toBe(`Step ${last} of ${last}`);
    expect(vi.getTimerCount()).toBe(0);

    fireEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(position()).toBe(`Step 1 of ${last}`);
    act(() => vi.advanceTimersByTime(STEP_MS.normal));
    expect(position()).toBe(`Step 2 of ${last}`);
  });

  it('pauses on a step by hand, and takes the arrow keys', () => {
    render(<ScenePlayer scene={scene} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(position()).toBe(`Step 2 of ${last}`);

    fireEvent.keyDown(screen.getByRole('button', { name: 'Play' }), { key: 'ArrowRight' });
    expect(position()).toBe(`Step 3 of ${last}`);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Play' }), { key: 'ArrowLeft' });
    expect(position()).toBe(`Step 2 of ${last}`);
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Speed' }), { key: 'ArrowRight' });
    expect(position()).toBe(`Step 2 of ${last}`);
  });

  it('keeps the focus on Next at the last step, so the arrow keys go on working', () => {
    render(<ScenePlayer scene={scene} />);
    const next = screen.getByRole('button', { name: 'Next' });
    next.focus();
    for (let step = 0; step < last + 2; step += 1) {
      fireEvent.click(next);
    }
    expect(position()).toBe(`Step ${last} of ${last}`);
    expect(next).toHaveProperty('disabled', false);
    expect(document.activeElement).toBe(next);
    fireEvent.keyDown(next, { key: 'ArrowLeft' });
    expect(position()).toBe(`Step ${last - 1} of ${last}`);
  });

  it('announces captions only while it is not playing', () => {
    const { container } = render(<ScenePlayer scene={scene} />);
    const words = container.querySelector('.scene-words');
    expect(words?.getAttribute('aria-live')).toBe('polite');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(words?.getAttribute('aria-live')).toBe('off');
  });

  it.each(scenes.map((each) => [each.id, each] as const))('draws every step of %s without a console error', (_id, each) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<ScenePlayer scene={each} />);
      each.steps.slice(1).forEach(() => fireEvent.click(screen.getByRole('button', { name: 'Next' })));
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it('leaves no timer behind', () => {
    const view = render(<ScenePlayer scene={scene} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('the pages', () => {
  it('lists every scene with a link', () => {
    render(<ScenesPage lessons={lessons} />);
    for (const scene of scenes) {
      expect(screen.getByRole('link', { name: scene.title }).getAttribute('href')).toBe(`#/visuals/${scene.id}`);
    }
  });

  it('shows a clip that does not play or load by itself, with its text', () => {
    const { container } = render(<ScenePage id="identity" lessons={lessons} />);
    const video = container.querySelector('video');
    expect(video?.hasAttribute('controls')).toBe(true);
    expect(video?.hasAttribute('autoplay')).toBe(false);
    expect(video?.getAttribute('preload')).toBe('none');
    expect(screen.getByText(new RegExp(clips.twins.text.slice(0, 30)))).toBeDefined();
    expect(screen.getByRole('link', { name: /^b02: / })).toBeDefined();
  });

  it('says so when the animation does not exist', () => {
    expect(findScene('nope')).toBeUndefined();
    render(<ScenePage id="nope" lessons={lessons} />);
    expect(screen.getByRole('heading', { name: 'Animation not found' })).toBeDefined();
  });
});
