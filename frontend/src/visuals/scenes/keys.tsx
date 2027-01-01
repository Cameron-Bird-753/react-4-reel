// Scene: what a key keeps together (visuals-spec section 1).
import { Box, Canvas, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const rowY = (row: number) => 62 + row * 64;

function Picture({ step }: PictureProps) {
  const byId = step >= 3;
  // Milk is at the top in the data from step 1, and again from step 4.
  const added = step === 1 || step === 2 || step >= 4;
  // With the index as the key, the inputs stay where they were.
  const inputMoves = byId && added;
  const apples = added ? 1 : 0;
  const wrong = step === 2;
  const keys = byId ? { milk: 'milk', apples: 'apples', bread: 'bread' } : { milk: '0', apples: added ? '1' : '0', bread: added ? '2' : '1' };
  return (
    <Canvas>
      <Words x={20} y={30} tone={byId ? 'ok' : 'warn'}>
        {byId ? 'key = item.id' : 'key = index'}
      </Words>
      <Words x={212} y={30} small tone="dim">
        from your data
      </Words>
      <Words x={350} y={30} small tone="dim">
        typed text
      </Words>

      <Box x={212} y={rowY(0)} w={110} label="Milk" tone="active" hidden={!added} />
      <Box x={212} y={rowY(apples)} w={110} label="Apples" />
      <Box x={212} y={rowY(apples + 1)} w={110} label="Bread" />

      <Words x={20} y={rowY(0) + 26} hidden={!added}>
        {`key ${keys.milk}`}
      </Words>
      <Words x={20} y={rowY(apples) + 26}>
        {`key ${keys.apples}`}
      </Words>
      <Words x={20} y={rowY(apples + 1) + 26}>
        {`key ${keys.bread}`}
      </Words>

      <Box x={350} y={rowY(inputMoves ? 1 : 0)} w={110} label="ripe ones" tone={wrong ? 'bad' : byId ? 'ok' : 'plain'} />
      <Box x={350} y={rowY(inputMoves ? 2 : 1)} w={110} label="" />
      <Box x={350} y={rowY(inputMoves ? 0 : 2)} w={110} label="" tone="active" hidden={!(added && step !== 1)} />
      <Words x={212} y={278} tone="bad" hidden={!wrong}>
        the note is now on Milk
      </Words>
      <Words x={212} y={278} tone="ok" hidden={step < 4}>
        the note stays with Apples
      </Words>
    </Canvas>
  );
}

export const keysScene: Scene = {
  id: 'keys',
  title: 'What a key holds together',
  question: 'Why does typed text jump to another row?',
  lessons: ['b15', 'a01'],
  clip: 'rows',
  Picture,
  steps: [
    { title: 'Two rows', caption: 'The key is the position. Someone typed "ripe ones" in the row of Apples. That text lives in the input, not in your data.' },
    { title: 'Add Milk on top', caption: 'The new list is Milk, Apples, Bread. By position, Milk now has key 0, which Apples had before.' },
    { title: 'React matches the keys', caption: 'React finds key 0 in both lists and keeps the same row and its input. It only changes the word to Milk. The note is now beside the wrong item.' },
    { title: 'Again, with ids', caption: 'Start again. This time the key is the id of the item, so it belongs to the item and not to the place.' },
    { title: 'Add Milk on top', caption: 'The key "milk" is new, so React makes a new row. The rows "apples" and "bread" move down with their inputs.' },
    { title: 'The rule', caption: 'A key says which row is the same one as before. Use an id from your data when rows can be added, removed or sorted.' },
  ],
};
