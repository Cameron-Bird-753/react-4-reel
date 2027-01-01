// Scene: useMemo has one slot (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const STEPS = [
  { asked: "['red']", hit: false, kept: "['red']", value: '12 red rows', note: 'slot was empty' },
  { asked: "['red']", hit: true, kept: "['red']", value: '12 red rows', note: 'the same' },
  { asked: "['blue']", hit: false, kept: "['blue']", value: '7 blue rows', note: 'changed' },
  { asked: "['red']", hit: false, kept: "['red']", value: '12 red rows', note: 'changed again' },
  { asked: "[{ colour: 'red' }]", hit: false, kept: 'another object', value: '12 red rows', note: 'never the same' },
  { asked: "['red']", hit: true, kept: "['red']", value: '12 red rows', note: 'the same' },
];

function Picture({ step }: PictureProps) {
  const { asked, hit, kept, value, note } = STEPS[step];
  const tone = hit ? 'ok' : step === 4 ? 'bad' : 'warn';
  return (
    <Canvas>
      <Words x={96} y={34} anchor="middle" small tone="dim">
        this render asks
      </Words>
      <Box x={12} y={48} w={170} h={48} label={asked} tone="active" />
      <Words x={376} y={34} anchor="middle" small tone="dim">
        the one slot
      </Words>
      <Box x={290} y={48} w={172} h={110} label="" tone={tone} />
      <Words x={376} y={80} anchor="middle">
        {kept}
      </Words>
      <Words x={376} y={130} anchor="middle">
        {value}
      </Words>
      <Line from={[186, 72]} to={[286, 72]} arrow tone={tone} />
      <Words x={236} y={62} anchor="middle" small tone={tone}>
        {hit ? 'hit' : 'miss'}
      </Words>
      <Words x={236} y={92} anchor="middle" small tone={tone}>
        {note}
      </Words>
      <Box x={12} y={196} w={170} h={56} label="Calculate" sub={hit ? 'not needed' : 'runs now'} tone={hit ? 'dim' : 'warn'} ghost={hit} />
      <Line from={[186, 224]} to={[330, 164]} arrow tone="warn" hidden={hit} />
      <Words x={376} y={212} anchor="middle" tone={tone}>
        {hit ? 'work saved' : step === 4 ? 'works every time' : 'work done'}
      </Words>
    </Canvas>
  );
}

export const memoSlotScene: Scene = {
  id: 'memo-slot',
  title: 'One slot, one answer',
  question: 'When does useMemo hit, and when does it always miss?',
  lessons: ['o04', 'a02'],
  Picture,
  limits:
    'React may also empty the slot by itself, for example while you edit the file. Your code must be right when the calculation runs again.',
  steps: [
    { title: 'The first render', caption: 'The slot is empty, so the calculation runs. React keeps the answer together with the dependencies.' },
    { title: 'The same again: a hit', caption: 'The dependency is "red" as before. React gives back the kept answer and does not run the calculation.' },
    { title: 'A change: a miss', caption: 'Now it is "blue". The calculation runs, and the new answer takes the place of the old one.' },
    { title: 'Back to red: a miss again', caption: 'There is only one slot. The answer for "red" is gone, so React has to calculate it again.' },
    { title: 'An object: always a miss', caption: 'The object is written in the component, so it is a new one on each render. The slot never matches. You pay for the memo and get nothing.' },
    { title: 'Use the simple value', caption: 'Put the string itself in the list. The first render fills the slot; after that, equal strings match and it is a hit.' },
  ],
};
