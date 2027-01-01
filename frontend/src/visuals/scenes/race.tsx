// Scene: a slow old answer that overwrites a new one (visuals-spec section 1).
import { Bar, Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

function Picture({ step }: PictureProps) {
  const guarded = step >= 4;
  const firstDone = step === 3 || step === 5;
  const secondDone = step >= 2;
  const secondSent = step >= 1;
  const old = step === 3;
  return (
    <Canvas>
      <Words x={20} y={30} tone={guarded ? 'ok' : 'bad'}>
        {guarded ? 'old requests are marked' : 'every answer is used'}
      </Words>
      <Words x={20} y={84}>
        {'"ca"'}
      </Words>
      <Bar x={80} y={70} w={firstDone ? 360 : step === 0 ? 60 : secondDone ? 270 : 140} tone={guarded ? 'dim' : 'warn'} />
      <Words x={80} y={62} small tone="dim">
        request 1, slow
      </Words>
      <Words x={20} y={144}>
        {'"cat"'}
      </Words>
      <Bar x={170} y={130} w={secondDone ? 110 : secondSent ? 50 : 0} tone="active" hidden={!secondSent} />
      <Words x={170} y={122} small tone="dim" hidden={!secondSent}>
        request 2, fast
      </Words>
      <Words x={452} y={62} small anchor="end" tone={guarded ? 'dim' : 'bad'} hidden={!guarded && !old}>
        {guarded ? 'ignore = true' : 'arrives last'}
      </Words>
      <Line from={[280, 152]} to={[280, 196]} arrow tone="ok" hidden={!(secondDone && !old)} />
      <Line from={[438, 92]} to={[400, 196]} arrow tone="bad" hidden={!old} />
      <Box
        x={80}
        y={202}
        w={360}
        h={64}
        label={old ? 'Results for "ca"' : secondDone ? 'Results for "cat"' : 'Searching...'}
        sub={old ? 'but the box says "cat"' : secondDone ? 'the box says "cat"' : undefined}
        tone={old ? 'bad' : secondDone ? 'ok' : 'plain'}
      />
    </Canvas>
  );
}

export const raceScene: Scene = {
  id: 'race',
  title: 'The slow answer that wins',
  question: 'Why do old search results appear?',
  lessons: ['b19', 'i03'],
  Picture,
  limits: 'The lengths are examples. Aborting the request is a second way; it also saves the network work.',
  steps: [
    { title: 'Type "ca"', caption: 'The effect sends request 1. The server needs a long time for it.' },
    { title: 'Type "cat"', caption: 'The query changed, so the effect runs again and sends request 2. Request 1 is still on its way.' },
    { title: 'The new answer comes', caption: 'Request 2 was faster. The page shows the results for "cat". So far it is right.' },
    { title: 'The old answer comes', caption: 'Now request 1 answers and its code calls setResults too. The page shows "ca" while the box says "cat".' },
    { title: 'Mark the old request', caption: 'With a cleanup, each run has its own "ignore" flag. When the query changes, React calls the cleanup and the flag of request 1 becomes true.' },
    { title: 'The late answer is ignored', caption: 'Request 1 still answers, but its code sees the flag and does nothing. The results for "cat" stay.' },
  ],
};
