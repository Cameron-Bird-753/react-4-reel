// Scene: three switches against one status (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const FLAGS = ['isLoading', 'isError', 'isDone'];
const FLAG_STEPS = [
  [true, false, false],
  [false, true, false],
  [true, true, false],
];

const STATUSES = ['idle', 'submitting', 'error', 'done'];
const ACTIONS = [
  { at: 4, type: 'submitting' },
  { at: 5, type: 'failed' },
  { at: 6, type: 'submitting' },
  { at: 7, type: 'succeeded' },
];
const STATUS_AT = [0, 0, 0, 0, 1, 2, 1, 3];
const SCREEN = ['Ready to place your order.', 'Submitting your order…', 'Could not confirm the order.', 'Order placed'];

function Picture({ step }: PictureProps) {
  const flags = FLAG_STEPS[Math.min(step, 2)];
  const reducer = step >= 3;
  const status = STATUS_AT[step];
  const clash = step === 2;
  return (
    <Canvas>
      <Words x={20} y={30} tone={reducer ? 'ok' : 'bad'}>
        {reducer ? 'one status' : 'three switches'}
      </Words>

      {FLAGS.map((flag, index) => {
        const y = 66 + index * 62;
        const on = flags[index];
        return (
          <g key={flag}>
            <Words x={20} y={y + 21} hidden={reducer}>
              {flag}
            </Words>
            <Box x={110} y={y} w={60} h={30} label="" tone={on ? (clash ? 'bad' : 'active') : 'plain'} hidden={reducer} />
            <Dot x={on ? 154 : 126} y={y + 15} r={10} tone={on ? (clash ? 'bad' : 'active') : 'dim'} hidden={reducer} />
            <Words x={182} y={y + 21} small hidden={reducer}>
              {on ? 'on' : 'off'}
            </Words>
          </g>
        );
      })}
      <Box x={250} y={56} w={210} h={166} label="" tone={clash ? 'bad' : 'plain'} hidden={reducer} />
      <Words x={355} y={80} anchor="middle" small tone="dim" hidden={reducer}>
        on the page
      </Words>
      <Box x={270} y={94} w={170} h={40} label="Loading…" tone={clash ? 'bad' : 'active'} hidden={reducer || !flags[0]} />
      <Box x={270} y={clash ? 148 : 94} w={170} h={40} label="Error: no order" tone="bad" hidden={reducer || !flags[1]} />
      <Words x={240} y={262} anchor="middle" tone="bad" hidden={!clash}>
        loading and failed at the same time?
      </Words>

      {ACTIONS.map(({ at, type }) => (
        <Box
          key={at}
          x={step > at ? 186 : step === at ? 20 : -20}
          y={64}
          w={120}
          h={50}
          label={type}
          sub="action"
          tone="active"
          hidden={step !== at}
        />
      ))}
      <Line from={[143, 89]} to={[182, 89]} arrow tone="active" hidden={step < 4} />
      <Box x={186} y={58} w={110} h={62} label="reducer" sub="(state, action)" hidden={!reducer} />
      <Line from={[299, 89]} to={[338, 89]} arrow tone="ok" hidden={step < 4} />
      <Box x={342} y={64} w={120} h={50} label={STATUSES[status]} sub={step === 3 ? 'state' : 'next state'} tone="ok" hidden={!reducer} />

      {STATUSES.map((name, index) => (
        <Box key={name} x={14 + index * 115} y={166} w={107} h={38} label={name} tone={index === status ? 'ok' : 'plain'} hidden={!reducer} />
      ))}
      <Dot x={67.5 + status * 115} y={220} r={8} tone="ok" hidden={!reducer} />
      <Words x={240} y={262} anchor="middle" hidden={!reducer}>
        {`Page: ${SCREEN[status]}`}
      </Words>
    </Canvas>
  );
}

export const reducerMachineScene: Scene = {
  id: 'reducer-machine',
  title: 'One status, one next state',
  question: 'How can my page show "loading" and "error" together?',
  lessons: ['i05'],
  Picture,
  limits:
    'A reducer must return a new object and not change the old one. If it returns the same object, React sees no change and the page stays as it was. A single status in useState also rules out the mix; the reducer adds one place for all the changes.',
  steps: [
    { title: 'Three switches', caption: 'A checkout keeps three true-or-false values. Someone presses Place order, and isLoading goes on.' },
    { title: 'The order fails', caption: 'isLoading goes off and isError goes on. The page shows the error. So far, so good.' },
    { title: 'Try again', caption: 'The code turns isLoading on, but forgets to turn isError off. Three switches have eight positions, and most of them make no sense.' },
    { title: 'One status', caption: 'Now there is one state value with a status. It is one of four words, and the green dot can only be in one place.' },
    { title: 'An action goes in', caption: 'The component dispatches "submitting". The reducer gets the state and the action, and returns one next state.' },
    { title: 'The order fails', caption: 'The action "failed" goes in and the state "error" comes out. It replaces the old state, so "submitting" is gone.' },
    { title: 'Try again', caption: '"submitting" goes in again. The error cannot stay behind, because there is no second switch to forget.' },
    { title: 'Done', caption: '"succeeded" goes in and "done" comes out. A page that is loading and failed at once cannot even be written down.' },
  ],
};
