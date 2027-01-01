// Scene: what the dependency list decides (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const colX = (column: number) => 122 + column * 68;
const ROW_Y = [76, 138, 200];
const HEADS = ['first', 'tick', 'tick', 'step 5'];
// In which render each effect runs.
const RUNS = [
  [true, true, true, true],
  [true, false, false, false],
  [true, false, false, true],
];

function Picture({ step }: PictureProps) {
  const object = step === 6;
  // The newest render; -1 before the first one.
  const now = Math.min(step - 1, 3);
  const names = ['no list', '[ ]', object ? '[options]' : '[step]'];
  const result = step === 5;
  return (
    <Canvas>
      <Words x={16} y={34} small tone="dim">
        render:
      </Words>
      <Box x={colX(Math.max(now, 0)) - 5} y={14} w={66} h={236} label="" tone="active" ghost hidden={now < 0} />
      {HEADS.map((head, column) => (
        <Words key={column} x={colX(column) + 28} y={34} anchor="middle" small tone={column === now ? 'active' : 'dim'} hidden={column > now}>
          {head}
        </Words>
      ))}
      {ROW_Y.map((y, row) => {
        const runs = RUNS[row].map((value) => value || (object && row === 2));
        const count = runs.filter((value, column) => value && column <= now).length;
        const tone = row === 0 || (object && row === 2) ? 'warn' : 'ok';
        return (
          <g key={row}>
            <Words x={16} y={y + 6} tone={object && row === 2 ? 'bad' : 'plain'}>
              {names[row]}
            </Words>
            <Line from={[colX(0), y]} to={[colX(3) + 56, y]} />
            {runs.map((value, column) => (
              <Box
                key={column}
                x={colX(column)}
                y={column > now || !value ? y - 40 : y - 17}
                w={56}
                h={34}
                label="run"
                tone={tone}
                hidden={!value || column > now}
              />
            ))}
            <Words x={464} y={y + 6} anchor="end" hidden={now < 0 || result}>
              {`${count} run${count === 1 ? '' : 's'}`}
            </Words>
            <Words x={464} y={y + 6} anchor="end" tone={row === 1 ? 'bad' : 'ok'} hidden={!result}>
              {row === 1 ? 'adds 1' : 'adds 5'}
            </Words>
          </g>
        );
      })}
      <Words x={240} y={282} anchor="middle" tone="bad" hidden={!result}>
        [ ] still has the old step
      </Words>
      <Words x={240} y={282} anchor="middle" tone="bad" hidden={!object}>
        a new object in each render
      </Words>
    </Canvas>
  );
}

export const effectWhenScene: Scene = {
  id: 'effect-when',
  title: 'When does an effect run?',
  question: 'What does the list at the end of useEffect do?',
  lessons: ['b17'],
  Picture,
  limits:
    'In development, StrictMode runs each effect one extra time after the first render. Before an effect runs again, React calls its cleanup. Each example effect is its own small clock with a cleanup.',
  steps: [
    { title: 'Three effects', caption: 'Each effect starts a timer that adds "step" to a clock. They are the same, except for the list at the end: no list, an empty list, or [step].' },
    { title: 'The first render', caption: 'After the first render every effect runs, whatever its list says.' },
    { title: 'The clock ticks', caption: 'A tick changes the seconds, so the component renders. Only the effect without a list runs again. It runs after every render.' },
    { title: 'Another tick', caption: 'The same again. The list [step] is equal to last time, so React leaves that effect alone. An empty list has nothing that could change.' },
    { title: 'The step changes', caption: 'Someone picks 5 in place of 1. React compares the lists: step is different, so the effect with [step] runs again.' },
    { title: 'Who knows the new step?', caption: 'The effect with the empty list never ran again. Its timer still adds 1. The list must name each value from the component that the effect reads.' },
    { title: 'An object in the list', caption: 'Put an object made in the render into the list, and it is a new one each time. Now this effect runs after every render too. If it also sets state to a new value each time, it never stops.' },
  ],
};
