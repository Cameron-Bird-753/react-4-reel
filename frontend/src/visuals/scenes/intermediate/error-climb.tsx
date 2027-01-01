// Scene: how far an error goes up (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const WIDGETS = ['RoomHeader', 'Reactions', 'Composer'];
const X = [24, 176, 328];

function Picture({ step }: PictureProps) {
  const blank = step === 1;
  const oneForAll = step === 2;
  const each = step >= 3;
  const inClick = step === 5;
  const caught = step === 6;
  const start = { x: 205, y: 214 };
  return (
    <Canvas>
      <Box x={150} y={12} w={180} h={40} label={blank ? 'empty page' : 'page'} ghost={blank} tone={blank ? 'bad' : 'plain'} />
      {X.map((x) => (
        <Line key={x} from={[240, 54]} to={[x + 64, each ? 114 : 146]} tone="dim" hidden={oneForAll || blank} />
      ))}
      <Line from={[240, 54]} to={[240, 80]} tone="dim" hidden={!oneForAll} />

      <Box x={12} y={100} w={456} h={126} label="" ghost tone="ok" hidden={!oneForAll} />
      <Box x={170} y={82} w={140} h={36} label="boundary" tone="ok" hidden={!oneForAll} />

      {WIDGETS.map((name, index) => {
        const broken = index === 1 && (step === 0 || step === 3);
        const fallback = index === 1 && step === 3;
        return (
          <g key={name}>
            <Box x={X[index] - 8} y={116} w={144} h={104} label="" ghost tone="ok" hidden={!each} />
            <Words x={X[index] + 64} y={136} anchor="middle" small tone="ok" hidden={!each}>
              boundary
            </Words>
            <Box
              x={X[index]}
              y={148}
              w={128}
              h={60}
              label={fallback ? 'Try again' : name}
              sub={fallback ? 'fallback' : broken ? 'throws' : index === 1 && step === 4 ? 'new, fresh state' : index === 2 && caught ? 'try / catch' : 'works'}
              ghost={fallback}
              tone={fallback ? 'warn' : broken ? 'bad' : index === 1 && step === 4 ? 'ok' : index === 2 && caught ? 'ok' : 'plain'}
              hidden={blank || oneForAll}
            />
          </g>
        );
      })}
      <Box x={oneForAll ? 90 : 176} y={148} w={oneForAll ? 300 : 128} h={60} label="The whole panel stopped" sub="one fallback for all three" ghost tone="warn" hidden={!oneForAll} />

      {/* One error per try, each starting at its widget. */}
      <Box {...(step === 0 ? start : { x: 205, y: 58 })} w={70} h={32} label="error" tone="bad" hidden={step > 1} />
      <Box {...(oneForAll ? { x: 322, y: 84 } : start)} w={70} h={32} label="error" tone="bad" hidden={!oneForAll} />
      <Box {...(step === 3 ? { x: 205, y: 82 } : start)} w={70} h={32} label="error" tone="bad" hidden={step !== 3} />
      <Box x={356} y={step < 5 ? 214 : inClick ? 58 : 228} w={70} h={32} label="error" tone={caught ? 'ok' : 'bad'} hidden={!inClick && !caught} />
      <Box x={346} y={12} w={120} h={40} label="window" tone={inClick ? 'bad' : 'plain'} hidden={!inClick && !caught} />

      <Words x={240} y={284} anchor="middle" tone="bad" hidden={!blank}>
        one error, nothing left
      </Words>
      <Words x={240} y={284} anchor="middle" tone="ok" hidden={step !== 3}>
        the rest keeps working
      </Words>
      <Words x={240} y={284} anchor="middle" tone="bad" hidden={!inClick}>
        no fallback for an error in a click
      </Words>
      <Words x={240} y={284} anchor="middle" tone="ok" hidden={!caught}>
        caught where it happened
      </Words>
    </Canvas>
  );
}

export const errorClimbScene: Scene = {
  id: 'error-climb',
  title: 'How far an error climbs',
  question: 'Why did one small error empty the whole page?',
  lessons: ['i10'],
  Picture,
  limits:
    'React may try a failed render a second time before it gives up. A boundary also catches errors from effects and lifecycle methods below it. It does not catch errors in event handlers, timers and most promises, or in the boundary itself.',
  steps: [
    { title: 'An error in render', caption: 'The page has three parts. While React renders Reactions, its code throws an error.' },
    { title: 'Nobody catches it', caption: 'The error goes up through the parents. There is no error boundary on the way, so React removes the whole tree. The page is empty.' },
    { title: 'One boundary for all', caption: 'Now one boundary sits around the three parts. It catches the error and shows its fallback, but in place of everything inside it.' },
    { title: 'One boundary each', caption: 'Each part has its own boundary. The error stops at the nearest one. Only Reactions is replaced by a fallback.' },
    { title: 'Try again', caption: 'The button clears the error in the boundary and gives the part a new key. Reactions starts again with fresh state.' },
    { title: 'An error in a click', caption: 'The click handler of Composer throws. React is not rendering now, so the boundary does not see it. The error goes to the window.' },
    { title: 'Catch it there', caption: 'For clicks, timers and requests, use try/catch in the code itself, and show a message with state.' },
  ],
};
