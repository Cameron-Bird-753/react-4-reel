// The three a08 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m16-spec.md section a08): the Good live
// metrics store read by every widget with useSyncExternalStore; the Bad
// effect-copy variant where each widget keeps its own copy and a burst tears
// the commit; and the Bad snapshot variant whose getSnapshot returns a new
// object on every call. The highlights mark the lines the lesson text asks the
// learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './MetricsStore.good.tsx?raw';
import effectCopySource from './effect-copy-of-store.bad.tsx?raw';
import snapshotSource from './snapshot-new-object.bad.tsx?raw';
import { MetricsStoreDemo } from './MetricsStore.good';
import { EffectCopyOfStore } from './effect-copy-of-store.bad';
import { SnapshotNewObject } from './snapshot-new-object.bad';

export const goodMetricsVariant: Variant = {
  id: 'good',
  label: 'one store, every widget in step',
  kind: 'good',
  summary:
    'Both widgets read one tiny store through useSyncExternalStore. Press the burst button and every commit still shows the same number in both widgets, because React re-reads the store before it commits.',
  Demo: MetricsStoreDemo,
  source: goodSource,
  highlights: [
    {
      lines: [31, 36],
      note: 'the widget reads the store with useSyncExternalStore and reports the number it displayed',
    },
    {
      lines: [46, 53],
      note: 'one store per mount; the effect owns the fake-socket subscription and closes it on unmount',
    },
    {
      lines: [64, 73],
      note: 'the burst button publishes several updates quickly, which is what makes tearing visible in a copy',
    },
  ],
};

export const effectCopyVariant: Variant = {
  id: 'effect-copy-of-store',
  label: 'every widget keeps its own copy',
  kind: 'bad',
  summary:
    'Each widget copies the store into its own state in an effect. The copies are written after the commit and at different times, so a fast burst leaves one commit showing two different numbers: two values of one store in one UI.',
  Demo: EffectCopyOfStore,
  source: effectCopySource,
  highlights: [
    {
      lines: [33, 58],
      note: 'the copy: the store value moves into this widget’s own state inside an effect, after the commit',
    },
    {
      lines: [45, 49],
      note: 'the south widget’s copy waits for its slow chart, so its copy lands later than the north widget’s',
    },
    {
      lines: [118, 123],
      note: 'one widget copies at once, the other 80 ms later: the commit log catches the moment they disagree',
    },
  ],
};

export const snapshotNewObjectVariant: Variant = {
  id: 'snapshot-new-object',
  label: 'a snapshot that is a new object every time',
  kind: 'bad',
  summary:
    'getSnapshot builds a fresh object on every call, so React cannot tell “nothing changed” from “the store moved”. It warns in the Console and re-renders over and over; the demo guard stops the loop after 50 checks.',
  Demo: SnapshotNewObject,
  source: snapshotSource,
  highlights: [
    {
      lines: [30, 38],
      note: 'getSnapshot returns a new object each call; the guard ends the loop once the checks pass 50',
    },
    {
      lines: [51, 56],
      note: 'the wrong result on screen: the guard message after the endless re-render',
    },
  ],
};

export const a08Variants: Variant[] = [
  goodMetricsVariant,
  effectCopyVariant,
  snapshotNewObjectVariant,
];
