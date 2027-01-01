// Scene: useCallback needs someone who compares (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const STEPS = [
  { hook: false, memo: false, second: 'handler 2', renders: true, deps: false },
  { hook: true, memo: false, second: 'handler 1', renders: true, deps: false },
  { hook: true, memo: false, second: 'handler 1', renders: true, deps: false },
  { hook: true, memo: true, second: 'handler 1', renders: false, deps: false },
  { hook: true, memo: true, second: 'handler 2', renders: true, deps: true },
  { hook: false, memo: true, second: 'handler 2', renders: true, deps: false },
];

function Picture({ step }: PictureProps) {
  const { hook, memo, second, renders, deps } = STEPS[step];
  const same = second === 'handler 1';
  return (
    <Canvas>
      <Words x={20} y={30} tone={hook ? 'active' : 'dim'}>
        {hook ? (deps ? 'useCallback(fn, [text])' : 'useCallback(fn, [])') : 'a plain function'}
      </Words>
      <Words x={20} y={86} small>
        render 1
      </Words>
      <Words x={20} y={156} small>
        render 2
      </Words>
      <Box x={92} y={60} w={120} label="handler 1" tone="active" />
      <Box x={92} y={130} w={120} label={second} tone={same ? 'active' : 'warn'} />
      <Words x={152} y={120} anchor="middle" small tone={same ? 'ok' : 'bad'}>
        {same ? 'same' : 'different'}
      </Words>
      <Line from={[216, 150]} to={[300, 150]} arrow tone={same ? 'active' : 'warn'} />
      <Box x={304} y={112} w={156} h={76} label="Child" sub={renders ? 'renders' : 'skipped'} tone={renders ? 'bad' : 'ok'} />
      <Words x={382} y={100} anchor="middle" small tone={memo ? 'ok' : 'dim'}>
        {memo ? 'memo: compares' : 'no memo'}
      </Words>
      <Words x={240} y={236} anchor="middle" tone={renders ? 'bad' : 'ok'}>
        {renders ? 'nothing was saved' : 'one render was saved'}
      </Words>
      <Words x={240} y={264} anchor="middle" small tone="dim" hidden={step !== 2}>
        nobody looks at the handler
      </Words>
    </Canvas>
  );
}

export const callbackNothingScene: Scene = {
  id: 'callback-nothing',
  title: 'useCallback needs a partner',
  question: 'Why did useCallback change nothing?',
  lessons: ['o02', 'a02'],
  Picture,
  limits:
    'memo alone is enough when all props are simple values. useCallback also helps without memo when the function is a dependency of an effect.',
  steps: [
    { title: 'A plain handler', caption: 'The function is written in the component, so each render makes a new one. The child gets another handler each time.' },
    { title: 'Add useCallback', caption: 'Now React hands back the first function again. The code still writes a new function on each render, but it is thrown away.' },
    { title: 'The child renders all the same', caption: 'The parent rendered, so the child renders too. Nobody compared the two handlers. useCallback has saved nothing here.' },
    { title: 'Add memo to the child', caption: 'Now somebody compares. Same handler, same other props: React skips the child. The two work as a pair.' },
    { title: 'A dependency that always changes', caption: 'The handler depends on text, and text changes on each key. So there is a new function on each key, and memo cannot skip.' },
    { title: 'memo alone', caption: 'memo compares, but this handler is a new function each time, so it always finds a difference. When a memo child gets a function, that function must stay the same.' },
  ],
};
