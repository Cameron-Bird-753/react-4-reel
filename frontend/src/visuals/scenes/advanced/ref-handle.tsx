// Scene: a ref that gives a button, not the insides (visuals-spec section 1).
import { Bar, Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const POINTS = [4, 7, 3, 9, 10, 10];
const STEPS = [
  { points: 5, handle: false },
  { points: 5, handle: false },
  { points: 6, handle: false },
  { points: 6, handle: true },
  { points: 4, handle: true },
];

function Picture({ step }: PictureProps) {
  const { points, handle } = STEPS[step];
  const byHand = step === 1;
  const over = step === 2;
  const called = step === 4;
  return (
    <Canvas>
      <Box x={16} y={20} w={160} h={48} label="Parent" tone={byHand || called ? 'active' : 'plain'} />
      <Line from={[96, 72]} to={[96, 104]} arrow />
      <Box x={16} y={108} w={160} h={50} label="ref" sub={handle ? 'holds: { reset }' : 'holds: the node'} tone={handle ? 'ok' : 'warn'} />

      <Box x={250} y={14} w={214} h={212} label="" tone="dim" />
      <Words x={357} y={36} anchor="middle" small tone="dim">
        Chart
      </Words>
      <Box x={268} y={46} w={178} h={38} label={`Chart: ${points} points`} tone={over || called ? 'ok' : 'plain'} hidden={byHand} />
      <Box x={byHand ? 268 : 16} y={byHand ? 46 : 20} w={178} h={38} label="Chart: reset" tone="bad" hidden={!byHand} />
      {POINTS.map((value, index) => (
        <Bar key={index} x={268} y={98 + index * 20} h={12} w={index < points ? value * 17 : 0} tone="active" />
      ))}

      <Line from={[180, 126]} to={[264, 72]} arrow tone="warn" hidden={handle} />
      <Line from={[180, 140]} to={[264, 246]} arrow tone="ok" hidden={!handle} />
      <Box x={268} y={238} w={100} h={38} label="reset()" tone={called ? 'active' : 'ok'} hidden={!handle} />
      <Line from={[388, 256]} to={[388, 230]} arrow tone="ok" hidden={!called} />
      <Words x={400} y={256} small tone="ok" hidden={!called}>
        state
      </Words>

      <Words x={16} y={200} tone="bad" hidden={!byHand}>
        written by hand
      </Words>
      <Words x={16} y={200} tone="ok" hidden={!over}>
        React writes its
      </Words>
      <Words x={16} y={222} tone="ok" hidden={!over}>
        own text again
      </Words>
      <Words x={16} y={222} small tone="bad" hidden={!byHand}>
        still 5 points below it
      </Words>
      <Words x={16} y={200} tone="ok" hidden={!called}>
        text and bars
      </Words>
      <Words x={16} y={222} tone="ok" hidden={!called}>
        agree
      </Words>
    </Canvas>
  );
}

export const refHandleScene: Scene = {
  id: 'ref-handle',
  title: 'Give a button, not the insides',
  question: 'What should a parent get when it holds a ref to my component?',
  lessons: ['a10'],
  Picture,
  limits:
    'In React 19 the component gets ref as a normal prop. In React 18 it has to be wrapped in forwardRef. Most of the time props are enough, and no ref is needed. A ref to a node is fine for focus, scrolling and measuring.',
  steps: [
    { title: 'The ref holds the node', caption: 'Chart has five points. It gives its DOM node to the parent through a ref, so the parent can reach everything inside.' },
    { title: 'The parent writes', caption: 'The parent wants a reset and writes "Chart: reset" into the heading by hand. But the five points are still there: only the words changed.' },
    { title: 'Chart renders again', caption: 'A point is added, and the text that Chart asks for changes from 5 to 6. React writes it into the heading, and the words of the parent are gone.' },
    { title: 'Give a handle', caption: 'With useImperativeHandle, Chart decides what the ref holds: an object with one function, reset. The parent cannot reach the inside any more.' },
    { title: 'The parent calls reset', caption: 'Chart sets its own state back to the first four points and renders. React draws the heading and the bars from that state, so they agree.' },
  ],
};
