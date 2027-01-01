// Scene: open lines to chat rooms (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

type Wire = 'none' | 'open' | 'closed';

const ROOMS = ['north wall', 'gatehouse', 'kitchens'];
const STEPS: { room: string; wires: [Wire, Wire, Wire]; sent: boolean; perTick: string }[] = [
  { room: 'north wall', wires: ['open', 'none', 'none'], sent: false, perTick: '1' },
  { room: 'north wall', wires: ['open', 'none', 'none'], sent: true, perTick: '1' },
  { room: 'kitchens', wires: ['open', 'open', 'open'], sent: false, perTick: '3' },
  { room: 'kitchens', wires: ['open', 'open', 'open'], sent: true, perTick: '3' },
  { room: 'north wall', wires: ['open', 'none', 'none'], sent: true, perTick: '1, 2, 4, 8…' },
  { room: 'gatehouse', wires: ['closed', 'open', 'none'], sent: false, perTick: '1' },
  { room: 'gatehouse', wires: ['closed', 'open', 'none'], sent: true, perTick: '1' },
  { room: '', wires: ['closed', 'closed', 'none'], sent: false, perTick: '0' },
];

const roomY = (index: number) => 52 + index * 72;
const feedY = (index: number) => 112 + index * 30;

function Picture({ step }: PictureProps) {
  const { room, wires, sent, perTick } = STEPS[step];
  const inRender = step === 4;
  const clean = step >= 5;
  const gone = step === 7;
  const leak = step === 2 || step === 3;
  return (
    <Canvas>
      <Words x={16} y={28} tone={clean ? 'ok' : leak || inRender ? 'bad' : 'plain'}>
        {clean ? 'effect with a cleanup' : inRender ? 'subscribe during render' : leak ? 'effect without a cleanup' : 'subscribe in an effect'}
      </Words>

      {ROOMS.map((name, index) => {
        const wire = wires[index];
        const old = leak && name !== room;
        const arrived = sent && wire === 'open';
        return (
          <g key={name}>
            <Box x={16} y={roomY(index)} w={110} h={48} label={name} sub={wire === 'open' ? 'sends' : wire === 'closed' ? 'closed' : ''} ghost={wire === 'closed'} tone={wire === 'open' ? (old ? 'bad' : 'ok') : wire === 'closed' ? 'dim' : 'plain'} />
            <Line from={[130, roomY(index) + 24]} to={[316, feedY(index)]} tone={old || inRender ? 'bad' : 'ok'} hidden={wire !== 'open'} />
            <Dot x={arrived ? 304 : 142} y={arrived ? feedY(index) : roomY(index) + 24} tone={old || inRender ? 'bad' : 'ok'} hidden={wire !== 'open'} />
          </g>
        );
      })}
      {[1, 2, 3].map((extra) => {
        // Each message is at another point of its own line.
        const way = inRender ? (174 - extra * 30) / 186 : 0.06;
        return (
          <g key={extra}>
            <Line from={[130, 76 + extra * 7]} to={[316, 112 + extra * 20]} tone="bad" hidden={!inRender} />
            <Dot x={130 + way * 186} y={76 + extra * 7 + way * (36 + extra * 13)} tone="bad" hidden={!inRender} />
          </g>
        );
      })}

      <Box x={320} y={96} w={144} h={92} label={gone ? 'removed' : 'RoomFeed'} sub={gone ? 'no listener left' : room} ghost={gone} tone={gone ? 'dim' : sent ? 'active' : 'plain'} />
      <Words x={392} y={214} anchor="middle" small tone="dim">
        messages each second
      </Words>
      <Words x={392} y={238} anchor="middle" tone={leak || inRender ? 'bad' : 'ok'}>
        {perTick}
      </Words>
      <Words x={16} y={286} small tone="bad" hidden={!leak}>
        two lines go to rooms you left
      </Words>
      <Words x={16} y={286} small tone="bad" hidden={!inRender}>
        message, render, one more line, more messages
      </Words>
      <Words x={16} y={286} small tone="ok" hidden={!clean || gone}>
        the old line was closed first
      </Words>
    </Canvas>
  );
}

export const subscribeListenScene: Scene = {
  id: 'subscribe-listen',
  title: 'Open lines to a chat room',
  question: 'Why do messages from the old room keep coming?',
  lessons: ['i09'],
  Picture,
  limits:
    'The rooms send once a second here only as an example. In development, StrictMode opens, closes and opens the line once at the start, to show a missing cleanup. The lesson stops the render example after 20 lines.',
  steps: [
    { title: 'Subscribe', caption: 'After the first commit, the effect opens a line to the room "north wall" and leaves a listener there.' },
    { title: 'Listen', caption: 'Each time the room sends a message, the listener adds it to the state, and RoomFeed renders with one more message.' },
    { title: 'Switch twice, no cleanup', caption: 'You go to the gatehouse, then to the kitchens. Each time the effect opens a new line. It never closes the old one.' },
    { title: 'All of them talk', caption: 'Three lines are open, so three messages arrive each second. Two come from rooms you left.' },
    { title: 'Worse: in render', caption: 'Here the component subscribes while it renders. Each message makes it render, and each render opens one more line. It gets faster and faster.' },
    { title: 'Unsubscribe', caption: 'Now the effect returns a cleanup. You go from the north wall to the gatehouse: React first closes the old line, then opens the new one.' },
    { title: 'One room, one message', caption: 'Only the gatehouse can reach RoomFeed. However often you switch, one line is open.' },
    { title: 'Leave the page', caption: 'RoomFeed is removed. React calls the cleanup one last time, and no line stays open.' },
  ],
};
