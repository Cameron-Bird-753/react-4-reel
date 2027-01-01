// Scene: state, class, transition: who draws the motion (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const START = 30;
const END = 340;
const CARD_X = [START, START, START, 185, END, START, START, START];
const FRAMES = [0, 0, 0, 9, 18, 0, 0, 0];

function Picture({ step }: PictureProps) {
  const fresh = step >= 6;
  const rest = step === 0 || step === 5;
  const open = step >= 2 && step !== 5;
  return (
    <Canvas>
      <Words x={20} y={26} small tone="dim">React</Words>
      <Box x={20} y={36} w={120} h={38} label={rest ? 'open: false' : 'open: true'} tone={step === 1 ? 'active' : 'plain'} />
      <Line from={[144, 55]} to={[168, 55]} arrow tone={step === 1 ? 'active' : 'dim'} />
      <Box x={172} y={36} w={112} h={38} label={rest ? 'no render' : '1 render'} tone={step === 1 ? 'active' : 'plain'} />
      <Line from={[288, 55]} to={[312, 55]} arrow tone={step === 2 ? 'active' : 'dim'} />
      <Box x={316} y={36} w={144} h={38} label={fresh ? 'new element' : open ? 'class="card open"' : 'class="card"'} tone={fresh ? 'bad' : step === 2 ? 'active' : 'plain'} />

      <Words x={20} y={108} small tone="dim">the page</Words>
      <Line from={[20, 184]} to={[460, 184]} />
      <Words x={START} y={204} small tone="dim">start</Words>
      <Words x={END} y={204} small tone="dim">end</Words>
      {[0, 1, 2].map((ghost) => (
        <Box key={ghost} x={START + 52 * ghost} y={124} w={108} h={50} label="" tone="dim" ghost hidden={step !== 3} />
      ))}
      {/* The first card glides; later it goes, and another one is there at once. */}
      <Box x={CARD_X[step]} y={fresh ? 96 : 124} w={108} h={50} label="card A" tone={step === 3 ? 'active' : 'plain'} hidden={fresh} />
      <Box x={END} y={124} w={108} h={50} label="card B" sub="new" tone="bad" hidden={step < 7} />
      <Words x={START} y={156} small tone="bad" hidden={step !== 6}>card A is taken out of the page</Words>
      <Words x={START} y={156} small tone="bad" hidden={step !== 7}>card B has no start place</Words>

      <Words x={20} y={236} small tone="dim">the browser</Words>
      {Array.from({ length: 18 }, (_, frame) => (
        <rect key={frame} className={`v-move ${frame < FRAMES[step] && !fresh ? 'v-fill-active' : 'v-fill-dim'}`} x={20 + frame * 15} y={246} width={9} height={22} rx={2} />
      ))}
      <Words x={302} y={263} small tone={step === 3 ? 'active' : 'plain'}>
        {fresh ? '0 frames between' : step < 2 || rest ? 'nothing to draw' : step === 2 ? 'has not drawn it yet' : step === 3 ? 'draws the frames' : '18 frames'}
      </Words>
    </Canvas>
  );
}

export const pageMovesScene: Scene = {
  id: 'page-moves',
  title: 'How does a page move?',
  question: 'Who draws the frames when something glides over the page?',
  lessons: ['b16', 'b10'],
  Picture,
  limits:
    'The 18 frames are an example: 300 ms on a screen with 60 frames a second. There are other ways to move. A CSS animation with @keyframes, or a transition with @starting-style, can also run on a new element. An element that was display: none also has no start place. An element that leaves cannot glide out with a transition alone: your code must keep it until the motion ends, or use a view transition. If the user asks for reduced motion, leave the glide out; the end place stays the same.',
  steps: [
    { title: 'At rest', caption: 'The card stands at the start. Its CSS has two places, one for "card" and one for "card open", and a transition of 300 ms.' },
    { title: 'The state changes', caption: 'A click sets open to true. React calls the component once. The new result says: the class should be "card open".' },
    { title: 'React changes the class', caption: 'In the commit React writes the new class to the same element. That is all React does. The card has not moved yet.' },
    { title: 'The browser takes over', caption: 'The browser sees a new place for an element that it knows, and a transition. So it draws the frames between the two places. React does not run for these frames.' },
    { title: 'The card has arrived', caption: 'One render, many frames. This is why a CSS transition needs no timer and no state for each small move.' },
    { title: 'Back to the start', caption: 'We close the card and start again. It stands at the start, and open is false.' },
    { title: 'Now with a new key', caption: 'This time the same click also changes the key of the card. In one commit, React takes the old element out of the page and puts another one in. The picture shows this in two steps.' },
    { title: 'A jump, no glide', caption: 'Card B is new, so the browser knows no earlier place for it. It stands at the end at once. If a part should glide, let it keep its key and its place in the tree.' },
  ],
};
