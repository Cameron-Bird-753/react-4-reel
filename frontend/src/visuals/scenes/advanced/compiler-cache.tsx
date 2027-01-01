// Scene: what the React Compiler adds to a component (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const ITEMS = [
  { name: 'visible', value: 'list', reads: 'filter' },
  { name: 'onSelect', value: 'function', reads: 'nothing' },
  { name: 'rows', value: 'JSX', reads: 'visible, selected' },
];
const rowY = (row: number) => 82 + row * 68;

// The version of each value, and which of them this render made again.
type Run = { event: string; versions: number[]; made: boolean[]; cached: boolean };
const RUNS: Record<number, Run> = {
  0: { event: 'a row is selected', versions: [2, 2, 2], made: [true, true, true], cached: false },
  2: { event: 'not running yet', versions: [0, 0, 0], made: [false, false, false], cached: true },
  3: { event: 'the first render', versions: [1, 1, 1], made: [true, true, true], cached: true },
  4: { event: 'a row is selected', versions: [1, 1, 2], made: [false, false, true], cached: true },
  5: { event: 'the filter changes', versions: [2, 1, 3], made: [true, false, true], cached: true },
};

function Picture({ step }: PictureProps) {
  const run = RUNS[step];
  const building = !run;
  const skipped = step === 6;
  const cached = run?.cached ?? false;
  return (
    <Canvas>
      <Box x={14} y={14} w={180} h={38} label={run?.event ?? ''} tone="warn" hidden={building} />
      <Words x={466} y={38} anchor="end" tone={cached ? 'ok' : 'dim'} hidden={building}>
        {cached ? 'with the compiler' : 'without the compiler'}
      </Words>
      {ITEMS.map(({ name, value, reads }, row) => {
        const y = rowY(row);
        const made = run?.made[row] ?? false;
        const version = run?.versions[row] ?? 0;
        return (
          <g key={name}>
            <Box x={14} y={y} w={96} h={46} label={name} hidden={building} />
            <Words x={120} y={y + 18} small tone="dim" hidden={building}>
              reads
            </Words>
            <Words x={120} y={y + 38} small hidden={building}>
              {reads}
            </Words>
            <Box x={248} y={y - 4} w={124} h={54} label="" ghost tone="ok" hidden={!cached} />
            {[1, 2, 3].map((number) => (
              <Box
                key={number}
                x={version >= number ? 254 : 14}
                y={y + 2}
                w={112}
                h={42}
                label={`${value} ${number}`}
                tone={made ? 'active' : 'ok'}
                hidden={version !== number}
              />
            ))}
            <Words x={382} y={y + 29} small tone={made ? 'active' : 'ok'} hidden={version === 0}>
              {made ? (step === 3 ? 'made' : 'made again') : 'kept'}
            </Words>
          </g>
        );
      })}
      <Words x={310} y={70} anchor="middle" small tone="ok" hidden={!cached}>
        kept answers
      </Words>

      <Words x={240} y={60} anchor="middle" small tone="dim" hidden={!building}>
        before the app runs
      </Words>
      <Box x={14} y={110} w={124} h={60} label={skipped ? 'Card' : 'Grid'} sub="your code" hidden={!building} />
      <Line from={[142, 140]} to={[174, 140]} arrow tone="active" hidden={!building} />
      <Box x={178} y={100} w={124} h={80} label="Compiler" sub={skipped ? 'skips it' : 'adds a cache'} tone={skipped ? 'bad' : 'active'} hidden={!building} />
      <Line from={[306, 140]} to={[338, 140]} arrow tone={skipped ? 'bad' : 'ok'} hidden={!building} />
      <Box
        x={building ? 342 : 178}
        y={110}
        w={124}
        h={60}
        label={skipped ? 'Card' : 'Grid'}
        sub={skipped ? 'no cache' : '+ kept answers'}
        tone={skipped ? 'bad' : 'ok'}
        hidden={!building}
      />
      <Words x={14} y={206} small tone="bad" hidden={!skipped}>
        reads a ref in render, writes to a prop
      </Words>
      <Words x={466} y={238} anchor="end" small tone="bad" hidden={!skipped}>
        the bug is still in it
      </Words>
    </Canvas>
  );
}

export const compilerCacheScene: Scene = {
  id: 'compiler-cache',
  title: 'Code in, kept answers out',
  question: 'What does the React Compiler add to my code?',
  lessons: ['a03'],
  Picture,
  limits:
    'The compiler is a build step that you choose to add. It works with React 17, 18 and 19, and this app does not use it. It keeps the whole list of rows as one answer, not one answer for each row.',
  steps: [
    { title: 'Without the compiler', caption: 'A row is selected, so Grid renders again. It makes all three values again, also the filtered list and the function, which did not need it.' },
    { title: 'The code goes through', caption: 'The compiler reads Grid when the app is built, before it runs. It writes the component again, with a cache in it. You write no memo by hand.' },
    { title: 'What the cache knows', caption: 'The compiler saw what each value reads. The list reads the filter. The function reads nothing that changes. The rows read the list and the selected row, and also the function, which stays the same.' },
    { title: 'The first render', caption: 'Nothing is kept yet, so all three are made and put in the cache. A cache does not make the first render faster.' },
    { title: 'A row is selected', caption: 'Only the selected row changed. The list and the function are kept. The rows read the selected row, so they are made again.' },
    { title: 'The filter changes', caption: 'The list reads the filter, so it is made again. The rows read the list, so they are too. When the inputs are new, the work has to be done.' },
    { title: 'Where it cannot help', caption: 'Card writes to a prop and reads a ref while it renders. That breaks the Rules of React, so the compiler leaves Card as it is. There is no speed-up, and the bug stays.' },
  ],
};
