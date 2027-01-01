// Scene: a ref remembers, state also renders (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const STEPS = [
  { kind: 'ref', value: '0', screen: 0, render: 1, clicks: 0, drawn: false },
  { kind: 'ref', value: '1', screen: 0, render: 1, clicks: 1, drawn: false },
  { kind: 'ref', value: '2', screen: 0, render: 1, clicks: 2, drawn: false },
  { kind: 'ref', value: '2', screen: 2, render: 2, clicks: 2, drawn: true },
  { kind: 'state', value: '0', screen: 0, render: 1, clicks: 0, drawn: false },
  { kind: 'state', value: '1', screen: 1, render: 2, clicks: 1, drawn: true },
  { kind: 'dom', value: '', screen: 0, render: 1, clicks: 0, drawn: false },
];

function Picture({ step }: PictureProps) {
  const { kind, value, screen, render, clicks, drawn } = STEPS[step];
  const dom = kind === 'dom';
  const state = kind === 'state';
  const late = step === 1 || step === 2;
  return (
    <Canvas>
      <Words x={83} y={60} anchor="middle" tone={state ? 'ok' : 'warn'}>
        {state ? 'state' : 'ref.current'}
      </Words>
      <Box x={20} y={74} w={126} h={84} label={value} tone={state ? 'ok' : 'warn'} />

      <Box x={188} y={84} w={104} h={64} label={dom ? 'Form' : 'Counter'} sub={`render ${render}`} tone={drawn ? 'active' : 'plain'} />
      <Words x={240} y={60} anchor="middle" small tone="active" hidden={!drawn}>
        {step === 3 ? 'for another reason' : 'asked by setCount'}
      </Words>
      <Line from={[150, 116]} to={[184, 116]} arrow tone="active" hidden={!drawn} />
      <Words x={240} y={178} anchor="middle" small tone="bad" hidden={!late}>
        no render
      </Words>
      <Line from={[296, 116]} to={[330, 116]} arrow tone={drawn ? 'active' : 'dim'} />

      <Words x={397} y={60} anchor="middle" small tone="dim">
        on the page
      </Words>
      <Box x={334} y={74} w={126} h={84} label={dom ? '' : `Clicks: ${screen}`} tone={late ? 'bad' : 'plain'} />

      {[0, 1].map((click) => (
        <Box
          key={click}
          x={clicks > click ? 20 + click * 76 : 360}
          y={clicks > click ? 206 : 166}
          w={68}
          h={34}
          label="click"
          tone="active"
          hidden={clicks <= click}
        />
      ))}
      <Line from={[83, 202]} to={[83, 164]} arrow tone="active" hidden={clicks === 0 || step === 3} />

      <Box x={347} y={98} w={100} h={36} label="input" tone="active" hidden={!dom} />
      <Box x={dom ? 33 : 347} y={98} w={100} h={36} label="the input" ghost tone="warn" hidden={!dom} />
      <Line from={[334, 190]} to={[83, 190]} tone="warn" hidden={!dom} />
      <Line from={[397, 190]} to={[397, 138]} tone="warn" arrow hidden={!dom} />
      <Line from={[83, 190]} to={[83, 162]} tone="warn" hidden={!dom} />
      <Line from={[334, 190]} to={[397, 190]} tone="warn" hidden={!dom} />
      <Words x={240} y={216} anchor="middle" small tone="warn" hidden={!dom}>
        points at the real element
      </Words>

      <Words x={240} y={278} anchor="middle" tone="bad" hidden={!late}>
        {`the ref says ${value}, the page says 0`}
      </Words>
      <Words x={240} y={278} anchor="middle" tone="ok" hidden={step !== 5}>
        state and page agree
      </Words>
    </Canvas>
  );
}

export const refBoxScene: Scene = {
  id: 'ref-box',
  title: 'A box that React does not watch',
  question: 'Why does the page stay at 0 when my ref changes?',
  lessons: ['i04'],
  Picture,
  limits:
    'Do not read or write ref.current during render: the result depends on when React happens to render. Use it in event handlers and effects. React sets a ref to null again when its element is removed.',
  steps: [
    { title: 'A ref is a box', caption: 'useRef(0) gives the component a box with 0 in it. React keeps the same box for every render. This Counter shows what is inside.' },
    { title: 'A click', caption: 'The click handler puts 1 in the box. React does not watch the box, so Counter does not render. The page still says 0.' },
    { title: 'And another', caption: 'The box remembers: it now holds 2. Nothing is lost, but nobody asked for a new picture of the page.' },
    { title: 'Later, by luck', caption: 'Something else makes Counter render. Only now does it read the box, and the page jumps from 0 to 2. Do not build on that.' },
    { title: 'Now with state', caption: 'Start again. This time the count is in state. It also stays between renders.' },
    { title: 'State asks for a render', caption: 'A click calls setCount. React stores 1 and renders Counter again, so the page says 1. What the page shows belongs in state.' },
    { title: 'What a ref is good for', caption: 'With ref={inputRef}, React puts the real input in the box after it is on the page. In the first render the box is still null. Later a handler can focus it.' },
  ],
};
