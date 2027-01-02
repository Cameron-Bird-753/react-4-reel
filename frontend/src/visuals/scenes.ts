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
import { readingScenes } from './scenes/reading';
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
  ...readingScenes,
];

export function findScene(id: string): Scene | undefined {
  return scenes.find((scene) => scene.id === id);
}

// The scenes a lesson page shows: all that it is the main lesson of, else the
// first scene that names it.
export function scenesForLesson(lessonId: string): readonly Scene[] {
  const own = scenes.filter((scene) => scene.lessons[0] === lessonId);
  return own.length > 0 ? own : scenes.filter((scene) => scene.lessons.includes(lessonId)).slice(0, 1);
}
