// Scene: the seven-step method on one small bug (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const NAMES = ['Describe', 'Find the place', 'Find the owner', 'Look at the value', 'Check the order', 'Change one thing', 'Prevent it'];
const PATH = ['click', "find('jamm')", 'read price', 'set total'];

// Where you look at each step: a dot beside that part.
const LOOK: readonly (readonly [number, number])[] = [[20, 206], [20, 147], [206, 237], [206, 191], [206, 191], [206, 145], [336, 237]];

function Picture({ step }: PictureProps) {
  const fixed = step >= 5;
  const path = fixed ? PATH.map((part) => part.replace('jamm', 'jam')) : PATH;
  const tone = (index: number): Tone => {
    if (step < 2) return 'dim';
    if (fixed) return index === 1 && step === 5 ? 'active' : 'ok';
    if (step === 2) return 'active';
    if (step === 3) return index === 2 ? 'active' : 'plain';
    return ['ok', 'ok', 'bad', 'dim'][index] as Tone;
  };
  return (
    <Canvas>
      {NAMES.map((name, index) => (
        <Box key={name} x={22 + index * 64} y={12} w={52} h={30} label={index < step ? '✓' : String(index + 1)} tone={index === step ? 'active' : index < step ? 'ok' : 'dim'} />
      ))}

      <Words x={20} y={72} small tone="dim">the page</Words>
      <Box x={20} y={82} w={136} h={182} label="" tone="dim" />
      <Box x={32} y={92} w={112} h={32} label="Add Jam" />
      <Box x={32} y={130} w={112} h={34} label={fixed ? 'Total 9.00' : 'Total 7.00'} tone={fixed ? 'ok' : step === 1 ? 'active' : 'plain'} />
      <Words x={88} y={200} small anchor="middle" tone="ok" hidden={step > 4}>expected 9.00</Words>
      <Words x={88} y={222} small anchor="middle" tone="bad" hidden={step > 4}>actual 7.00</Words>
      <Words x={88} y={212} small anchor="middle" tone="ok" hidden={!fixed}>as expected</Words>

      <Words x={206} y={72} small tone="dim">the code behind it</Words>
      {path.map((part, index) => (
        <g key={PATH[index]}>
          <Box x={206} y={82 + index * 46} w={118} h={34} label={part} tone={tone(index)} ghost={step === 4 && index === 3} />
          {index > 0 && <Line from={[265, 70 + index * 46]} to={[265, 80 + index * 46]} arrow tone={tone(index)} />}
        </g>
      ))}
      <Words x={336} y={242} small tone="active" hidden={step !== 2}>makes the total</Words>
      <Words x={336} y={196} small tone="bad" hidden={step !== 3}>no such item</Words>
      <Words x={336} y={196} small tone="bad" hidden={step !== 4}>error: stops here</Words>
      <Words x={336} y={242} small tone="dim" hidden={step !== 4}>never runs</Words>
      <Words x={336} y={150} small tone="ok" hidden={!fixed}>{"'jamm' is now 'jam'"}</Words>
      <Box x={336} y={214} w={126} h={46} label="a test" sub="Jam gives 9.00" tone="ok" hidden={step !== 6} />

      <Words x={240} y={290} anchor="middle" tone="active">{`${step + 1}. ${NAMES[step]}`}</Words>
      <Dot x={LOOK[step][0]} y={LOOK[step][1]} r={7} />
    </Canvas>
  );
}

export const sevenStepsScene: Scene = {
  id: 'seven-steps',
  title: 'Seven steps to a bug',
  question: 'How do I find a bug without guessing?',
  lessons: ['b06', 'b20', 'i12', 'a12'],
  Picture,
  limits: 'A real search is not always a straight line. When your idea in step 6 is wrong, undo the change and go back to step 4 or 5.',
  steps: [
    { title: 'Describe', caption: 'Say what should happen and what does happen. You click "Add Jam". The total should be 9.00, but it stays at 7.00.' },
    { title: 'Find the place', caption: 'Which part of the page is wrong? Only the line with the total. The button is there and you can click it.' },
    { title: 'Find the owner', caption: 'Which code makes this value? A click finds an item, reads its price and then sets the total. Now you have four small places to look at, not the whole app.' },
    { title: 'Look at the value', caption: 'Stop the code there, or log the value. The item is undefined: no item has the id "jamm".' },
    { title: 'Check the order', caption: 'What ran, and what did not? Reading a price from undefined throws an error. So the last part never ran, and the total stayed old.' },
    { title: 'Change one thing', caption: 'Your idea: the id has a typing mistake. Change only that, and click again. The total is 9.00, so the idea was right.' },
    { title: 'Prevent it', caption: 'Write a test that adds Jam and reads the total. If the mistake comes back, the test tells you before a user does.' },
  ],
};
