// Scene: timers that pile up without a cleanup (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

type TimerState = 'none' | 'on' | 'off';

const STEPS: { clean: boolean; runs: number; timers: [TimerState, TimerState, TimerState] }[] = [
  { clean: false, runs: 1, timers: ['on', 'none', 'none'] },
  { clean: false, runs: 2, timers: ['on', 'on', 'none'] },
  { clean: false, runs: 3, timers: ['on', 'on', 'on'] },
  { clean: true, runs: 1, timers: ['on', 'none', 'none'] },
  { clean: true, runs: 2, timers: ['off', 'on', 'none'] },
  { clean: true, runs: 3, timers: ['off', 'off', 'on'] },
  { clean: true, runs: 3, timers: ['off', 'off', 'off'] },
];

function Picture({ step }: PictureProps) {
  const { clean, runs, timers } = STEPS[step];
  const running = timers.filter((timer) => timer === 'on').length;
  const gone = step === 6;
  return (
    <Canvas>
      <Words x={20} y={30} tone={clean ? 'ok' : 'bad'}>
        {clean ? 'with a cleanup' : 'without a cleanup'}
      </Words>
      <Box x={20} y={112} w={130} h={64} label="Clock" sub={gone ? 'removed' : `effect run ${runs}`} tone={gone ? 'dim' : 'active'} ghost={gone} />
      {timers.map((timer, index) => {
        const y = 54 + index * 70;
        return (
          <g key={index}>
            <Line from={[154, 144]} to={[222, y + 24]} tone={timer === 'on' ? 'active' : 'dim'} arrow hidden={timer !== 'on'} />
            <Box
              x={226}
              y={y}
              w={124}
              h={48}
              label={`Timer ${index + 1}`}
              sub={timer === 'off' ? 'stopped' : 'ticking'}
              ghost={timer === 'off'}
              tone={timer === 'off' ? 'dim' : running > 1 ? 'bad' : 'ok'}
              hidden={timer === 'none'}
            />
          </g>
        );
      })}
      <Words x={416} y={126} anchor="middle" small tone="dim">
        each second
      </Words>
      <Words x={416} y={156} anchor="middle" tone={running > 1 ? 'bad' : 'ok'}>
        {`+${running}`}
      </Words>
    </Canvas>
  );
}

export const effectCleanupScene: Scene = {
  id: 'effect-cleanup',
  title: 'Timers that pile up',
  question: 'Why does the clock run faster each time?',
  lessons: ['b18', 'b17', 'i08'],
  clip: 'cleanup',
  Picture,
  steps: [
    { title: 'First run', caption: 'The effect starts a timer. It adds 1 each second. All is well.' },
    { title: 'The effect runs again', caption: 'A dependency changed, so the effect runs again and starts a second timer. Nobody stopped the first one.' },
    { title: 'And again', caption: 'Three timers tick at the same time. The clock now adds 3 each second.' },
    { title: 'Now with a cleanup', caption: 'The effect returns a function that stops its own timer. The first run looks the same.' },
    { title: 'Clean up, then run', caption: 'Before the effect runs again, React calls the cleanup of the last run. Timer 1 stops. Then timer 2 starts.' },
    { title: 'Always one', caption: 'The same happens each time. However often the effect runs, only one timer ticks.' },
    { title: 'Leaving the page', caption: 'When the component is removed, React calls the cleanup a last time. No timer stays behind.' },
  ],
};
