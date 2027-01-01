// Scene: which part of the chain a test looks at (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const CHAIN = ['Add button', 'setItems', 'items', '"1 item"'];
const chainX = (index: number) => 16 + index * 116;

function Picture({ step }: PictureProps) {
  const broken = step >= 3;
  const weakRan = step === 1 || step >= 4;
  const strongRan = step === 2 || step >= 5;
  return (
    <Canvas>
      <Words x={16} y={24} small tone="dim">the feature: a click adds one item</Words>
      {CHAIN.map((part, index) => {
        const bad = broken && index > 0;
        return (
          <g key={part}>
            <Box x={chainX(index)} y={36} w={100} h={42} label={index === 3 && broken ? '"0 items"' : index === 1 && broken ? 'no call' : part}
              tone={bad ? 'bad' : step === 2 ? 'ok' : 'plain'} ghost={broken && index === 1} />
            {index > 0 && <Line from={[chainX(index) - 15, 57]} to={[chainX(index) - 2, 57]} arrow tone={bad ? 'bad' : step === 2 ? 'ok' : 'dim'} />}
          </g>
        );
      })}

      <Words x={16} y={116} small tone={weakRan && step !== 5 ? 'active' : 'dim'} hidden={step < 1}>test 1: is there a box with the test id "cart"?</Words>
      <Box x={16} y={126} w={100} h={34} label="cart box" tone="plain" hidden={step < 1} />
      <Line from={[120, 143]} to={[346, 143]} arrow tone={weakRan ? 'ok' : 'dim'} hidden={step < 1} />
      <Box x={step < 1 ? 16 : 352} y={126} w={112} h={34} label="✓ green" tone={step === 4 ? 'warn' : 'ok'} hidden={!weakRan && step !== 2} />

      <Words x={16} y={200} small tone={strongRan ? 'active' : 'dim'} hidden={step < 2}>test 2: click the button, then read the text</Words>
      <Box x={16} y={210} w={100} h={34} label="click" hidden={step < 2} tone={step === 2 || step === 5 ? 'active' : 'plain'} />
      <Line from={[120, 227]} to={[176, 227]} arrow tone={strongRan ? 'active' : 'dim'} hidden={step < 2} />
      <Box x={182} y={210} w={108} h={34} label={step >= 5 ? '"0 items"' : '"1 item"'} hidden={step < 2 || step === 3 || step === 4} tone={step >= 5 ? 'bad' : 'plain'} />
      <Line from={[294, 227]} to={[346, 227]} arrow tone={strongRan ? (step >= 5 ? 'bad' : 'ok') : 'dim'} hidden={step < 2 || step === 3 || step === 4} />
      <Box x={step < 2 ? 182 : 352} y={210} w={112} h={34} label={step >= 5 ? '✗ red' : '✓ green'} tone={step >= 5 ? 'bad' : 'ok'} hidden={!strongRan} />

      <Words x={16} y={284} small tone={broken ? 'bad' : 'plain'}>
        {['four parts must work together', 'it proves: the box is there', 'it proves: all four parts work', 'one line broken on purpose', 'the feature is broken, the test is green', 'this test sees it'][step]}
      </Words>
    </Canvas>
  );
}

export const whatATestProvesScene: Scene = {
  id: 'what-a-test-proves',
  title: 'What a green test proves',
  question: 'Why are my tests green when the button does not work?',
  lessons: ['r07'],
  Picture,
  limits: 'A good test also proves only what it does: one click on one product. It says nothing about two clicks, a slow server or another product.',
  steps: [
    { title: 'What must work', caption: 'You click "Add". The handler calls setItems, the list of items grows, and the page says "1 item". Each part needs the one before it.' },
    { title: 'A weak test', caption: 'Test 1 looks for a box with the test id "cart". The box is always there, so the test is green. It did not click, and it did not read the number.' },
    { title: 'A strong test', caption: 'Test 2 does what a user does. It clicks the button and then reads "1 item" on the page. For this, all four parts must work.' },
    { title: 'Break it on purpose', caption: 'Take out the call of setItems. Now a click does nothing, and the page stays at "0 items". Which test will tell you?' },
    { title: 'Test 1 is still green', caption: 'The box is still there, and that is all test 1 asks. A user cannot buy anything, and this test does not notice.' },
    { title: 'Test 2 is red', caption: 'It clicks, looks for "1 item" and finds "0 items". So ask of each test: which line can I break, and will it turn red?' },
  ],
};
