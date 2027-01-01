// Scene: two readers of one outside store (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

type Step = {
  store: number;
  // What North and South hold in this render; none = not rendered yet.
  held: [number, number | undefined];
  screen: [number, number];
  notes: [string, string];
  says: string;
  tone: Tone;
  pause?: boolean;
  check?: boolean;
};
const STEPS: Step[] = [
  { store: 12, held: [12, 12], screen: [12, 12], notes: ['', ''], says: 'both the same', tone: 'ok' },
  { store: 13, held: [13, 12], screen: [13, 12], notes: ['own copy', 'own copy, late'], says: 'torn: 13 and 12', tone: 'bad' },
  { store: 13, held: [13, undefined], screen: [12, 12], notes: ['has read 13', 'not yet'], says: 'still the last picture', tone: 'dim', pause: true },
  { store: 14, held: [13, 14], screen: [13, 14], notes: ['has read 13', 'has read 14'], says: 'torn: 13 and 14', tone: 'bad' },
  { store: 14, held: [13, 14], screen: [13, 13], notes: ['13 is old', '14 is right'], says: 'not shown yet', tone: 'dim', check: true },
  { store: 14, held: [14, 14], screen: [14, 14], notes: ['has read 14', 'has read 14'], says: 'both the same', tone: 'ok' },
];
const WIDGETS = [
  { name: 'North', x: 40 },
  { name: 'South', x: 306 },
];

function Picture({ step }: PictureProps) {
  const { store, held, screen, notes, says, tone, pause, check } = STEPS[step];
  const torn = tone === 'bad';
  return (
    <Canvas>
      <Box x={175} y={12} w={130} h={50} label={`Store: ${store}`} sub="outside React" tone="active" />
      <Line from={[195, 64]} to={[110, 104]} arrow tone="active" />
      <Line from={[285, 64]} to={[370, 104]} arrow tone="active" hidden={held[1] === undefined} />
      {WIDGETS.map(({ name, x }, index) => {
        const old = check && held[index] !== store;
        return (
          <g key={name}>
            <Box x={x} y={108} w={134} h={50} label="" tone={old ? 'bad' : 'plain'} />
            <Words x={x + 14} y={138}>
              {name}
            </Words>
            {[12, 13, 14].map((value) => (
              <Box
                key={value}
                x={held[index] === value ? x + 80 : 219}
                y={held[index] === value ? 117 : 20}
                w={42}
                h={32}
                label={String(value)}
                tone={old ? 'bad' : 'active'}
                hidden={held[index] !== value}
              />
            ))}
            <Words x={x + 67} y={178} anchor="middle" small tone={old || (step === 1 && index === 1) ? 'bad' : 'dim'}>
              {notes[index]}
            </Words>
            <Box x={x + 41} y={210} w={52} h={36} label={String(screen[index])} tone={torn ? 'bad' : tone === 'ok' ? 'ok' : 'plain'} />
          </g>
        );
      })}
      <Box x={202} y={117} w={76} h={32} label="pause" tone="warn" hidden={!pause} />
      <Box x={202} y={117} w={76} h={32} label="check" tone="warn" hidden={!check} />
      <Box x={24} y={196} w={432} h={64} label="on the screen" ghost tone="dim" />
      <Words x={240} y={284} anchor="middle" tone={tone}>
        {says}
      </Words>
    </Canvas>
  );
}

export const tearingScene: Scene = {
  id: 'tearing',
  title: 'One store, two numbers',
  question: 'Why do two widgets show different numbers for the same thing?',
  lessons: ['a08'],
  Picture,
  limits:
    'A render can only pause like this inside a transition or other non-urgent work. With useSyncExternalStore, a change of the store itself is always rendered without a pause; that is the price of the fix. React 18 and 19 do the same here.',
  steps: [
    { title: 'One store', caption: 'The number of jobs lives in a store outside React. Two widgets, North and South, show it. Both say 12.' },
    { title: 'Two copies', caption: 'Each widget copies the number into its own state. The store goes to 13. North has copied it, South is late, and the screen shows 13 and 12. This is called tearing.' },
    { title: 'Read it while rendering?', caption: 'Start again at 12, without copies: each widget reads the store while it renders. In a transition React can pause between parts. North has read 13, South has to wait.' },
    { title: 'Changed in the pause', caption: 'In the pause the store goes to 14. South now reads 14. One render holds two numbers, and the screen is torn again.' },
    { title: 'Check before showing', caption: 'Start again with 13 on the screen, now with useSyncExternalStore. A transition for something else renders both widgets, and in its pause the store goes to 14. React looks at the store again before it changes the page: North read 13, so this render is not shown.' },
    { title: 'Once more, in one go', caption: 'React renders again, and this time it does not pause. Both widgets read 14, and the screen shows one truth.' },
  ],
};
