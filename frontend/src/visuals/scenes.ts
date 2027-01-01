// The scene registry, in the order the Visuals page shows the cards: first how
// React works, then performance (docs/architecture/visuals-spec.md section 1).
import { batchingScene } from './scenes/batching';
import { callbackNothingScene } from './scenes/callback-nothing';
import { childrenFromAboveScene } from './scenes/children-from-above';
import { effectCleanupScene } from './scenes/effect-cleanup';
import { identityScene } from './scenes/identity';
import { keysScene } from './scenes/keys';
import { memoCostScene } from './scenes/memo-cost';
import { memoSlotScene } from './scenes/memo-slot';
import { raceScene } from './scenes/race';
import { renderCommitScene } from './scenes/render-commit';
import { rerenderWaveScene } from './scenes/rerender-wave';
import { snapshotScene } from './scenes/snapshot';
import { staleClosureScene } from './scenes/stale-closure';
import { transitionLanesScene } from './scenes/transition-lanes';
import { windowingScene } from './scenes/windowing';
import { advancedScenes } from './scenes/advanced';
import { beginnerScenes } from './scenes/beginner';
import { intermediateScenes } from './scenes/intermediate';
import type { Scene } from './types';

export const scenes: readonly Scene[] = [
  renderCommitScene,
  snapshotScene,
  batchingScene,
  keysScene,
  effectCleanupScene,
  raceScene,
  identityScene,
  rerenderWaveScene,
  childrenFromAboveScene,
  memoCostScene,
  callbackNothingScene,
  staleClosureScene,
  memoSlotScene,
  transitionLanesScene,
  windowingScene,
  ...beginnerScenes,
  ...intermediateScenes,
  ...advancedScenes,
];

export function findScene(id: string): Scene | undefined {
  return scenes.find((scene) => scene.id === id);
}

// The scene a lesson page shows: the one it is the main lesson of, else the
// first scene that names it.
export function sceneForLesson(lessonId: string): Scene | undefined {
  return (
    scenes.find((scene) => scene.lessons[0] === lessonId) ??
    scenes.find((scene) => scene.lessons.includes(lessonId))
  );
}
