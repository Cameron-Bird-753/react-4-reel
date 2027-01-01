// The second set of scenes for the advanced lessons, in lesson order
// (docs/architecture/visuals-spec.md section 1).
import type { Scene } from '../../types';
import { compilerCacheScene } from './compiler-cache';
import { oneIdEachScene } from './one-id-each';
import { optimisticSaveScene } from './optimistic-save';
import { portalTwoTreesScene } from './portal-two-trees';
import { refHandleScene } from './ref-handle';
import { sameOrNewScene } from './same-or-new';
import { strictDrillScene } from './strict-drill';
import { suspenseBoundaryScene } from './suspense-boundary';
import { tearingScene } from './tearing';

export const advancedScenes: readonly Scene[] = [
  sameOrNewScene,
  compilerCacheScene,
  suspenseBoundaryScene,
  optimisticSaveScene,
  tearingScene,
  portalTwoTreesScene,
  oneIdEachScene,
  refHandleScene,
  strictDrillScene,
];
