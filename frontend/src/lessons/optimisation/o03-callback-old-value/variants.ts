// The variants of lesson o03 (docs/architecture/lesson-spec.md section 2 and
// docs/architecture/visuals-spec.md section 3).
import type { Variant } from '../../../engine/types';
import { HonestCallbacks } from './Alerts.good';
import goodSource from './Alerts.good.tsx?raw';
import { StuckAtOne } from './empty-deps.bad';
import emptyDepsSource from './empty-deps.bad.tsx?raw';
import { MissingDependency } from './missing-dep.bad';
import missingDepSource from './missing-dep.bad.tsx?raw';

export const goodVariant: Variant = {
  id: 'good',
  label: 'callbacks with honest lists',
  kind: 'good',
  summary: 'Add alert counts up on each press, and Send filter sends what the box says. One callback needs no value from the render, and the other one lists the value it reads.',
  Demo: HonestCallbacks,
  source: goodSource,
  highlights: [
    {
      lines: [25, 25],
      note: 'the updater gets the newest number from React',
    },
    {
      lines: [30, 32],
      note: 'filter is read, so filter is in the list',
    },
  ],
};

export const emptyDepsVariant: Variant = {
  id: 'empty-deps',
  label: 'stuck at one',
  kind: 'bad',
  summary: 'Press Add alert three times: the number goes to 1 and stays there. The callback was made in the first render and works with the 0 of that render each time.',
  Demo: StuckAtOne,
  source: emptyDepsSource,
  highlights: [
    {
      lines: [24, 26],
      note: 'the function reads alerts, but the empty list keeps the function of the first render',
    },
  ],
  prediction: {
    question: 'The callback is setAlerts(alerts + 1) with an empty dependency list. You press the button three times. What is on the screen?',
    choices: [
      '3',
      '1',
      '0',
    ],
    answer: 1,
    explain: 'React keeps the function of the first render. In that render alerts is 0, so each press sets 0 + 1.',
  },
};

export const missingDepVariant: Variant = {
  id: 'missing-dep',
  label: 'one value is missing',
  kind: 'bad',
  summary: 'Type "queue" and press Send filter: an empty filter is sent. Press Add alert and send again: now it is right. The callback is made again only when the number of alerts changes.',
  Demo: MissingDependency,
  source: missingDepSource,
  highlights: [
    {
      lines: [30, 32],
      note: 'two values are read and only one is listed',
    },
  ],
};

export const o03Variants: Variant[] = [goodVariant, emptyDepsVariant, missingDepVariant];
