// Scene: hide, remove or reset (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const LEFT = 24;
const RIGHT = 264;
const W = 192;

// One form on the page with its state below. `out` slides both away.
function Form({ x, title, note, out, before, covered, tone = 'plain' }: {
  x: number;
  title: string;
  note: string;
  out?: boolean;
  before?: boolean;
  covered?: boolean;
  tone?: 'plain' | 'ok' | 'bad';
}) {
  const away = out || before;
  const shift = out ? 90 : before ? -30 : 0;
  return (
    <>
      <Box x={x} y={62 + shift} w={W} h={54} label={title} sub={covered ? 'covered' : 'on the page'} tone={covered ? 'dim' : 'plain'} ghost={covered} hidden={away} />
      <Line from={[x + W / 2, 120]} to={[x + W / 2, 146]} hidden={away} />
      <Box x={x} y={150 + shift} w={W} h={54} label={note} sub="draft in state" tone={tone} hidden={away} />
    </>
  );
}

function Picture({ step }: PictureProps) {
  const keyed = step >= 3;
  const typed = '"milk first"';
  return (
    <Canvas>
      <Words x={LEFT} y={34} tone={step === 0 || step === 3 ? 'plain' : 'bad'}>
        {keyed ? 'no key' : 'show && <Draft />'}
      </Words>
      <Words x={RIGHT} y={34} tone={step === 0 || step === 3 ? 'plain' : 'ok'}>
        {keyed ? 'key={customer.id}' : 'hidden={!show}'}
      </Words>
      <Line from={[240, 20]} to={[240, 240]} />

      {/* Left: removed and made again; later reused by mistake. */}
      <Form x={LEFT} title="Customer A" note={typed} out={step === 1 || step === 2} before={keyed} />
      <Form x={LEFT} title="Customer A" note="empty" before={step < 2} out={step > 2} tone="bad" />
      <Form x={LEFT} title={step >= 4 ? 'Customer B' : 'Customer A'} note={typed} before={!keyed} tone={step >= 4 ? 'bad' : 'plain'} />
      {/* Right: covered and kept; later replaced on purpose. */}
      <Form x={RIGHT} title="Customer A" note={typed} covered={step === 1} out={step >= 4} tone={step === 1 || step === 2 ? 'ok' : 'plain'} />
      <Form x={RIGHT} title="Customer B" note="empty" before={step < 5} tone="ok" />

      <Words x={LEFT} y={268} tone="bad" hidden={step !== 1}>
        form and draft are gone
      </Words>
      <Words x={RIGHT} y={268} tone="ok" hidden={step !== 1}>
        the draft is kept
      </Words>
      <Words x={LEFT} y={268} tone="bad" hidden={step !== 2}>
        a new, empty form
      </Words>
      <Words x={RIGHT} y={268} tone="ok" hidden={step !== 2}>
        the same form
      </Words>
      <Words x={LEFT} y={268} tone="bad" hidden={step < 4}>
        the draft of A, under B
      </Words>
      <Words x={RIGHT} y={268} tone="ok" hidden={step < 4}>
        {step === 4 ? 'the form of A goes' : 'B starts empty'}
      </Words>
    </Canvas>
  );
}

export const hideOrRemoveScene: Scene = {
  id: 'hide-or-remove',
  title: 'Cover it, remove it or start again',
  question: 'Why is my text gone, or still there?',
  lessons: ['b16'],
  Picture,
  limits: 'React makes the old form go and the new one come in the same commit, so you see no empty page between them. A covered form still renders when its parent does.',
  steps: [
    { title: 'Two ways to hide', caption: 'Both forms hold the draft "milk first" in their state. They look the same, but the code hides them in different ways.' },
    { title: 'Press "Hide draft"', caption: 'Left, the form is no longer in the render, so React removes it and its state. Right, the form is only covered. It is still there.' },
    { title: 'Press "Show draft"', caption: 'Left, React makes a new form that starts empty. Right, the cover goes away and the draft is still in the form.' },
    { title: 'Next: another customer', caption: 'Now the other question. Both forms hold a note for Customer A. Left has no key. Right uses the id of the customer as its key.' },
    { title: 'Press "Switch customer"', caption: 'Left, it is the same component in the same place, so React keeps its state. The draft of A is now under B. Right, the key changed, so the old form goes.' },
    { title: 'A new key, a new start', caption: 'Right, React makes a new form for Customer B with an empty draft. Cover to keep the state, change the key to reset it.' },
  ],
};
