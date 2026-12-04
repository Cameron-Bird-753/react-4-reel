import { beforeEach, expect, it } from 'vitest';
import { labBus } from './bus';

const render = (comp: string, instance: number) => ({ kind: 'render' as const, comp, instance });

beforeEach(() => {
  labBus.clear();
});

it('numbers events with seq and stamps t from the last clear', () => {
  const first = labBus.emit(render('Clock', 1));
  const second = labBus.emit({ kind: 'unmount', comp: 'Clock', instance: 1 });

  expect(first).toBe(1);
  expect(second).toBe(2);
  const events = labBus.getEvents();
  expect(events.map((event) => event.seq)).toEqual([1, 2]);
  expect(events[0].t).toBeGreaterThanOrEqual(0);
  expect(events[1].t).toBeGreaterThanOrEqual(events[0].t);
});

it('amend marks an event as a dev-only re-run', () => {
  const seq = labBus.emit(render('Clock', 1));
  const seqBefore = labBus.getEvents()[0].seq;
  const tBefore = labBus.getEvents()[0].t;

  labBus.amend(seq, { devRerun: true });

  const [event] = labBus.getEvents();
  expect(event.devRerun).toBe(true);
  expect(event.seq).toBe(seqBefore);
  expect(event.t).toBe(tBefore);
});

it('amend ignores an unknown seq', () => {
  labBus.emit(render('Clock', 1));

  expect(() => labBus.amend(99, { devRerun: true })).not.toThrow();
  expect(labBus.getEvents()).toHaveLength(1);
  expect(labBus.getEvents()[0].devRerun).toBeUndefined();
});

it('clear empties the events and restarts seq', () => {
  labBus.emit(render('Clock', 1));
  labBus.emit(render('Clock', 1));

  labBus.clear();

  expect(labBus.getEvents()).toEqual([]);
  expect(labBus.emit(render('Clock', 1))).toBe(1);
  expect(labBus.getEvents()[0].seq).toBe(1);
});

it('notifies subscribers once per microtask batch, never synchronously', async () => {
  const calls: number[] = [];
  const unsubscribe = labBus.subscribe(() => calls.push(labBus.getEvents().length));

  labBus.emit(render('Clock', 1));
  labBus.emit(render('Clock', 2));
  labBus.emit({ kind: 'commit', phase: 'mount' });

  expect(calls).toEqual([]);
  await Promise.resolve();
  expect(calls).toEqual([3]);

  unsubscribe();
  labBus.emit(render('Clock', 1));
  await Promise.resolve();
  expect(calls).toEqual([3]);
});

it('getEvents returns a copy, so callers cannot change the bus', () => {
  labBus.emit(render('Clock', 1));

  labBus.getEvents().push({ seq: 99, t: 0, kind: 'commit', phase: 'mount' });

  expect(labBus.getEvents()).toHaveLength(1);
});
