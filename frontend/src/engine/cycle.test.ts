// Tests for the shared update-cycle model (docs/architecture/usability-spec.md
// section 5.1): the five steps in order, the Timeline mapping for every
// `TraceEvent` kind, and the lesson/concept tables pointing at real ids.
import { expect, it } from 'vitest';
import { CONCEPT_IDS } from '../fieldguide/concepts';
import type { TracePayload } from '../lab/bus';
import { lessons } from '../lessons';
import {
  CONCEPT_CYCLE,
  CYCLE_STEPS,
  LESSON_CYCLE,
  OUTSIDE_CYCLE_TEXT,
  isCycleStepId,
  stepForEvent,
} from './cycle';
import type { CycleStepId } from './cycle';

function event(payload: TracePayload) {
  return { seq: 1, t: 0, ...payload };
}

const who = { comp: 'Clock', instance: 1 };

it('lists the five steps in cycle order with their ids and titles', () => {
  expect(CYCLE_STEPS.map((step) => step.id)).toEqual([
    'trigger',
    'render',
    'commit',
    'paint',
    'effects',
  ]);
  expect(CYCLE_STEPS.map((step) => step.title)).toEqual([
    'Trigger',
    'Render',
    'Commit',
    'Paint',
    'Effects',
  ]);
  for (const step of CYCLE_STEPS) {
    expect(step.plain.length).toBeGreaterThan(0);
    expect(step.technical.length).toBeGreaterThan(0);
    expect(step.timeline.length).toBeGreaterThan(0);
    expect(step.dom.length).toBeGreaterThan(0);
    expect(step.next.length).toBeGreaterThan(0);
  }
});

it('recognises exactly the five step ids', () => {
  expect(isCycleStepId('trigger')).toBe(true);
  expect(isCycleStepId('paint')).toBe(true);
  expect(isCycleStepId('start')).toBe(false);
});

it('says what happens outside the cycle', () => {
  expect(OUTSIDE_CYCLE_TEXT).toMatch(/^Outside the cycle: /);
});

it.each<[string, TracePayload, CycleStepId | null]>([
  ['set-state', { kind: 'set-state', ...who, hook: 1, from: 0, to: 1 }, 'trigger'],
  ['dispatch', { kind: 'dispatch', ...who, hook: 1, action: { type: 'tick' } }, 'trigger'],
  ['render', { kind: 'render', ...who }, 'render'],
  ['commit (mount)', { kind: 'commit', phase: 'mount' }, 'commit'],
  ['commit (update)', { kind: 'commit', phase: 'update' }, 'commit'],
  ['commit (nested-update)', { kind: 'commit', phase: 'nested-update' }, 'commit'],
  ['unmount', { kind: 'unmount', ...who }, 'commit'],
  [
    'layout effect run',
    { kind: 'effect-run', ...who, effect: 1, layout: true, deps: 'mount' },
    'commit',
  ],
  ['layout cleanup', { kind: 'cleanup', ...who, effect: 1, layout: true }, 'commit'],
  [
    'passive effect run',
    { kind: 'effect-run', ...who, effect: 1, layout: false, deps: [0] },
    'effects',
  ],
  ['passive cleanup', { kind: 'cleanup', ...who, effect: 1, layout: false }, 'effects'],
  [
    'resource-start',
    { kind: 'resource-start', id: 1, type: 'timeout', label: 'setTimeout 1000 ms', owner: who },
    null,
  ],
  ['resource-stop', { kind: 'resource-stop', id: 1 }, null],
])('maps %s to its step', (_label, payload, expected) => {
  expect(stepForEvent(event(payload))).toBe(expected);
});

it('maps every lesson-cycle key to a registered lesson and a real step', () => {
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  for (const [lessonId, steps] of Object.entries(LESSON_CYCLE)) {
    expect(lessonIds.has(lessonId), `${lessonId} is a registered lesson`).toBe(true);
    for (const step of steps) {
      expect(isCycleStepId(step), `${lessonId}: ${step} is a step`).toBe(true);
    }
  }
});

it('maps every concept-cycle key to a real concept and a real step', () => {
  for (const [conceptId, steps] of Object.entries(CONCEPT_CYCLE)) {
    expect(CONCEPT_IDS.includes(conceptId as (typeof CONCEPT_IDS)[number])).toBe(true);
    for (const step of steps) {
      expect(isCycleStepId(step), `${conceptId}: ${step} is a step`).toBe(true);
    }
  }
});
