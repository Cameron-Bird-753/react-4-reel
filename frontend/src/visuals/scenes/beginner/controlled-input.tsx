// Scene: the loop of a controlled input (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const STEPS = [
  { input: 'Scout', state: 'Scout', at: 'key', token: 's', shown: false },
  { input: 'Scouts', state: 'Scout', at: 'input', token: 's', shown: true },
  { input: 'Scout', state: 'Scout', at: 'out', token: 's', shown: false },
  { input: 'Scouts', state: 'Scout', at: 'input', token: 's', shown: true },
  { input: 'Scouts', state: 'Scout', at: 'event', token: 'Scouts', shown: true },
  { input: 'Scouts', state: 'Scouts', at: 'state', token: 'Scouts', shown: true },
  { input: 'Scouts', state: 'Scouts', at: 'render', token: 'Scouts', shown: true },
] as const;

const TOKEN = {
  key: { x: 62, y: 20 },
  input: { x: 62, y: 42 },
  out: { x: 196, y: 138 },
  event: { x: 342, y: 42 },
  state: { x: 342, y: 147 },
  render: { x: 62, y: 147 },
} as const;

function Picture({ step }: PictureProps) {
  const { input, state, at, token, shown } = STEPS[step];
  const open = step >= 3;
  const back = step === 2;
  return (
    <Canvas>
      <Words x={20} y={26} tone={open ? 'ok' : 'bad'}>
        {open ? 'value and onChange' : 'value, no onChange'}
      </Words>

      <Line from={[184, 102]} to={[296, 102]} arrow tone={step >= 4 ? 'active' : 'dim'} hidden={!open} />
      <Words x={238} y={108} anchor="middle" tone="bad" hidden={open}>
        no way out
      </Words>
      <Line from={[326, 130]} to={[326, 194]} arrow tone={step >= 5 ? 'active' : 'dim'} hidden={!open} />
      <Line from={[296, 222]} to={[184, 222]} arrow tone={step === 6 ? 'active' : 'dim'} />
      <Line from={[46, 194]} to={[46, 130]} arrow tone={step === 6 || back ? 'active' : 'dim'} />

      <Box x={20} y={78} w={160} h={48} label={input} sub="what you see" tone={back ? 'bad' : step === 6 ? 'ok' : at === 'input' ? 'active' : 'plain'} />
      <Box x={300} y={78} w={160} h={48} label={open ? 'onChange' : 'no onChange'} sub={open ? 'gets the new text' : 'nobody is told'} tone={at === 'event' ? 'active' : open ? 'plain' : 'bad'} ghost={!open} />
      <Box x={300} y={198} w={160} h={48} label={state} sub="name in state" tone={at === 'state' ? 'active' : step === 6 ? 'ok' : 'plain'} />
      <Box x={20} y={198} w={160} h={48} label={`value="${step === 6 ? 'Scouts' : 'Scout'}"`} sub="render" tone={at === 'render' ? 'active' : 'plain'} />

      <Box {...TOKEN[at]} w={76} h={30} label={token} tone="warn" hidden={!shown} />
      <Words x={240} y={282} anchor="middle" tone="bad" hidden={!back}>
        the typed s is gone
      </Words>
      <Words x={240} y={282} anchor="middle" tone="ok" hidden={step !== 6}>
        input and state agree
      </Words>
    </Canvas>
  );
}

export const controlledInputScene: Scene = {
  id: 'controlled-input',
  title: 'The loop of a controlled input',
  question: 'Why does my input not let me type?',
  lessons: ['b13'],
  Picture,
  limits:
    'All of this happens between two pictures of the screen, so you normally do not see the letter come and go. An input without a value prop keeps its own text and does not need the loop.',
  steps: [
    { title: 'The text comes from state', caption: 'The input has value={name}, and name is "Scout". There is no onChange.' },
    { title: 'You press s', caption: 'The browser puts the letter into the input and reports it. But the code has no handler that could tell the state.' },
    { title: 'React puts the old text back', caption: 'The state is still "Scout", so React makes the input show "Scout" again. It looks as if the key does not work.' },
    { title: 'Now with onChange', caption: 'The same key again. The browser puts the letter in, and this time somebody listens.' },
    { title: 'The handler gets the text', caption: 'React calls onChange. The handler reads the new text, "Scouts", from the input.' },
    { title: 'It sets the state', caption: 'The handler calls setName("Scouts"). Now the state knows the new text.' },
    { title: 'Render closes the loop', caption: 'React renders with the new value, and the input may keep its letter. This loop runs for every key.' },
  ],
};
