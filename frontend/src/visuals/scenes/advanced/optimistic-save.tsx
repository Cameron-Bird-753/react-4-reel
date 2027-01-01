// Scene: a guess on the screen while a save runs (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

type Answer = 'none' | 'sent' | 'no' | 'yes';
const STEPS: { saved: string; server: string; guess?: string; answer: Answer; byHand: boolean; wrong?: boolean }[] = [
  { saved: 'Ops grid', server: 'Ops grid', answer: 'none', byHand: true },
  { saved: 'Grid 7', server: 'Ops grid', answer: 'sent', byHand: true },
  { saved: 'Grid 7', server: 'Ops grid', answer: 'no', byHand: true, wrong: true },
  { saved: 'Ops grid', server: 'Ops grid', guess: 'Grid 7', answer: 'sent', byHand: false },
  { saved: 'Ops grid', server: 'Ops grid', answer: 'no', byHand: false },
  { saved: 'Ops grid', server: 'Ops grid', guess: 'Night grid', answer: 'sent', byHand: false },
  { saved: 'Night grid', server: 'Night grid', answer: 'yes', byHand: false },
];

function Picture({ step }: PictureProps) {
  const { saved, server, guess, answer, byHand, wrong } = STEPS[step];
  const pending = !byHand && answer === 'sent';
  return (
    <Canvas>
      <Words x={20} y={26} tone={byHand ? 'warn' : 'ok'}>
        {byHand ? 'one state, by hand' : 'an action and useOptimistic'}
      </Words>
      <Box x={14} y={40} w={196} h={202} label="" tone="dim" />
      <Words x={112} y={62} anchor="middle" small tone="dim">
        the page
      </Words>
      <Box
        x={28}
        y={130}
        w={168}
        h={50}
        label={saved}
        sub={byHand ? 'the name (state)' : guess ? 'saved, under the guess' : 'saved'}
        tone={wrong ? 'bad' : guess ? 'dim' : 'plain'}
      />
      <Box x={28} y={guess ? 74 : 130} w={168} h={50} label={guess ?? ''} sub="a guess, shown now" tone="warn" ghost hidden={!guess} />
      <Box x={28} y={192} w={168} h={38} label={pending ? 'Saving... (off)' : 'Save name'} tone={pending ? 'dim' : 'active'} />

      <Box x={336} y={104} w={130} h={60} label={server} sub="on the server" tone={answer === 'yes' ? 'ok' : 'plain'} />
      <Line from={[214, 200]} to={[332, 200]} arrow={answer === 'sent'} tone="active" hidden={answer !== 'sent'} />
      <Line from={[332, 200]} to={[214, 200]} arrow tone={answer === 'no' ? 'bad' : 'ok'} hidden={answer !== 'no' && answer !== 'yes'} />
      <Box
        x={answer === 'sent' ? 262 : 220}
        y={212}
        w={70}
        h={34}
        label={answer === 'sent' ? 'save' : answer === 'none' ? '' : answer}
        tone={answer === 'no' ? 'bad' : answer === 'yes' ? 'ok' : 'active'}
        hidden={answer === 'none'}
      />
      <Words x={20} y={276} tone="bad" hidden={!wrong}>
        the page shows a name that was never saved
      </Words>
      <Words x={20} y={276} tone="ok" hidden={step !== 4}>
        the guess is gone, the saved name is back
      </Words>
      <Words x={20} y={276} tone="ok" hidden={step !== 6}>
        the guess was right
      </Words>
    </Canvas>
  );
}

export const optimisticSaveScene: Scene = {
  id: 'optimistic-save',
  title: 'A guess you can take back',
  question: 'What should the page show while a save is on its way?',
  lessons: ['a07'],
  Picture,
  limits:
    'Form actions, useActionState and useOptimistic are new in React 19. In React 18 you keep the saved name yourself and put it back when the save fails. The page shows the error text because the action returns it.',
  steps: [
    { title: 'A saved name', caption: 'The page and the server have the same name, Ops grid. Someone types a new name and presses Save.' },
    { title: 'Written over', caption: 'The code writes Grid 7 into the state at once, before the server answers. The page is quick, but the old name is now gone from it.' },
    { title: 'The server says no', caption: 'The save fails. Nothing puts Ops grid back, so the page goes on showing a name that was never saved.' },
    { title: 'A guess on top', caption: 'Now with an action. The saved name stays, and the page shows the guess on top of it. The save is pending, so the button is off and cannot send twice.' },
    { title: 'No: take it back', caption: 'The save fails, and the action returns the old saved name. The action is over, so React drops the guess. This is the roll back.' },
    { title: 'Another try', caption: 'Save again with another name. Again the page shows the guess at once, and the button waits.' },
    { title: 'Yes: it becomes true', caption: 'The server takes Night grid, and the action returns it as the saved name. React drops the guess, and the page shows the same words. Now they are saved.' },
  ],
};
