// Scene: the same look, a different meaning (visuals-spec section 1).
import { Box, Canvas, Dot, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const controlX = [20, 148, 300];

type Row = { focus: number; cart: number; reader: string };
const STEPS: { div: Row; button: Row }[] = [
  { div: { focus: -1, cart: 0, reader: '' }, button: { focus: -1, cart: 0, reader: '' } },
  { div: { focus: -1, cart: 1, reader: '' }, button: { focus: -1, cart: 1, reader: '' } },
  { div: { focus: 0, cart: 1, reader: 'Details, link' }, button: { focus: 0, cart: 1, reader: 'Details, link' } },
  { div: { focus: 2, cart: 1, reader: 'View cart, button' }, button: { focus: 1, cart: 1, reader: 'Add to cart, button' } },
  { div: { focus: 2, cart: 1, reader: 'View cart, button' }, button: { focus: 1, cart: 2, reader: 'Add to cart, button' } },
  { div: { focus: 1, cart: 1, reader: 'Add to cart' }, button: { focus: 1, cart: 2, reader: 'Add to cart, button' } },
];

function Shop({ y, name, row, good, step }: { y: number; name: string; row: Row; good: boolean; step: number }) {
  const addTone: Tone = step >= 3 ? (good ? 'ok' : 'bad') : 'plain';
  return (
    <>
      <Words x={20} y={y} tone={step === 0 ? 'plain' : good ? 'ok' : 'bad'}>
        {name}
      </Words>
      <Words x={460} y={y} anchor="end">
        {`Cart: ${row.cart}`}
      </Words>
      <Box x={controlX[0]} y={y + 20} w={104} label="Details" />
      <Box x={controlX[1]} y={y + 20} w={128} label="Add to cart" tone={addTone} />
      <Box x={controlX[2]} y={y + 20} w={104} label="View cart" />
      <Box x={controlX[Math.max(row.focus, 0)] - 6} y={y + 14} w={row.focus === 1 ? 140 : 116} h={52} label="" tone="active" ghost hidden={row.focus < 0} />
      <Dot x={step === 1 ? 262 : 440} y={step === 1 ? y + 52 : y + 40} r={7} hidden={step !== 1} />
      <Words x={20} y={y + 92} small tone="dim" hidden={row.focus < 0}>
        screen reader says:
      </Words>
      <Words x={160} y={y + 92} small tone={step >= 3 && good ? 'ok' : step === 5 ? 'bad' : 'plain'} hidden={row.focus < 0}>
        {`"${row.reader}"`}
      </Words>
    </>
  );
}

function Picture({ step }: PictureProps) {
  const { div, button } = STEPS[step];
  return (
    <Canvas>
      <Shop y={32} name={step === 5 ? '<div tabIndex={0} onClick>' : '<div onClick>'} row={div} good={false} step={step} />
      <Shop y={174} name="<button onClick>" row={button} good step={step} />
      <Words x={240} y={292} anchor="middle" small tone="active" hidden={step === 0}>
        {step === 1 ? 'dot = the mouse' : 'dashed frame = the focus'}
      </Words>
    </Canvas>
  );
}

export const buttonOrDivScene: Scene = {
  id: 'button-or-div',
  title: 'Looks like a button',
  question: 'What is wrong with a div that I can click?',
  lessons: ['b14'],
  Picture,
  limits:
    'Screen readers use different words, and some say "clickable" for such a div. A reader can also move through plain text without Tab; then it finds the words "Add to cart", but not that they are a button.',
  steps: [
    { title: 'What the eye sees', caption: 'Two small shops. In the first, "Add to cart" is a div. In the second it is a button. With some CSS they look the same.' },
    { title: 'With a mouse', caption: 'One click on each. Both carts go to 1. If you only test with a mouse, you find no problem.' },
    { title: 'With the keyboard', caption: 'Now without a mouse. The focus is on "Details" in both shops. The screen reader says the name and what the thing is.' },
    { title: 'Press Tab', caption: 'In the first shop the focus jumps over the div to "View cart". In the second it goes to the button, and the reader says "button".' },
    { title: 'Press Space on "Add to cart"', caption: 'The real button adds an item, and its cart goes to 2. In the first shop the keyboard cannot reach "Add to cart" at all.' },
    { title: 'Half a repair', caption: 'With tabIndex the div can have the focus. But it still has no role, and Enter and Space do nothing until you write code for them. The demo in the lesson adds Enter and forgets Space. A button gives you all of this for free.' },
  ],
};
