// The second set of scenes for the beginner lessons, in lesson order
// (docs/architecture/visuals-spec.md section 1).
import type { Scene } from '../../types';
import { behindReactsBackScene } from './behind-reacts-back';
import { buttonOrDivScene } from './button-or-div';
import { clickBubblesScene } from './click-bubbles';
import { controlledInputScene } from './controlled-input';
import { effectWhenScene } from './effect-when';
import { eventLoopScene } from './event-loop';
import { hideOrRemoveScene } from './hide-or-remove';
import { oneOwnerScene } from './one-owner';
import { propsDownEventsUpScene } from './props-down-events-up';

export const beginnerScenes: readonly Scene[] = [
  eventLoopScene,
  clickBubblesScene,
  propsDownEventsUpScene,
  oneOwnerScene,
  behindReactsBackScene,
  controlledInputScene,
  buttonOrDivScene,
  hideOrRemoveScene,
  effectWhenScene,
];
