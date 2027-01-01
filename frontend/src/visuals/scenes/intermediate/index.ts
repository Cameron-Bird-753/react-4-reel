// The second set of scenes for the intermediate lessons, in lesson order
// (docs/architecture/visuals-spec.md section 1).
import type { Scene } from '../../types';
import { beforePaintScene } from './before-paint';
import { contextJumpScene } from './context-jump';
import { contextReadersScene } from './context-readers';
import { derivedValueScene } from './derived-value';
import { errorClimbScene } from './error-climb';
import { oneOwnerScene } from './one-owner';
import { reducerMachineScene } from './reducer-machine';
import { refBoxScene } from './ref-box';
import { subscribeListenScene } from './subscribe-listen';

export const intermediateScenes: readonly Scene[] = [
  oneOwnerScene,
  derivedValueScene,
  refBoxScene,
  reducerMachineScene,
  contextJumpScene,
  contextReadersScene,
  subscribeListenScene,
  errorClimbScene,
  beforePaintScene,
];
