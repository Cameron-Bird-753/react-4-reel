import { beforeEach, expect, it } from 'vitest';
import { labValues } from './values';

beforeEach(() => {
  labValues.clear();
});

it('numbers instances per component name in mount order', () => {
  expect(labValues.registerInstance('Clock')).toEqual({ comp: 'Clock', instance: 1 });
  expect(labValues.registerInstance('Counter')).toEqual({ comp: 'Counter', instance: 1 });
  expect(labValues.registerInstance('Clock')).toEqual({ comp: 'Clock', instance: 2 });
});

it('records the hooks of the latest render and the mounted flag', () => {
  const clock = labValues.registerInstance('Clock');

  labValues.beginRender(clock);
  labValues.setHook(clock, 1, 'state', 0);
  labValues.setHook(clock, 2, 'memo', 'derived');

  let [instance] = labValues.getSnapshot().instances;
  expect(instance).toEqual({
    comp: 'Clock',
    instance: 1,
    mounted: true,
    hooks: [
      { hook: 1, kind: 'state', value: 0 },
      { hook: 2, kind: 'memo', value: 'derived' },
    ],
  });

  labValues.setMounted(clock, false);
  [instance] = labValues.getSnapshot().instances;
  expect(instance.mounted).toBe(false);
  expect(labValues.isMounted(clock)).toBe(false);
});

it('replaces a hook value on the next render instead of appending it', () => {
  const clock = labValues.registerInstance('Clock');
  labValues.beginRender(clock);
  labValues.setHook(clock, 1, 'state', 0);

  labValues.beginRender(clock);
  labValues.setHook(clock, 1, 'state', 3);

  const [instance] = labValues.getSnapshot().instances;
  expect(instance.hooks).toEqual([{ hook: 1, kind: 'state', value: 3 }]);
});

it('keeps the snapshot identity until something changes', async () => {
  const clock = labValues.registerInstance('Clock');
  const before = labValues.getSnapshot();

  expect(labValues.getSnapshot()).toBe(before);

  labValues.beginRender(clock);
  const afterRender = labValues.getSnapshot();
  expect(afterRender).not.toBe(before);
  expect(labValues.getSnapshot()).toBe(afterRender);

  await Promise.resolve();
  expect(labValues.getSnapshot()).toBe(afterRender);
});

it('tracks demoMounted in the snapshot and through the getter', () => {
  labValues.setDemoMounted(true);

  expect(labValues.isDemoMounted()).toBe(true);
  expect(labValues.getSnapshot().demoMounted).toBe(true);

  labValues.setDemoMounted(false);
  expect(labValues.getSnapshot().demoMounted).toBe(false);
});

it('notifies subscribers once per microtask batch', async () => {
  const clock = labValues.registerInstance('Clock');
  let calls = 0;
  const unsubscribe = labValues.subscribe(() => {
    calls += 1;
  });

  labValues.beginRender(clock);
  labValues.setHook(clock, 1, 'state', 0);
  labValues.setMounted(clock, false);

  expect(calls).toBe(0);
  await Promise.resolve();
  expect(calls).toBe(1);

  unsubscribe();
  labValues.setDemoMounted(true);
  await Promise.resolve();
  expect(calls).toBe(1);
});

it('clear resets the instances and starts instance numbers again', () => {
  labValues.registerInstance('Clock');
  labValues.setDemoMounted(true);

  labValues.clear();

  expect(labValues.getSnapshot()).toEqual({ instances: [], demoMounted: false });
  expect(labValues.registerInstance('Clock')).toEqual({ comp: 'Clock', instance: 1 });
});
