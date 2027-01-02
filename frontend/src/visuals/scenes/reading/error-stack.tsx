// Scene: how a stack trace is made and where to start (visuals-spec section 1).
import { Box, Canvas, Dot, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

// Oldest call first, as they happen.
const CALLS = [
  { name: 'dispatchEvent', file: 'react-dom', own: false },
  { name: 'onClick', file: 'cart.js:41', own: true },
  { name: 'renderCart', file: 'cart.js:26', own: true },
  { name: 'totalItems', file: 'cart.js:7', own: true },
];
const OPEN = [2, 4, 4, 4, 4, 4, 4];

function Picture({ step }: PictureProps) {
  const printed = step >= 3;
  const threw = step >= 2;
  const look = step === 3 ? 0 : step === 4 ? 1 : step === 5 ? 2 : step === 6 ? 4 : 0;
  const rowY = (row: number) => 44 + row * 46;
  const tone = (index: number): Tone => {
    if (step === 0) return index === 1 ? 'active' : 'plain';
    if (step === 1) return index === 3 ? 'active' : 'plain';
    if (step === 2) return index === 3 ? 'bad' : 'plain';
    if (step === 4) return index === 3 ? 'active' : 'plain';
    if (step === 5) return index === 2 ? 'active' : 'plain';
    if (step === 6) return index === 0 ? 'dim' : 'plain';
    return 'plain';
  };
  return (
    <Canvas>
      <Words x={20} y={26} small tone="dim" hidden={printed}>the calls that are open now</Words>
      <Words x={130} y={26} small tone="dim" hidden={!printed}>the red text in the Console</Words>
      {CALLS.map((call, index) => (
        <Box
          key={call.name}
          x={printed ? 130 : 20}
          y={index < OPEN[step] ? (printed ? rowY(4 - index) : 228 - index * 46) : 20}
          w={220}
          h={40}
          label={`${call.name} (${call.file})`}
          tone={tone(index)}
          ghost={step === 6 && !call.own}
          hidden={index >= OPEN[step]}
        />
      ))}
      <Box x={printed ? 130 : 20} y={printed ? rowY(0) : 42} w={220} h={40} label="items is not iterable" tone="bad" hidden={!threw} />

      <Words x={256} y={step === 0 ? 206 : 114} small tone="active" hidden={step > 1}>{step === 0 ? 'the newest call is on top' : 'totalItems runs now'}</Words>
      <Words x={256} y={67} small tone="bad" hidden={step !== 2}>an error stops it all</Words>

      <Dot x={112} y={rowY(look) + 20} r={7} hidden={!printed} />
      <Words x={364} y={69} small tone="active" hidden={step !== 3}>what failed</Words>
      <Words x={364} y={115} small tone="active" hidden={step !== 4}>your first line</Words>
      <Words x={364} y={161} small tone="active" hidden={step !== 5}>who called it</Words>
      <Words x={364} y={253} small tone="dim" hidden={step !== 6}>not your file</Words>
      <Words x={20} y={290} small tone={printed ? 'active' : 'dim'}>
        {['the oldest call is at the bottom', 'four calls, each waits for the one above', 'the top call threw the error', '1. read the message', '2. open the first line from your own file', '3. go down: where does the value come from?', '4. leave the library lines alone'][step]}
      </Words>
    </Canvas>
  );
}

export const errorStackScene: Scene = {
  id: 'error-stack',
  title: 'How a stack trace is made',
  question: 'Where do I look in a long red error?',
  lessons: ['r09'],
  Picture,
  limits: 'This error is thrown in your own code, so your file is at the top. When a library throws, its lines come first. Then go down to the first line from your own file. For an error while React renders, the lines below your component are React, not the parent component. The component stack shows the parents, and a wrong prop comes from one of them. In a production build the names are short and a source map is needed.',
  steps: [
    { title: 'A click starts it', caption: 'React hears the click and calls your onClick. React waits until onClick is finished, so both calls are open.' },
    { title: 'Calls pile up', caption: 'onClick calls renderCart, and renderCart calls totalItems. Each new call goes on top. This pile is the call stack.' },
    { title: 'The error', caption: 'totalItems wants to go through items, but items is undefined. It throws an error, and no code of yours catches it.' },
    { title: 'The pile is printed', caption: 'The Console prints the message first and then the pile, with the newest call on top. Start with the message: something was not a list.' },
    { title: 'Your first line', caption: 'Now go down to the first line that names your own file: totalItems, cart.js line 7. Open that line and look at the values there.' },
    { title: 'One line down', caption: 'The line below is the caller. renderCart called totalItems in line 26. Often the error shows at the top, but the wrong value comes from a caller.' },
    { title: 'The rest', caption: 'The lines of React are at the bottom. They only say that a click started all this. The mistake is almost never there.' },
  ],
};
