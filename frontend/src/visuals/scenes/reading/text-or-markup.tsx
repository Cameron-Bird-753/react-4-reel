// Scene: the same message as text and as HTML (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const MESSAGE = '<img onerror="steal()">';

function Picture({ step }: PictureProps) {
  const html = step >= 2;
  return (
    <Canvas>
      <Words x={20} y={24} small tone="dim">a message from a user</Words>
      <Box x={120} y={34} w={240} h={38} label={MESSAGE} tone={step === 0 ? 'active' : 'plain'} />

      <Words x={20} y={108} small tone={step === 1 || step === 5 ? 'ok' : 'dim'}>{'{message}'}</Words>
      <Words x={250} y={108} small tone={html && step < 5 ? 'bad' : 'dim'}>dangerouslySetInnerHTML</Words>
      <Line from={[180, 76]} to={[130, 96]} arrow tone={step === 1 || step === 5 ? 'ok' : 'dim'} hidden={step < 1} />
      <Line from={[300, 76]} to={[345, 94]} arrow tone={html && step < 5 ? 'bad' : 'dim'} hidden={!html} />

      {/* Left: letters on the page. */}
      <Box x={20} y={118} w={206} h={132} label="" tone={step === 1 || step === 5 ? 'ok' : 'dim'} />
      <Box x={step < 1 ? 120 : 28} y={step < 1 ? 34 : 140} w={step < 1 ? 240 : 190} h={38} label={MESSAGE} tone="ok" hidden={step < 1} />
      <Words x={123} y={212} small anchor="middle" tone="ok" hidden={step < 1}>only letters to read</Words>

      {/* Right: an element, and then code that runs. */}
      <Box x={250} y={118} w={212} h={132} label="" tone={html && step < 5 ? 'bad' : 'dim'} />
      <Box x={html ? 262 : 120} y={html ? 130 : 34} w={html ? 188 : 240} h={44} label="<img>" sub="a real element" tone="warn" hidden={!html || step === 5} />
      <Line from={[356, 176]} to={[356, 196]} arrow tone="bad" hidden={step < 3 || step === 5} />
      <Box x={262} y={step < 3 ? 130 : 200} w={188} h={42} label="steal() runs" tone="bad" hidden={step < 3 || step === 5} />
      <Words x={356} y={188} small anchor="middle" tone="ok" hidden={step !== 5}>not used</Words>

      <Words x={20} y={284} small tone={html && step < 5 ? 'bad' : 'plain'}>
        {['words, or instructions for the browser?', 'React makes a text of it', 'the browser reads it as HTML', 'the image fails, so its handler runs', 'it can do what the user can do here', 'show text as text'][step]}
      </Words>
    </Canvas>
  );
}

export const textOrMarkupScene: Scene = {
  id: 'text-or-markup',
  title: 'The same message, two ways in',
  question: 'How can a message from a user run code on my page?',
  lessons: ['r04'],
  Picture,
  limits: 'The message is shortened: a real one also gives the image an address that does not work. If you need HTML from a user, clean it first with a sanitiser that you trust. A link address from a user is another way in, and needs its own check.',
  steps: [
    { title: 'A message arrives', caption: 'Somebody wrote this as a message. It looks like HTML, and it has a small piece of code in it. What will your page do with it?' },
    { title: 'As a child of an element', caption: 'In JSX, {message} becomes text. The page shows the letters exactly as they were typed. The browser does not read them as HTML.' },
    { title: 'As HTML', caption: 'dangerouslySetInnerHTML gives the same letters to the browser as HTML. Now the browser builds a real image element from them.' },
    { title: 'The code runs', caption: 'The image has no picture to load, so loading fails. The element has an instruction for this case, onerror, and the browser runs it.' },
    { title: 'Why this is serious', caption: 'That code runs in your page, for each user who sees the message. It can read what they see and send requests in their name.' },
    { title: 'Keep it as text', caption: 'Use {message}. When you read code, stop at each dangerouslySetInnerHTML and ask: where does this text come from, and who cleaned it?' },
  ],
};
