// Scene: how far a render goes (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { Tone } from '../draw';
import type { PictureProps, Scene } from '../types';

type Node = 'page' | 'header' | 'list' | 'row1' | 'row2' | 'row3';

const PLACES: Record<Node, { x: number; y: number; w: number; label: string; parent?: Node }> = {
  page: { x: 190, y: 30, w: 100, label: 'Page' },
  header: { x: 40, y: 124, w: 110, label: 'Header', parent: 'page' },
  list: { x: 285, y: 124, w: 110, label: 'List', parent: 'page' },
  row1: { x: 190, y: 220, w: 84, label: 'Row 1', parent: 'list' },
  row2: { x: 292, y: 220, w: 84, label: 'Row 2', parent: 'list' },
  row3: { x: 390, y: 220, w: 84, label: 'Row 3', parent: 'list' },
};
const NODES = Object.keys(PLACES) as Node[];
const ROWS: Node[] = ['row1', 'row2', 'row3'];

const STEPS: { rendered: Node[]; skipped?: Node[]; state: Node; memo?: 'same' | 'new' }[] = [
  { rendered: [], state: 'page' },
  { rendered: ['page'], state: 'page' },
  { rendered: ['page', 'header', 'list'], state: 'page' },
  { rendered: NODES, state: 'page' },
  { rendered: ['page', 'header'], skipped: ['list', ...ROWS], state: 'page', memo: 'same' },
  { rendered: NODES, state: 'page', memo: 'new' },
  { rendered: ['list', ...ROWS], state: 'list' },
];

function Picture({ step }: PictureProps) {
  const { rendered, skipped = [], state, memo } = STEPS[step];
  return (
    <Canvas>
      {NODES.map((node) => {
        const { parent, x, y, w } = PLACES[node];
        if (!parent) {
          return null;
        }
        const from = PLACES[parent];
        const lit = rendered.includes(node) && rendered.includes(parent);
        return (
          <Line
            key={node}
            from={[from.x + from.w / 2, from.y + 50]}
            to={[x + w / 2, y]}
            tone={lit ? 'active' : 'dim'}
          />
        );
      })}
      {NODES.map((node) => {
        const { x, y, w, label } = PLACES[node];
        const tone: Tone = rendered.includes(node) ? 'active' : skipped.includes(node) ? 'ok' : 'plain';
        const sub = rendered.includes(node) ? 'renders' : skipped.includes(node) ? 'skipped' : 'quiet';
        return <Box key={node} x={x} y={y} w={w} h={50} label={label} sub={sub} tone={tone} />;
      })}
      <Words x={state === 'page' ? 300 : 404} y={state === 'page' ? 60 : 154} small tone="warn">
        state
      </Words>
      <Words x={404} y={142} small tone="ok" hidden={memo !== 'same'}>
        memo:
      </Words>
      <Words x={404} y={162} small tone="ok" hidden={memo !== 'same'}>
        same
      </Words>
      <Words x={404} y={142} small tone="bad" hidden={memo !== 'new'}>
        memo:
      </Words>
      <Words x={404} y={162} small tone="bad" hidden={memo !== 'new'}>
        new prop
      </Words>
    </Canvas>
  );
}

export const rerenderWaveScene: Scene = {
  id: 'rerender-wave',
  title: 'How far a render goes',
  question: 'Who renders when a parent renders?',
  lessons: ['a02', 'i07', 'o05'],
  clip: 'wave',
  Picture,
  limits:
    'Rendering is calling the function. A component that renders and gives the same result changes nothing in the page. Context can also make a memo component render.',
  steps: [
    { title: 'A quiet tree', caption: 'Page holds some state. Header and List are its children, and List has three rows.' },
    { title: 'State changes', caption: 'setState is called in Page, so React renders Page.' },
    { title: 'The children follow', caption: 'Rendering Page also renders the components it returns. React does not ask whether their props changed.' },
    { title: 'Down to the end', caption: 'The wave goes on to the rows. One change at the top has called six components.' },
    { title: 'memo stops the wave', caption: 'List is wrapped in memo and its props are the same as before. React skips List, and with it all of its rows.' },
    { title: 'A new prop opens the way', caption: 'Page now passes a new object or function to List on each render. memo compares, finds a difference, and the wave goes through.' },
    { title: 'Or move the state down', caption: 'Only List needs this state, so it lives in List. Page and Header are never asked. No memo is needed.' },
  ],
};
