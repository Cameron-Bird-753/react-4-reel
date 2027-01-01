// Scene: who wakes up when a context value changes (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const STEPS = [
  { board: 'quiet', one: 1, draft: 0, rooms: 1, preview: 1, woken: '' },
  { board: 'renders', one: 2, draft: 0, rooms: 2, preview: 2, woken: 'both' },
  { board: 'renders', one: 3, draft: 0, rooms: 3, preview: 3, woken: 'both' },
  { board: 'renders', one: 4, draft: 0, rooms: 4, preview: 4, woken: 'both' },
  { board: 'quiet', one: 5, draft: 1, rooms: 1, preview: 1, woken: '' },
  { board: 'renders', one: 5, draft: 2, rooms: 1, preview: 2, woken: 'preview' },
  { board: 'renders', one: 5, draft: 2, rooms: 1, preview: 2, woken: '' },
];

const SLOT = { x: 172, one: 124, user: 54, draft: 194 };

function Picture({ step }: PictureProps) {
  const { board, one, draft, rooms, preview, woken } = STEPS[step];
  const split = step >= 4;
  const both = woken === 'both';
  const draftWakes = woken !== '';
  const typed = step === 1 || step === 2 || step === 3 || step === 5;
  // A new object comes out of the board; the old one drops away.
  const place = (object: number, current: number, y: number) =>
    object > current ? { x: 20, y: 124 } : object === current ? { x: SLOT.x, y } : { x: SLOT.x, y: y + 70 };
  return (
    <Canvas>
      <Words x={16} y={28} tone={split ? 'ok' : 'bad'}>
        {split ? 'two contexts' : 'one context'}
      </Words>
      <Words x={232} y={28} anchor="middle" small tone="warn" hidden={step !== 3}>
        useMemo
      </Words>

      {[1, 2, 3, 4].map((object) => (
        <Box key={object} {...place(object, one, SLOT.one)} w={120} h={52} label="user + draft" sub={`object ${object}`} tone={both ? 'warn' : 'plain'} hidden={object !== one} />
      ))}
      <Box x={split ? SLOT.x : 20} y={split ? SLOT.user : 124} w={120} h={52} label="user" sub="the same object" tone="ok" hidden={!split} />
      {[1, 2].map((object) => (
        <Box key={object} {...place(object, draft, SLOT.draft)} w={120} h={52} label="draft" sub={`object ${object}`} tone={woken === 'preview' ? 'warn' : 'ok'} hidden={object !== draft} />
      ))}

      <Box x={16} y={116} w={116} h={68} label="ChatBoard" sub={board} tone={board === 'renders' ? 'active' : 'plain'} />
      <Box x={40} y={typed ? 204 : 250} w={68} h={34} label="a key" tone="active" hidden={!typed} />
      <Words x={74} y={222} anchor="middle" small tone="active" hidden={step !== 6}>
        other reason
      </Words>

      <Line from={[295, split ? 80 : 142]} to={[338, split ? 80 : 92]} arrow tone={both ? 'warn' : 'dim'} />
      <Line from={[295, split ? 220 : 158]} to={[338, split ? 220 : 208]} arrow tone={draftWakes ? 'warn' : 'dim'} />

      <Words x={404} y={42} anchor="middle" small tone="dim" hidden={step < 2}>
        in memo
      </Words>
      <Box x={342} y={50} w={126} h={60} label="RoomList" sub={`renders: ${rooms}`} tone={both ? 'bad' : split ? 'ok' : 'plain'} />
      <Words x={404} y={128} anchor="middle" small tone="dim">
        reads user
      </Words>
      <Words x={404} y={182} anchor="middle" small tone="dim" hidden={step < 2}>
        in memo
      </Words>
      <Box x={342} y={190} w={126} h={60} label="TypingPreview" sub={`renders: ${preview}`} tone={draftWakes ? 'active' : 'plain'} />
      <Words x={404} y={268} anchor="middle" small tone="dim">
        reads draft
      </Words>
      <Words x={16} y={288} small tone="bad" hidden={!both}>
        RoomList did not need this
      </Words>
      <Words x={16} y={288} small tone="ok" hidden={step !== 5}>
        RoomList stays quiet
      </Words>
      <Words x={16} y={288} small tone="ok" hidden={step !== 6}>
        nobody is woken
      </Words>
    </Canvas>
  );
}

export const contextReadersScene: Scene = {
  id: 'context-readers',
  title: 'Who wakes up when context changes',
  question: 'Why does the room list render when I type a message?',
  lessons: ['i07'],
  Picture,
  limits:
    'A render is often quick, so split a context when you see a real problem. A memo component still renders for its own state. StrictMode calls components twice in development; that is not counted here.',
  steps: [
    { title: 'One value for all', caption: 'ChatBoard gives one object to the context: the user and the draft. RoomList needs only the user. TypingPreview needs only the draft.' },
    { title: 'One letter', caption: 'ChatBoard renders and makes a new object. React compares it with the old one: not the same. So every reader of this context renders.' },
    { title: 'memo does not stop it', caption: 'Both readers are now in memo. Their props are the same, but memo only looks at props. The next letter wakes both again.' },
    { title: 'useMemo is not enough', caption: 'Now useMemo keeps the object while nothing in it changes. But the draft is in it, so each letter still makes a new object for all.' },
    { title: 'Split it', caption: 'Start again with two contexts. RoomList reads the user context. TypingPreview reads the draft context.' },
    { title: 'One letter again', caption: 'Only the draft object is new, so only TypingPreview is woken. The user object is the same one, and RoomList still has 1 render.' },
    { title: 'Keep the values stable', caption: 'ChatBoard renders for another reason. useMemo gives back the same draft object, and the user did not change. No reader has to render.' },
  ],
};
