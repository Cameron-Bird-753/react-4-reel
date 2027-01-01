// Scene: measuring before or after the paint (visuals-spec section 1).
import { Bar, Box, Canvas, Dot, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const PHASES = ['write page', 'layout effect', 'paint', 'effect'];
type Place = 'above' | 'below' | 'none';

const STEPS: { layout: boolean; phase: number; page: Place; screen: Place }[] = [
  { layout: false, phase: 0, page: 'above', screen: 'none' },
  { layout: false, phase: 2, page: 'above', screen: 'above' },
  { layout: false, phase: 3, page: 'below', screen: 'above' },
  { layout: false, phase: 2, page: 'below', screen: 'below' },
  { layout: true, phase: 0, page: 'above', screen: 'none' },
  { layout: true, phase: 1, page: 'below', screen: 'none' },
  { layout: true, phase: 2, page: 'below', screen: 'below' },
  { layout: true, phase: 1, page: 'above', screen: 'none' },
];

const tipY = (place: Place) => (place === 'above' ? 104 : 184);

function Picture({ step }: PictureProps) {
  const { layout, phase, page, screen } = STEPS[step];
  const heavy = step === 7;
  // A tooltip that is not on the screen yet waits where it will appear.
  const screenY = screen === 'none' && !layout ? tipY('above') : tipY(screen);
  return (
    <Canvas>
      {PHASES.map((name, index) => {
        const unused = index === (layout ? 3 : 1);
        return <Box key={name} x={10 + index * 117} y={10} w={109} h={36} label={name} ghost={unused} tone={index === phase ? (heavy ? 'bad' : 'active') : unused ? 'dim' : 'plain'} />;
      })}
      <Dot x={64.5 + phase * 117} y={60} tone={heavy ? 'bad' : 'active'} />

      <Words x={14} y={92} small tone="dim">
        the page (DOM)
      </Words>
      <Words x={254} y={92} small tone="dim">
        what you see
      </Words>
      {[10, 250].map((x) => (
        <g key={x}>
          <Box x={x} y={120} w={220} h={112} label="" />
          <Box x={x + 14} y={142} w={192} h={34} label="Mira: yes, at noon." />
        </g>
      ))}
      <Box x={30} y={tipY(page)} w={130} h={32} label="Sent at 09:41" tone={page === 'above' ? 'warn' : 'ok'} />
      <Box x={270} y={screenY} w={130} h={32} label="Sent at 09:41" tone={screen === 'above' ? 'bad' : 'ok'} hidden={screen === 'none'} />

      <Words x={20} y={276} tone={layout ? 'ok' : 'warn'} hidden={heavy}>
        {layout ? 'useLayoutEffect' : 'useEffect'}
      </Words>
      <Words x={460} y={276} anchor="end" tone="bad" hidden={step !== 1 && step !== 2}>
        cut off at the top
      </Words>
      <Words x={460} y={276} anchor="end" tone="bad" hidden={step !== 3}>
        it jumped
      </Words>
      <Words x={460} y={276} anchor="end" tone="ok" hidden={step !== 6}>
        right the first time
      </Words>
      <Bar x={20} y={244} w={heavy ? 440 : 0} h={14} tone="bad" hidden={!heavy} />
      <Words x={240} y={282} anchor="middle" tone="bad" hidden={!heavy}>
        long work: the paint has to wait
      </Words>
    </Canvas>
  );
}

export const beforePaintScene: Scene = {
  id: 'before-paint',
  title: 'Before or after the paint',
  question: 'Why does my tooltip jump to another place?',
  lessons: ['i11'],
  Picture,
  limits:
    'The browser paints when it is ready, and the drawing shows one usual order. When a click starts the update, React may run useEffect before the paint too, so a flicker may come and go. Each new state also means a new render, which is not drawn.',
  steps: [
    { title: 'The first guess', caption: 'The component guesses: put the tooltip above the message. React writes that to the page. You cannot see it yet.' },
    { title: 'The browser paints', caption: 'Now the guess is on your screen. The tooltip is too high, and the top of the chat window cuts it off.' },
    { title: 'useEffect measures', caption: 'After the paint, the effect measures the tooltip and sets the state to "below". React changes the page, but your screen still shows the guess.' },
    { title: 'A second paint', caption: 'The browser paints again and the tooltip jumps down. The answer was right, but one paint too late. That is the flicker.' },
    { title: 'Again, with useLayoutEffect', caption: 'Start again. React writes the same guess to the page. Nothing is painted yet.' },
    { title: 'Measure before the paint', caption: 'The layout effect runs first. It measures and sets the state, and React changes the page at once. The browser is still waiting.' },
    { title: 'One paint, one place', caption: 'The browser paints only the right answer. Nobody ever sees the guess.' },
    { title: 'The price', caption: 'The browser has to wait for a layout effect. With long work in it, the new screen comes late. Only measure there, and keep it short.' },
  ],
};
