// The pre-rendered clips (docs/architecture/visuals-spec.md section 2), made by
// the scripts in tools/blender. The text says what the clip shows, for anyone
// who cannot or does not want to play it.
import blueprintPoster from './clips/blueprint.png';
import blueprintVideo from './clips/blueprint.webm';
import twinsPoster from './clips/twins.png';
import twinsVideo from './clips/twins.webm';
import wavePoster from './clips/wave.png';
import waveVideo from './clips/wave.webm';
import type { ClipId } from './types';

export type Clip = { title: string; video: string; poster: string; text: string };

export const clips: Record<ClipId, Clip> = {
  blueprint: {
    title: 'The blueprint and the tower',
    video: blueprintVideo,
    poster: blueprintPoster,
    text: 'On the left stands a glass blueprint, on the right the solid tower. One block of the blueprint changes colour: that is a render. Then only the same block of the tower is taken out and replaced: that is the commit. The other blocks do not move.',
  },
  wave: {
    title: 'The wave and the glass wall',
    video: waveVideo,
    poster: wavePoster,
    text: 'A light starts at the top ball and runs down to every ball below it: a parent renders and its children render too. The second time, a glass wall stands before one branch. The light stops there and the balls behind it stay dark: memo found the same props. Own state or a changed context would still light them.',
  },
  twins: {
    title: 'Two boxes that look the same',
    video: twinsVideo,
    poster: twinsPoster,
    text: 'Two boxes look exactly the same. They turn round, and on the back they have different numbers, 1 and 2: they are two objects with equal contents. Then two arrows, a and b, point at one single box: two names for the same object.',
  },
};
