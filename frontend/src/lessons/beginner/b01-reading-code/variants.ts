// The two b01 variants in one place: the lesson page and the "Cannot read
// properties of undefined" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './Greeting.good.tsx?raw';
import badSource from './typo-in-key.bad.tsx?raw';
import { Greeting as GoodGreeting } from './Greeting.good';
import { Greeting as BadGreeting } from './typo-in-key.bad';

export const goodGreetingVariant: Variant = {
  id: 'good',
  label: 'reads the saved name',
  kind: 'good',
  Demo: GoodGreeting,
  source: goodSource,
};

export const typoInKeyVariant: Variant = {
  id: 'bad-typo-in-key',
  label: 'typo in the key',
  kind: 'bad',
  Demo: BadGreeting,
  source: badSource,
};

export const b01Variants: Variant[] = [goodGreetingVariant, typoInKeyVariant];
