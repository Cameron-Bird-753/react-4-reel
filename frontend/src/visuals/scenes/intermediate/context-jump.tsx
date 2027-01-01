// Scene: a value that skips the layers in between (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const LAYERS = [
  { label: 'ChatShell', y: 78 },
  { label: 'MessageList', y: 132 },
];

function Picture({ step }: PictureProps) {
  const props = step === 1;
  const provider = step >= 2;
  const read = step >= 3;
  const inner = step === 4;
  const outside = step === 5;
  const shown = step === 0 || step === 2 ? 'shows ?' : inner ? 'shows Mira' : 'shows You';
  return (
    <Canvas>
      <Line from={[225, 58]} to={[225, 76]} tone={props ? 'warn' : 'dim'} arrow />
      <Line from={[225, 114]} to={[225, 130]} tone={props ? 'warn' : 'dim'} arrow />
      <Line from={[225, 168]} to={[225, 236]} tone={props ? 'warn' : 'dim'} arrow />
      <Box x={150} y={12} w={150} h={46} label={provider ? 'Provider' : 'RoomPage'} sub={provider ? 'value: You' : 'user: You'} tone={inner ? 'plain' : 'active'} />
      {LAYERS.map(({ label, y }) => (
        <Box key={label} x={150} y={y} w={150} h={36} label={label} tone={props ? 'warn' : 'plain'} />
      ))}
      <Box x={150} y={182} w={150} h={42} label="Provider" sub="value: Mira" tone="active" hidden={!inner} />
      <Box x={150} y={240} w={150} h={50} label="MessageItem" sub={shown} tone={step === 0 || step === 2 ? 'plain' : 'ok'} />

      {[78, 132, 247].map((y) => (
        <Box key={y} x={312} y={props ? y : 20} w={104} h={34} label="user: You" tone="warn" hidden={!props} />
      ))}
      <Words x={312} y={200} small tone="warn" hidden={!props}>
        passed on, not used
      </Words>

      <Line from={[304, 35]} to={[384, 35]} tone="ok" hidden={!read || inner} />
      <Line from={[384, 35]} to={[384, 265]} tone="ok" hidden={!read || inner} />
      <Line from={[304, 203]} to={[384, 203]} tone="ok" hidden={!inner} />
      <Line from={[384, 203]} to={[384, 265]} tone="ok" hidden={!inner} />
      <Line from={[384, 265]} to={[304, 265]} arrow tone="ok" hidden={!read} />
      <Box x={356} y={read && !inner ? 212 : 20} w={56} h={34} label="You" tone="ok" hidden={!read || inner} />
      <Box x={356} y={inner ? 217 : 186} w={56} h={34} label="Mira" tone="ok" hidden={!inner} />
      <Words x={396} y={120} small tone="ok" hidden={!read || inner}>
        useContext
      </Words>
      <Words x={396} y={194} small tone="ok" hidden={!inner}>
        the nearest
      </Words>

      <Line from={[72, 236]} to={[72, 130]} arrow tone="bad" hidden={!outside} />
      <Words x={72} y={98} anchor="middle" small tone="bad" hidden={!outside}>
        no provider
      </Words>
      <Words x={72} y={118} anchor="middle" small tone="bad" hidden={!outside}>
        above
      </Words>
      <Box x={12} y={outside ? 240 : 200} w={122} h={50} label="MessageItem" sub="shows Guest" tone="bad" hidden={!outside} />
    </Canvas>
  );
}

export const contextJumpScene: Scene = {
  id: 'context-jump',
  title: 'A value that skips the middle',
  question: 'How can a deep component read a value that nobody passes to it?',
  lessons: ['i06'],
  clip: 'beacon',
  Picture,
  limits:
    'The lesson has five components in the middle; the drawing shows two. In React 19 you write <UserContext value={...}>; in React 18 it is <UserContext.Provider value={...}>, which still works in 19. When the value changes, all its readers render.',
  steps: [
    { title: 'Far apart', caption: 'RoomPage knows the user. MessageItem, deep in the tree, has to show the name.' },
    { title: 'By hand, as a prop', caption: 'Each component takes the user and passes it on. ChatShell and MessageList do not use it, but both must carry it.' },
    { title: 'A provider on top', caption: 'Now a context provider above the room holds the value. The components in the middle do not have the prop any more.' },
    { title: 'Read it where you need it', caption: 'MessageItem calls useContext. React looks up the tree, finds the provider, and hands over the value. The middle is skipped.' },
    { title: 'The nearest one wins', caption: 'A second provider of the same context sits closer to MessageItem. React stops at the first one it finds on the way up: Mira.' },
    { title: 'No provider above', caption: 'The left item is outside the provider. There is no error. It gets the default value from createContext, which is "Guest" here.' },
  ],
};
