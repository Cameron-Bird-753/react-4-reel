// Scene: code that changes the page without React (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const LEFT = 20;
const RIGHT = 276;
const W = 184;

function Picture({ step }: PictureProps) {
  const edited = step === 1 || step === 2;
  const red = step >= 1 && step <= 3;
  const banner = step >= 4;
  const gone = step === 5 || step === 6;
  const good = step === 7;
  const rendered = step === 2 || step === 3;
  return (
    <Canvas>
      <Words x={LEFT} y={28} small tone="dim">
        what React remembers
      </Words>
      <Words x={RIGHT} y={28} small tone="dim">
        the page
      </Words>

      {/* Steps 1 to 4: the label. */}
      <Box x={LEFT} y={44} w={W} h={44} label="Clicked 0 times" hidden={banner || step === 3} />
      <Box x={RIGHT} y={44} w={W} h={44} label="Clicked 0 times" hidden={banner || step !== 0} />
      <Box x={RIGHT} y={edited ? 44 : 226} w={W} h={44} label="Done!" tone="bad" hidden={!edited} />
      <Box x={RIGHT} y={red ? 104 : 226} w={W} h={44} label="colour: red" sub="not known to React" tone="warn" hidden={!red} />
      <Box
        x={LEFT}
        y={step === 3 ? 44 : 160}
        w={W}
        h={44}
        label="Clicked 1 times"
        sub={step === 3 ? undefined : 'new render'}
        tone="active"
        ghost={step === 2}
        hidden={!rendered}
      />
      <Box x={step === 3 ? RIGHT : LEFT} y={step === 3 ? 44 : 160} w={W} h={44} label="Clicked 1 times" tone="active" hidden={step !== 3} />
      <Line from={[112, 156]} to={[112, 94]} arrow tone="active" hidden={step !== 2} />
      <Words x={124} y={130} small tone="active" hidden={step !== 2}>
        compare
      </Words>
      <Line from={[208, 66]} to={[270, 66]} arrow tone="active" hidden={step !== 3} />
      <Words x={RIGHT} y={176} small tone="bad" hidden={step !== 1}>
        written by your own code
      </Words>

      {/* Steps 5 to 8: the banner. */}
      <Box x={LEFT} y={70} w={W} h={50} label="Banner" sub={good ? 'hidden by state' : undefined} tone={good ? 'dim' : 'plain'} ghost={good} hidden={!banner} />
      <Box
        x={RIGHT}
        y={gone ? 226 : 70}
        w={W}
        h={50}
        label="Banner"
        sub={good ? 'removed by React' : gone ? 'removed by hand' : undefined}
        tone={gone ? 'bad' : good ? 'dim' : 'plain'}
        ghost={gone || good}
        hidden={!banner}
      />
      <Line from={[208, 95]} to={[270, 95]} arrow tone={good ? 'ok' : 'bad'} hidden={step !== 6 && !good} />
      <Words x={368} y={92} anchor="middle" tone="bad" hidden={step !== 6}>
        nothing here
      </Words>
      <Words x={LEFT} y={170} tone="bad" hidden={step !== 6}>
        NotFoundError
      </Words>
      <Words x={LEFT} y={170} tone="ok" hidden={!good}>
        both agree
      </Words>
    </Canvas>
  );
}

export const behindReactsBackScene: Scene = {
  id: 'behind-reacts-back',
  title: "Behind React's back",
  question: 'Why does my change to the page disappear?',
  lessons: ['b11'],
  Picture,
  limits:
    'A ref is the right tool for jobs that are not output, such as moving the focus or measuring a box. React keeps more than this list in memory.',
  steps: [
    { title: 'Both are the same', caption: 'React remembers what it rendered last. The page shows the same text.' },
    { title: 'Your code writes to the page', caption: 'A click handler finds the label and writes "Done!" in red. React does not see it. It still remembers "Clicked 0 times".' },
    { title: 'The counter goes up', caption: 'A new render says "Clicked 1 times". React compares it with what it remembers, not with the page.' },
    { title: 'React writes its text', caption: 'The text is different, so React writes it. "Done!" is gone. The red colour stays, because React never knew about it.' },
    { title: 'Now a banner', caption: 'A second example. React made this banner, so it is in both places.' },
    { title: 'Removed by hand', caption: 'Your code calls .remove() on the banner. It leaves the page, but React still remembers it.' },
    { title: 'React wants to remove it', caption: 'Later the state says: hide the banner. React tries to remove the node from its parent. It is not there, so React throws an error.' },
    { title: 'Let the state do it', caption: 'The right way: only change the state. React removes the banner itself, and its memory and the page agree.' },
  ],
};
