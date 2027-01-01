// Scene: what runs first, a promise callback or a timer (visuals-spec section 1).
import { Box, Canvas, Dot, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const CODE = ["log('start')", 'setTimeout(timer, 0)', 'promise.then(note)', "log('end')"];

type Place = 'code' | 'stack' | 'promises' | 'timers' | 'done';
const PLACES: Record<Place, { x: number; y: number }> = {
  code: { x: 20, y: 140 },
  stack: { x: 282, y: 48 },
  promises: { x: 208, y: 160 },
  timers: { x: 352, y: 160 },
  done: { x: 282, y: 48 },
};

const STEPS: { line: number; click: Place; note: Place; timer: Place; printed: number }[] = [
  { line: 0, click: 'stack', note: 'code', timer: 'code', printed: 1 },
  { line: 1, click: 'stack', note: 'code', timer: 'timers', printed: 1 },
  { line: 2, click: 'stack', note: 'promises', timer: 'timers', printed: 1 },
  { line: 3, click: 'stack', note: 'promises', timer: 'timers', printed: 2 },
  { line: -1, click: 'done', note: 'promises', timer: 'timers', printed: 2 },
  { line: -1, click: 'done', note: 'stack', timer: 'timers', printed: 3 },
  { line: -1, click: 'done', note: 'done', timer: 'stack', printed: 4 },
];
const PRINTED = ['start', 'end', 'note', 'timer'];

function Task({ label, place, tone }: { label: string; place: Place; tone: Tone }) {
  return <Box {...PLACES[place]} w={104} h={38} label={label} tone={tone} hidden={place === 'code' || place === 'done'} />;
}

function Picture({ step }: PictureProps) {
  const { line, click, note, timer, printed } = STEPS[step];
  const empty = step === 4;
  return (
    <Canvas>
      <Words x={20} y={26} small tone="dim">
        the code
      </Words>
      {CODE.map((text, index) => (
        <Words key={text} x={34} y={54 + index * 26} small tone={index === line ? 'active' : 'plain'}>
          {text}
        </Words>
      ))}
      <Dot x={20} y={49 + Math.max(line, 0) * 26} r={5} hidden={line < 0} />

      <Words x={200} y={26} small tone="dim">
        call stack: runs now
      </Words>
      <Box x={200} y={36} w={264} h={62} label={empty ? 'empty' : ''} tone={empty ? 'ok' : 'dim'} ghost />
      <Words x={200} y={138} small tone="dim">
        promise callbacks
      </Words>
      <Box x={200} y={148} w={120} h={62} label="" tone="dim" ghost />
      <Words x={344} y={138} small tone="dim">
        timers
      </Words>
      <Box x={344} y={148} w={120} h={62} label="" tone="dim" ghost />

      <Task label="your code" place={click} tone="active" />
      <Task label="timer" place={timer} tone={timer === 'stack' ? 'active' : 'warn'} />
      <Task label="note" place={note} tone={note === 'stack' ? 'active' : 'ok'} />

      <Words x={20} y={265}>
        printed:
      </Words>
      {PRINTED.map((word, index) => {
        const shown = index < printed;
        return (
          <Box
            key={word}
            x={shown ? 100 + index * 92 : 291}
            y={shown ? 242 : 50}
            w={86}
            h={36}
            label={word}
            tone={index === printed - 1 ? 'active' : 'plain'}
            hidden={!shown}
          />
        );
      })}
    </Canvas>
  );
}

export const eventLoopScene: Scene = {
  id: 'event-loop',
  title: 'What runs first?',
  question: 'Why does a timer of 0 ms run last?',
  lessons: ['b04'],
  clip: 'event-loop',
  Picture,
  limits:
    'The promise here has already settled. The part of an async function after await waits with the promise callbacks too, but only once its promise has settled. So the order of two answers depends on how long each request takes.',
  steps: [
    { title: 'Your code runs', caption: 'JavaScript does one thing at a time. The first line prints "start" at once.' },
    { title: 'A timer of 0 ms', caption: 'setTimeout does not run its function now. It puts "timer" with the timers, and your code goes on.' },
    { title: 'A promise callback', caption: 'The promise is already settled, but its callback does not run now either. "note" waits in its own line.' },
    { title: 'The last line', caption: 'Your code is still running, so it prints "end". The timer and the note have to wait, even if their time has come.' },
    { title: 'The stack is empty', caption: 'Your code is finished. Only now can something that waits have its turn.' },
    { title: 'Promise callbacks first', caption: 'All waiting promise callbacks go before the next timer. "note" moves to the stack and prints.' },
    { title: 'Then the timer', caption: 'No promise callback is left, so the timer runs. 0 ms means "not before 0 ms", not "now".' },
  ],
};
