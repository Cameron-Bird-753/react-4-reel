// The pre-rendered clips (docs/architecture/visuals-spec.md section 2), made by
// the scripts in tools/blender. The text says what the clip shows, for anyone
// who cannot or does not want to play it.
import beaconPoster from './clips/beacon.png';
import beaconVideo from './clips/beacon.webm';
import blueprintPoster from './clips/blueprint.png';
import blueprintVideo from './clips/blueprint.webm';
import cleanupPoster from './clips/cleanup.png';
import cleanupVideo from './clips/cleanup.webm';
import eventLoopPoster from './clips/event-loop.png';
import eventLoopVideo from './clips/event-loop.webm';
import rowsPoster from './clips/rows.png';
import rowsVideo from './clips/rows.webm';
import suspensePoster from './clips/suspense.png';
import suspenseVideo from './clips/suspense.webm';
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
  rows: {
    title: 'The flags and the rows',
    video: rowsVideo,
    poster: rowsPoster,
    text: 'The blocks are list rows, Apples and Bread. The flag on a block is the text typed in that row: "ripe" and "sliced". Then Milk comes in at the top. With the index as the key, the flags stay at their places, so "ripe" is now on Milk and "sliced" on Apples. With an id as the key, each flag moves down with its own block. In the page, index keys do not move any row: React keeps the rows with their inputs and only changes the words in them.',
  },
  'event-loop': {
    title: 'One work place, two queues',
    video: eventLoopVideo,
    poster: eventLoopPoster,
    text: 'Balls wait in two tubes: P for promise callbacks, T for timers that are due. The machine works on one ball at a time. Both P balls go first, then one T ball. While that timer runs, it makes a new P ball, and this one goes before the second T ball. The order at the end is P, P, T, P, T. Not in the clip: the code that is already running finishes before all of them, and clicks and drawing the page also need their turn.',
  },
  beacon: {
    title: 'The beacon and its readers',
    video: beaconVideo,
    poster: beaconPoster,
    text: 'The ball at the top is a context provider with the value 1. Its light goes past the dark blocks in between and reaches only the three readers at the bottom, which show 1. Then the value becomes 2 and the ball turns orange. All three readers change to 2, also the one behind the green memo wall: memo does not stop a changed context. The dark blocks do not read the context, so the new value alone does not render them. If their parent renders, they can still render for that reason.',
  },
  suspense: {
    title: 'The gap in the wall',
    video: suspenseVideo,
    poster: suspensePoster,
    text: 'A wall of blocks stands from the start, but one block is missing. An orange frame with the word "loading" holds its place: that is the fallback. The missing block comes from far away. When it is there, the frame leaves and the block goes into the gap. The other blocks never move. This works because the Suspense boundary is only around the one slow block; a boundary around the whole wall would hide all of it. In React the change from fallback to content is one step, not a slow move.',
  },
  cleanup: {
    title: 'The gears that pile up',
    video: cleanupVideo,
    poster: cleanupPoster,
    text: 'Each turning gear is something an effect started, such as a timer. Without a cleanup, each new run of the effect adds a gear and the old ones go on turning: 1, 2, then 3 are running. With a cleanup, the old gear stops and is taken away first, and only then the next one starts, so there is never more than one. Not in the clip: React also calls the cleanup when the component is removed.',
  },
};
