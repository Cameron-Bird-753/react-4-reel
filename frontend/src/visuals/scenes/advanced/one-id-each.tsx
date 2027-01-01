// Scene: one id for each copy with useId (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const ROWS = [40, 172];

function Picture({ step }: PictureProps) {
  const two = step >= 1;
  const own = step >= 3;
  const clicked = step === 2 || step === 4;
  const wrong = step === 2;
  const ids = own ? ['r1', 'r2'] : ['name', 'name'];
  const focusRow = wrong ? 0 : 1;
  return (
    <Canvas>
      {ROWS.map((y, row) => {
        const hidden = row === 1 && !two;
        const focused = clicked && focusRow === row;
        const clash = (step === 1 || wrong) && row === 1;
        return (
          <g key={y}>
            <Words x={20} y={y - 12} small tone="dim" hidden={hidden}>
              {row === 0 ? 'copy A' : 'copy B'}
            </Words>
            <Box x={20} y={y} w={130} h={54} label="Name" sub={`label for: ${ids[row]}`} tone={own ? 'ok' : 'plain'} hidden={hidden} />
            <Box
              x={row === 1 && !two ? 20 : 300}
              y={y}
              w={160}
              h={54}
              label="input"
              sub={`id: ${ids[row]}`}
              tone={focused ? (wrong ? 'bad' : 'ok') : clash ? 'warn' : own ? 'ok' : 'plain'}
              hidden={hidden}
            />
            <Line from={[154, y + 27]} to={[296, y + 27]} arrow tone="ok" hidden={row === 1 && !own} />
            <Box x={300} y={y + 62} w={160} h={34} label={`hint ${ids[row]}-hint`} tone="active" hidden={step !== 5} />
            <Words x={290} y={y + 84} anchor="end" small tone="active" hidden={step !== 5}>
              described by
            </Words>
          </g>
        );
      })}
      <Line from={[154, ROWS[1] + 20]} to={[296, ROWS[0] + 46]} arrow tone="bad" hidden={step !== 1 && !wrong} />
      <Dot x={136} y={ROWS[1] + 14} tone="warn" hidden={!clicked} />
      <Words x={150} y={ROWS[1] - 12} anchor="end" small tone="warn" hidden={!clicked}>
        click
      </Words>
      <Words x={460} y={ROWS[focusRow] - 12} anchor="end" small tone={wrong ? 'bad' : 'ok'} hidden={!clicked}>
        the cursor is here
      </Words>
      <Words x={20} y={270} tone="bad" hidden={!wrong}>
        wrong field: the first id "name" wins
      </Words>
      <Words x={20} y={270} tone="ok" hidden={step !== 4}>
        the right field
      </Words>
    </Canvas>
  );
}

export const oneIdEachScene: Scene = {
  id: 'one-id-each',
  title: 'A name tag for each copy',
  question: 'Why does a label put the cursor in the wrong field?',
  lessons: ['a10'],
  Picture,
  limits:
    'r1 and r2 stand for the ids that useId makes. The real text looks different, and it changed between versions of React, so do not build on how it looks. useId is not for keys in a list.',
  steps: [
    { title: 'A label and its field', caption: 'The label says "for: name", and the input has the id "name". A click on the label puts the cursor in the input.' },
    { title: 'The same part, twice', caption: 'The component is used a second time. The id is written in the code, so copy B also has the id "name". Both labels now point at the first input.' },
    { title: 'Click the second label', caption: 'The browser looks for the id "name" and takes the first one it finds. The cursor goes to copy A, and the input of copy B has no label.' },
    { title: 'Ask for an id', caption: 'Each copy calls useId. Each copy gets its own id, and the id stays the same in every later render. The label and the input use it together.' },
    { title: 'Click again', caption: 'The label of copy B points at r2, and only one input has that id. The cursor goes to the right field.' },
    { title: 'One id, more names', caption: 'One useId is enough for a whole field. Add a word to it for the hint, so that a screen reader can find the right hint too.' },
  ],
};
