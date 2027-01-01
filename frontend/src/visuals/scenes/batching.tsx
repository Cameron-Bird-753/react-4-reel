// Scene: several updates, one render (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const CALLS = ['setName', 'setPrice', 'setOpen'];

function Picture({ step }: PictureProps) {
  const old = step === 5;
  // Before React 18 nothing waited after an await: each call rendered at once.
  const queued = old ? 0 : Math.min(step, 3);
  const now = step === 6;
  const one = step === 4 || now;
  return (
    <Canvas>
      <Words x={76} y={34} anchor="middle" small tone="dim">
        {step >= 5 ? 'after an await' : 'click handler'}
      </Words>
      <Words x={238} y={34} anchor="middle" small tone="dim">
        waiting
      </Words>
      <Words x={398} y={34} anchor="middle" small tone="dim">
        renders
      </Words>
      {CALLS.map((call, index) => {
        const y = 54 + index * 72;
        return (
          <g key={call}>
            <Box x={16} y={y} w={120} h={46} label={call} tone={step === index + 1 ? 'active' : 'plain'} />
            <Box x={index < queued ? 178 : 16} y={y} w={120} h={46} label={call} tone="warn" hidden={index >= queued} />
            <Line from={[old ? 140 : 302, y + 23]} to={[334, one ? 149 : y + 23]} tone={old ? 'bad' : 'ok'} arrow hidden={!one && !old} />
            <Box x={338} y={y} w={120} h={46} label={`render ${index + 1}`} tone="bad" hidden={!old} />
          </g>
        );
      })}
      <Box x={338} y={126} w={120} h={46} label="1 render" tone="ok" hidden={!one} />
      <Words x={398} y={284} anchor="middle" small tone={old ? 'bad' : 'ok'} hidden={step < 5}>
        {old ? 'before React 18' : 'React 18 and later'}
      </Words>
    </Canvas>
  );
}

export const batchingScene: Scene = {
  id: 'batching',
  title: 'Three updates, one render',
  question: 'Why one render for three updates?',
  lessons: ['a04', 'b12'],
  Picture,
  steps: [
    { title: 'A click', caption: 'The handler is about to call three setters, one after the other.' },
    { title: 'setName', caption: 'React notes the first update. It does not render yet, because the handler is still running.' },
    { title: 'setPrice', caption: 'The second update joins the first one.' },
    { title: 'setOpen', caption: 'And the third. Still no render.' },
    { title: 'One render', caption: 'The handler is finished. React works through all three updates and renders once. Nobody sees a half-changed page.' },
    { title: 'After an await, earlier', caption: 'Before React 18, this worked only while React was running your code, for example in an event handler. After an await or in a timer, each setter gave its own render.' },
    { title: 'After an await, now', caption: 'Since React 18 (with createRoot), updates are grouped there too: one render again.' },
  ],
};
