// The render map's recorder as code for the frame (docs/architecture/
// render-map-spec.md section 5): the same file that the lessons use, read as
// text and compiled here with the TypeScript that is already loaded.
import coreSource from '../lab/renderMapCore.ts?raw';
import { compileOwn } from './compile';
import frameSource from './frameMap.ts?raw';

// Module id in the run script -> CommonJS code.
export type MapSources = Record<'../lab/renderMapCore' | './frameMap', string>;

let loaded: Promise<MapSources | null> | null = null;

// Null when it fails: then the learner's code runs without a map.
export function loadMapSources(): Promise<MapSources | null> {
  loaded ??= Promise.all([compileOwn(coreSource), compileOwn(frameSource)]).then(
    ([core, frame]) => ({ '../lab/renderMapCore': core, './frameMap': frame }),
    () => null,
  );
  return loaded;
}
