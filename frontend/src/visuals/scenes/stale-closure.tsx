// Scene: a kept function keeps its old values (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const STEPS = [
  { code: 'useCallback(add, [])', count: 0, made: 1, carries: 'count = 0', result: '' },
  { code: 'useCallback(add, [])', count: 1, made: 1, carries: 'count = 0', result: '0 + 1 = 1' },
  { code: 'useCallback(add, [])', count: 1, made: 1, carries: 'count = 0', result: '' },
  { code: 'useCallback(add, [])', count: 1, made: 1, carries: 'count = 0', result: '0 + 1 = 1, again' },
  { code: 'useCallback(add, [count])', count: 1, made: 2, carries: 'count = 1', result: '1 + 1 = 2' },
  { code: 'setCount(n => n + 1), []', count: 2, made: 1, carries: 'nothing', result: 'newest n, 1 + 1 = 2' },
];

function Picture({ step }: PictureProps) {
  const { code, count, made, carries, result } = STEPS[step];
  const fixed = step >= 4;
  const stale = step === 2 || step === 3;
  return (
    <Canvas>
      <Words x={20} y={30} tone={fixed ? 'ok' : 'warn'}>
        {code}
      </Words>
      <Box x={20} y={60} w={180} h={64} label={`count = ${count}`} sub="on the screen now" tone={fixed ? 'ok' : 'active'} />
      <Box x={270} y={60} w={190} h={130} label="" tone={stale ? 'bad' : 'plain'} />
      <Words x={365} y={90} anchor="middle">
        {`add, from render ${made}`}
      </Words>
      <Box x={295} y={120} w={140} label={carries} tone={stale ? 'bad' : 'warn'} ghost={step === 5} />
      <Words x={365} y={182} anchor="middle" small tone="dim">
        its backpack
      </Words>
      <Line from={[266, 92]} to={[206, 92]} arrow tone={fixed ? 'ok' : stale ? 'bad' : 'active'} hidden={result === ''} />
      <Words x={240} y={236} anchor="middle" tone={step === 3 ? 'bad' : 'ok'} hidden={result === ''}>
        {result === '' ? ' ' : result}
      </Words>
      <Words x={240} y={264} anchor="middle" small tone="bad" hidden={step !== 3}>
        stuck at 1
      </Words>
    </Canvas>
  );
}

export const staleClosureScene: Scene = {
  id: 'stale-closure',
  title: 'The function with an old backpack',
  question: 'Why does the callback see an old value?',
  lessons: ['o03', 'b17'],
  Picture,
  steps: [
    { title: 'A function carries its values', caption: 'add is made in render 1 and uses count. It carries the count of that render with it, like something in a backpack: 0.' },
    { title: 'The first click', caption: 'add works out 0 + 1 and sets 1. The screen shows 1. Everything looks right.' },
    { title: 'The next render', caption: 'The dependency list is empty, so useCallback hands back the same old add. Its backpack still holds 0.' },
    { title: 'The second click', caption: 'add works out 0 + 1 again. The count is set to 1, which it is already. However often you click, it stays 1.' },
    { title: 'Fix 1: say what it uses', caption: 'With [count] in the list, a new add is made whenever count changes. Its backpack is up to date, so the next click sets 2. But the function is a new one each time.' },
    { title: 'Fix 2: carry nothing', caption: 'With the updater n => n + 1, React passes in the newest count. add needs no count of its own, so the empty list is honest.' },
  ],
};
