// Scenes for the reading track, in lesson order
// (docs/architecture/visuals-spec.md section 1).
import type { Scene } from '../../types';
import { errorStackScene } from './error-stack';
import { labelAndBoxScene } from './label-and-box';
import { readADiffScene } from './read-a-diff';
import { readTopDownScene } from './read-top-down';
import { textOrMarkupScene } from './text-or-markup';
import { whatATestProvesScene } from './what-a-test-proves';
import { whichFileScene } from './which-file';

export const readingScenes: readonly Scene[] = [
  whichFileScene,
  readTopDownScene,
  labelAndBoxScene,
  textOrMarkupScene,
  whatATestProvesScene,
  readADiffScene,
  errorStackScene,
];
