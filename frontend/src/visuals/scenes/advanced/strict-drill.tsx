// Scene: what StrictMode does in development (visuals-spec section 1).
import { Box, Canvas, Dot, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

type Tile = { label: string; sub: string; tone?: Tone };
const DRILL: Tile[] = [
  { label: 'render', sub: 'first' },
  { label: 'render', sub: 'again' },
  { label: 'effect', sub: 'on' },
  { label: 'cleanup', sub: 'off' },
  { label: 'effect', sub: 'on again' },
];
const NO_CLEANUP: Tile[] = DRILL.map((tile, index) => (index === 3 ? { label: 'nothing', sub: 'no cleanup', tone: 'bad' } : tile));
const LATER: Tile[] = [
  { label: 'render', sub: 'page opens' },
  { label: 'effect', sub: 'on' },
  { label: 'nothing', sub: 'page closes', tone: 'bad' },
  { label: 'render', sub: 'opens again' },
  { label: 'effect', sub: 'on again' },
];

// `at` is the last tile that has happened; `first`/`second` are the listeners.
const STEPS: { strict: boolean; tiles: Tile[]; at: number; first: boolean; second: boolean; says: string; tone: Tone }[] = [
  { strict: false, tiles: [{ label: 'render', sub: 'once' }, DRILL[2]], at: 1, first: true, second: false, says: '1 listener', tone: 'ok' },
  { strict: true, tiles: DRILL, at: 1, first: false, second: false, says: 'no listener yet', tone: 'dim' },
  { strict: true, tiles: DRILL, at: 2, first: true, second: false, says: '1 listener', tone: 'ok' },
  { strict: true, tiles: DRILL, at: 3, first: false, second: false, says: '0 listeners', tone: 'ok' },
  { strict: true, tiles: DRILL, at: 4, first: false, second: true, says: '1 listener: nothing to notice', tone: 'ok' },
  { strict: true, tiles: NO_CLEANUP, at: 4, first: true, second: true, says: '2 listeners: the drill found a bug', tone: 'bad' },
  { strict: false, tiles: LATER, at: 4, first: true, second: true, says: '2 listeners, for real users too', tone: 'bad' },
];
const tileX = (index: number) => 10 + index * 93;

function Picture({ step }: PictureProps) {
  const { strict, tiles, at, first, second, says, tone } = STEPS[step];
  return (
    <Canvas>
      <Words x={10} y={26} tone={strict ? 'warn' : 'active'}>
        {strict ? 'development, with StrictMode' : 'production'}
      </Words>
      <Dot x={tileX(at) + 44} y={50} tone="warn" />
      {DRILL.map((_, index) => {
        const tile = tiles.at(index);
        const done = index <= at;
        return (
          <Box
            key={index}
            x={tileX(index)}
            y={66}
            w={88}
            h={54}
            label={tile?.label ?? ''}
            sub={tile?.sub ?? ''}
            ghost={!done}
            tone={done ? (tile?.tone ?? (index === at ? 'active' : 'plain')) : 'dim'}
            hidden={!tile}
          />
        );
      })}

      <Box x={60} y={166} w={360} h={84} label="" ghost tone="dim" />
      <Words x={240} y={158} anchor="middle" small tone="dim">
        outside React: who listens to the page
      </Words>
      <Box x={first ? 84 : 200} y={first ? 186 : 72} w={140} h={44} label="listener 1" tone={tone === 'bad' ? 'bad' : 'ok'} hidden={!first} />
      <Box x={second ? 256 : 328} y={second ? 186 : 72} w={140} h={44} label="listener 2" tone={tone === 'bad' ? 'bad' : 'ok'} hidden={!second} />
      <Words x={240} y={280} anchor="middle" tone={tone}>
        {says}
      </Words>
    </Canvas>
  );
}

export const strictDrillScene: Scene = {
  id: 'strict-drill',
  title: 'The fire drill',
  question: 'Why does my effect run twice in development?',
  lessons: ['a11'],
  Picture,
  limits:
    'The extra run of the effects comes when a part is first put in the page; the double render comes with every render. For a thing that should happen once, such as counting a page view, a cleanup is not enough: give the event a fixed id, so that it is counted once. React 19 also runs each ref callback one extra time when a part is first put in the page.',
  steps: [
    { title: 'For your users', caption: 'In production React renders the part once, and the effect runs once. The effect adds a listener outside React.' },
    { title: 'Render twice', caption: 'In development, StrictMode calls the component two times. A pure component gives the same answer both times. If it does more than calculate, you can see it now.' },
    { title: 'Effect on', caption: 'The effect runs and adds its listener, as in production.' },
    { title: 'Effect off', caption: 'At once StrictMode acts as if the part goes away. The cleanup runs and removes the listener.' },
    { title: 'Effect on again', caption: 'The effect runs again and adds a listener. There is one, the same as in production. An effect with a good cleanup passes the drill.' },
    { title: 'A missing cleanup', caption: 'Now the effect makes its handler inside itself and returns no cleanup. Nothing removes listener 1, and the second run adds listener 2. Each event is now handled twice, and you see it on the first day.' },
    { title: 'Why it matters', caption: 'Without StrictMode the bug is only hidden. A user opens the page, leaves, and comes back: two listeners. Do not switch the drill off. Write the cleanup.' },
  ],
};
