// Scene: how two versions of a file become one diff (visuals-spec section 1).
import { Canvas, Move, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

// One line of the diff. `old` and `next` are its places in the two files;
// a line that did not change is in both.
type DiffLine = { text: string; old?: number; next?: number };
const LINES: readonly DiffLine[] = [
  { text: 'function List() {', old: 0, next: 0 },
  { text: 'const list = useRows();', old: 1 },
  { text: 'const rows = useRows();', next: 1 },
  { text: 'setInterval(load, 1000);', next: 2 },
  { text: 'return <ul>', old: 2, next: 3 },
  { text: '<li key={row.id}>', old: 3 },
  { text: '<li key={index}>', next: 4 },
  { text: '{row.text}</li>', old: 4, next: 5 },
];
const sideY = (index: number) => 70 + index * 32;
const diffY = (index: number) => 62 + index * 27;

function Row({ x, y, text, tone, hidden }: { x: number; y: number; text: string; tone: Tone; hidden?: boolean }) {
  return (
    <Move x={x} y={y} hidden={hidden}>
      <rect className={`v-box v-${tone}`} x={-8} y={-17} width={220} height={23} rx={4} />
      <text className="v-text v-small">{text}</text>
    </Move>
  );
}

function Picture({ step }: PictureProps) {
  const shown = (line: DiffLine): Tone => {
    const mark = line.old !== undefined && line.next !== undefined ? 'dim' : line.old !== undefined ? 'bad' : 'ok';
    if (step === 4) return line.text.startsWith('const') ? 'active' : 'dim';
    if (step === 5) return line.text.startsWith('<li') ? 'active' : 'dim';
    if (step === 6) return line.text.startsWith('set') ? 'active' : 'dim';
    return mark;
  };
  return (
    <Canvas>
      <Words x={20} y={28} small tone="dim" hidden={step > 2}>the old file</Words>
      <Words x={254} y={28} small tone="dim" hidden={step > 2}>the new file</Words>
      <Words x={44} y={28} small tone="dim" hidden={step < 3}>the diff</Words>
      {LINES.map((line, index) => {
        const target = { x: 44, y: diffY(index) };
        const wait = step < 3;
        const mark = line.old !== undefined && line.next !== undefined ? '' : line.old !== undefined ? '−' : '+';
        const early: Tone = step === 1 && !mark ? 'active' : step === 2 && mark ? (line.old !== undefined ? 'bad' : 'ok') : 'plain';
        return (
          <g key={line.text}>
            {line.old !== undefined && (
              <Row x={wait ? 20 : target.x} y={wait ? sideY(line.old) : target.y} text={line.text} tone={wait ? early : shown(line)} />
            )}
            {line.next !== undefined && (
              <Row x={wait ? 254 : target.x} y={wait ? sideY(line.next) : target.y} text={line.text} tone={wait ? early : shown(line)} hidden={!wait && line.old !== undefined} />
            )}
            <Words x={22} y={target.y} tone={line.old !== undefined ? 'bad' : 'ok'} hidden={wait || mark === ''}>{mark || ' '}</Words>
          </g>
        );
      })}
      <Words x={278} y={diffY(0)} small tone="dim" hidden={step !== 3}>no mark: not changed</Words>
      <Words x={278} y={diffY(1)} small tone="bad" hidden={step !== 3}>minus: taken out</Words>
      <Words x={278} y={diffY(2)} small tone="ok" hidden={step !== 3}>plus: put in</Words>
      <Words x={278} y={diffY(1)} small tone="active" hidden={step !== 4}>a new name</Words>
      <Words x={278} y={diffY(2)} small tone="active" hidden={step !== 4}>the same work</Words>
      <Words x={278} y={diffY(5)} small tone="bad" hidden={step !== 5}>each row had its own id</Words>
      <Words x={278} y={diffY(6)} small tone="bad" hidden={step !== 5}>now it has only a place</Words>
      <Words x={278} y={diffY(3)} small tone="bad" hidden={step !== 6}>what stops this timer?</Words>
      <Words x={278} y={diffY(4)} small tone="bad" hidden={step !== 6}>no line says it</Words>
      <Words x={20} y={288} small hidden={step > 2} tone={step === 0 ? 'plain' : 'active'}>
        {['two versions of one file', 'three lines are the same in both files', 'red: only in the old file, green: only in the new one'][Math.min(step, 2)]}
      </Words>
      <Words x={44} y={288} small tone="active" hidden={step < 3}>
        {['one list, in the order of the file', 'two marked lines, the same work', 'two marked lines, another behaviour', 'ask also for the line that is missing'][Math.max(step, 3) - 3]}
      </Words>
    </Canvas>
  );
}

export const readADiffScene: Scene = {
  id: 'read-a-diff',
  title: 'Two files become one diff',
  question: 'What do the plus and minus lines tell me?',
  lessons: ['r08'],
  Picture,
  limits: 'The code is shortened: the timer stands in an effect in the real file. A diff also has lines with the file name and the line numbers, and it shows only a few lines around each change.',
  steps: [
    { title: 'Before and after', caption: 'Left is the file as it was, right is the file with the change. You could compare them line by line with your eyes, but a diff does that for you.' },
    { title: 'What stayed', caption: 'Some lines are in both files. A diff shows a few of them without a mark, so that you know where you are.' },
    { title: 'What went, what came', caption: 'Some lines are only in the old file, and some are only in the new one. There is no mark for "changed": a changed line goes out and comes in again.' },
    { title: 'One list', caption: 'The diff puts all of it in one list. Minus means taken out, plus means put in. A minus with a plus under it is often one line that was changed.' },
    { title: 'A new name', caption: 'list is now called rows. The line goes out and comes in, but it does the same work. Look at such pairs quickly.' },
    { title: 'A new behaviour', caption: 'This pair looks just as small, but the key is now the index. When the order changes, a row gets the state of another row. Ask what a line does, not how big it is.' },
    { title: 'The line that is not there', caption: 'A timer came in. A diff cannot show you a line that was forgotten, so you must ask: who stops this timer? Here nobody does.' },
  ],
};
