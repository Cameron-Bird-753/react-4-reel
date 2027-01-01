// Scene: state is a snapshot per render (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

function Picture({ step }: PictureProps) {
  const updater = step === 5;
  const calls = updater ? ['setCount(n => n + 1)', 'setCount(n => n + 1)'] : ['setCount(count + 1)', 'setCount(count + 1)'];
  const queued = updater ? 'n => n + 1' : 'set to 1';
  const second = step >= 4;
  return (
    <Canvas>
      <Box x={16} y={16} w={216} h={268} label="" tone={step === 0 ? 'active' : 'plain'} />
      <Words x={124} y={42} anchor="middle">
        Render 1
      </Words>
      <Box x={64} y={54} w={120} h={38} label="count = 0" tone="warn" />
      <Words x={28} y={124} small tone="dim">
        the click handler:
      </Words>
      {calls.map((call, index) => (
        <Words key={index} x={28} y={152 + index * 28} small tone={step === index + 1 || updater ? 'active' : 'plain'}>
          {call}
        </Words>
      ))}
      <Words x={28} y={208} small tone={step === 3 ? 'active' : 'plain'}>
        console.log(count)
      </Words>
      <Words x={28} y={250} small tone="bad" hidden={step < 3 || updater}>
        prints 0
      </Words>

      <Words x={356} y={42} anchor="middle" small tone="dim">
        queue for the next render
      </Words>
      <Box x={256} y={54} w={98} label={queued} hidden={step < 1} tone={step === 1 ? 'active' : 'plain'} />
      <Box x={362} y={54} w={98} label={queued} hidden={step < 2} tone={step === 2 ? 'active' : 'plain'} />
      <Line from={[356, 102]} to={[356, 146]} arrow tone="active" hidden={!second} />
      <Box x={276} y={152} w={160} h={100} label="" hidden={!second} tone="active" />
      <Words x={356} y={180} anchor="middle" hidden={!second}>
        Render 2
      </Words>
      <Box x={296} y={194} w={120} h={38} label={`count = ${updater ? 2 : 1}`} tone={updater ? 'ok' : 'warn'} hidden={!second} />
    </Canvas>
  );
}

export const snapshotScene: Scene = {
  id: 'snapshot',
  title: 'Each render is a photo',
  question: 'Why does count not change right after setCount?',
  lessons: ['b12', 'a04'],
  Picture,
  steps: [
    { title: 'Render 1', caption: 'In this render, count is 0. The click handler is made in this render, so it sees this 0, like a photo.' },
    { title: 'First setCount', caption: 'count + 1 is 0 + 1. React puts "set to 1" in the queue. The count in the photo stays 0.' },
    { title: 'Second setCount', caption: 'count is still 0 in the photo, so this is 0 + 1 again. The queue now says "set to 1" twice.' },
    { title: 'Read count', caption: 'console.log(count) prints 0. Calling setCount does not change a variable that already exists.' },
    { title: 'Render 2', caption: 'The handler is finished. React works through the queue, 1 and then 1 again, and renders once with count = 1.' },
    { title: 'With an updater', caption: 'Pass a function instead: n => n + 1. React gives each one the newest value: 0 to 1, then 1 to 2. Now the result is 2.' },
  ],
};
