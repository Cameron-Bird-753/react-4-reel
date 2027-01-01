// Scene: when memo buys nothing (visuals-spec section 1).
import { Bar, Canvas, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

// Lengths are examples and not to scale; the scene says so.
const STEPS = [
  { what: 'a small label', compare: 0, render: 16, memo: false, result: 'almost free already' },
  { what: 'a small label', compare: 5, render: 0, memo: true, result: 'saved: nearly nothing' },
  { what: 'a small label', compare: 5, render: 16, memo: true, result: 'props differ: both are done' },
  { what: 'a slow chart', compare: 0, render: 330, memo: false, result: 'this is what people feel' },
  { what: 'a slow chart', compare: 5, render: 0, memo: true, result: 'saved: the whole bar' },
  { what: 'a slow chart', compare: 5, render: 330, memo: true, result: 'props differ: saved nothing' },
];

function Picture({ step }: PictureProps) {
  const { what, compare, render, memo, result } = STEPS[step];
  const saved = memo && render === 0;
  return (
    <Canvas>
      <Words x={20} y={36}>
        {`${what}, ${memo ? 'with memo' : 'without memo'}`}
      </Words>
      <Words x={20} y={94} small tone="dim">
        compare
      </Words>
      <Bar x={110} y={78} w={compare} h={26} tone="warn" hidden={compare === 0} />
      <Words x={124} y={97} small tone="warn" hidden={compare === 0}>
        tiny
      </Words>
      <Words x={20} y={154} small tone="dim">
        render
      </Words>
      <Bar x={110} y={138} w={Math.max(render, 1)} h={26} tone={render > 100 ? 'bad' : 'active'} hidden={render === 0} />
      <Words x={110} y={157} small tone="ok" hidden={!saved}>
        skipped
      </Words>
      <Words x={240} y={226} anchor="middle" tone={step === 4 ? 'ok' : step === 3 || step === 5 ? 'bad' : 'plain'}>
        {result}
      </Words>
      <Words x={460} y={284} anchor="end" small tone="dim">
        examples, not to scale
      </Words>
    </Canvas>
  );
}

export const memoCostScene: Scene = {
  id: 'memo-cost',
  title: 'What memo can save',
  question: 'When does memo buy nothing?',
  lessons: ['o01', 'a03'],
  Picture,
  limits:
    'The bars are examples. The comparison is never what makes a page slow; the real price of needless memo is harder code and the belief that the page is now fast.',
  steps: [
    { title: 'A small label', caption: 'Rendering a little text takes almost no time. There is nothing here to save.' },
    { title: 'The label with memo', caption: 'React compares the props and skips the label. It saved a very short bar. Nobody can notice that.' },
    { title: 'And when the props differ', caption: 'React compares, and then renders as well. That is a little more work than before, and more code to read.' },
    { title: 'A slow chart', caption: 'This component really works: it is slow each time its parent renders. This is the bar that people feel.' },
    { title: 'The chart with memo', caption: 'The props are the same, so the whole long bar is gone. One memo in the right place helps more than fifty in the wrong one.' },
    { title: 'One new prop spoils it', caption: 'If the chart gets a new object or function each time, memo finds a difference and the long bar is back.' },
  ],
};
