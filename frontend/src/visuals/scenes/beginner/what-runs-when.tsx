// Scene: the order in which the lines of one file run (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const CODE = [
  'import { useState }',
  'function greetingText()',
  'function Greeting()',
  'useState(start)',
  'function load()',
  'return <p> <button>',
];
const lineY = (index: number) => 62 + index * 34;

// Per step: the lines that run, in order; the last one holds the dot.
const RUNS: readonly number[][] = [[0], [2, 3], [5], [4, 1], [4], [2, 3, 5]];

function Picture({ step }: PictureProps) {
  const runs = RUNS[step];
  const at = runs[runs.length - 1];
  return (
    <Canvas>
      <Words x={20} y={26} small tone="dim">the file, top to bottom</Words>
      {CODE.map((code, index) => (
        <Words key={code} x={index < 3 ? 40 : 62} y={lineY(index)} small tone={runs.includes(index) ? 'active' : 'plain'}>{code}</Words>
      ))}
      <Dot x={24} y={lineY(at) - 5} r={6} />

      <Words x={250} y={26} small tone="dim">what React remembers</Words>
      <Box x={250} y={38} w={210} h={74} label="" ghost tone={step === 1 || step === 4 ? 'active' : 'dim'} />
      <Words x={250} y={140} small tone="dim">the page</Words>
      <Box x={250} y={152} w={210} h={112} label="" tone={step === 2 || step === 5 ? 'active' : 'dim'} />
      <Box x={262} y={216} w={110} h={36} label="Load name" hidden={step < 2} tone={step === 3 ? 'active' : 'plain'} />

      {/* The remembered text, and the text on the page. */}
      <Box x={262} y={54} w={186} h={40} label="No name yet" hidden={step < 1 || step >= 4} />
      <Box x={step < 4 ? 62 : 262} y={step < 4 ? 72 : 54} w={186} h={40} label="Hello, Team Lead!" tone={step === 4 ? 'ok' : 'plain'} hidden={step < 4} />
      <Box x={262} y={step < 2 ? 54 : 166} w={186} h={40} label="No name yet" hidden={step < 2 || step === 5} />
      <Box x={262} y={step === 5 ? 166 : 54} w={186} h={40} label="Hello, Team Lead!" tone="ok" hidden={step !== 5} />

      <Line from={[355, 98]} to={[355, 148]} arrow tone="active" hidden={step !== 2 && step !== 5} />
      <Words x={20} y={284} small tone={step === 3 ? 'active' : 'dim'}>
        {['functions are stored, not run', 'React calls Greeting()', 'load() exists, but has not run', 'the click runs load(), then the helper', 'the setter asks React for a new render', 'React calls Greeting() again'][step]}
      </Words>
    </Canvas>
  );
}

export const whatRunsWhenScene: Scene = {
  id: 'what-runs-when',
  title: 'The order of the lines and the order of the work',
  question: 'In what order does the code in this file run?',
  lessons: ['b01'],
  Picture,
  limits: 'The names and texts are shortened. With StrictMode on in development, React calls the component one extra time for each render.',
  steps: [
    { title: 'The file loads', caption: 'The browser goes through the file once, from the top. It brings in useState and it stores the functions. No function of yours has run, so the page is still empty.' },
    { title: 'React calls the component', caption: 'Now React calls Greeting(). Only now do the lines inside it run. useState gives back the start text, and React remembers that text.' },
    { title: 'The return makes the page', caption: 'The return says what the page should show: a text and a button. load() was made on the way, but nobody has called it yet.' },
    { title: 'The user clicks', caption: 'The click runs load(). It calls greetingText(), which stands higher up in the file. So the next line that runs is not always the next line that you read.' },
    { title: 'The setter', caption: 'load() gives the new text to setGreeting. React remembers it for the next render. At this moment the page still shows the old text.' },
    { title: 'React calls it again', caption: 'React runs Greeting() from its first line. This time useState gives the new text, and the page follows. Read from the top down, but ask for each function: who calls it?' },
  ],
};
