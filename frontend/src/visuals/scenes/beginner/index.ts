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
import { listPipelineScene } from './list-pipeline';
import { oneValueScene } from './one-value';
import { pageMovesScene } from './page-moves';
import { propsDownEventsUpScene } from './props-down-events-up';
import { sevenStepsScene } from './seven-steps';
import { whatRunsWhenScene } from './what-runs-when';

export const beginnerScenes: readonly Scene[] = [
  whatRunsWhenScene,
  listPipelineScene,
  eventLoopScene,
  clickBubblesScene,
  sevenStepsScene,
  propsDownEventsUpScene,
  oneValueScene,
  behindReactsBackScene,
  controlledInputScene,
  buttonOrDivScene,
  hideOrRemoveScene,
  pageMovesScene,
  effectWhenScene,
];
