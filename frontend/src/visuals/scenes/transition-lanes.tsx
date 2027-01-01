// Scene: urgent work first (visuals-spec section 1).
import { Bar, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

function Picture({ step }: PictureProps) {
  const split = step >= 2;
  return (
    <Canvas>
      <Words x={16} y={30} tone={split ? 'ok' : 'bad'}>
        {split ? 'the list is a transition' : 'everything is urgent'}
      </Words>
      <Words x={16} y={92}>
        typing
      </Words>
      <Words x={16} y={182}>
        list
      </Words>
      <Line from={[90, 228]} to={[464, 228]} arrow />
      <Words x={464} y={252} small anchor="end" tone="dim">
        time
      </Words>

      {/* Everything urgent: the second key waits behind the slow list. */}
      <Words x={96} y={66} small hidden={split}>
        key a
      </Words>
      <Bar x={96} y={76} w={20} h={24} hidden={split} />
      <Bar x={118} y={166} w={220} h={24} tone="bad" hidden={split} />
      <Words x={160} y={66} small tone="bad" hidden={split || step < 1}>
        key b waits ...
      </Words>
      <Line from={[166, 88]} to={[336, 88]} tone="bad" arrow hidden={split || step < 1} />
      <Bar x={342} y={76} w={20} h={24} hidden={split || step < 1} />

      {/* A transition: small pieces, and a new key may come between them. */}
      <Words x={96} y={66} small hidden={!split}>
        key a
      </Words>
      <Bar x={96} y={76} w={20} h={24} tone="ok" hidden={!split} />
      <Bar x={120} y={166} w={24} h={24} tone={step >= 4 ? 'dim' : 'active'} hidden={step < 3} />
      <Bar x={148} y={166} w={24} h={24} tone={step >= 4 ? 'dim' : 'active'} hidden={step < 3} />
      <Words x={120} y={214} small tone="dim" hidden={step < 4}>
        dropped
      </Words>
      <Words x={178} y={66} small hidden={step < 4}>
        key b
      </Words>
      <Bar x={178} y={76} w={20} h={24} tone="ok" hidden={step < 4} />
      {[204, 232, 260, 288, 316, 344].map((x) => (
        <Bar key={x} x={x} y={166} w={24} h={24} hidden={step < 5} />
      ))}
      <Words x={204} y={214} small tone="active" hidden={step < 5}>
        list for the newest text
      </Words>
    </Canvas>
  );
}

export const transitionLanesScene: Scene = {
  id: 'transition-lanes',
  title: 'Urgent work first',
  question: 'How can typing stay smooth while a list is slow?',
  lessons: ['a05', 'o06'],
  Picture,
  limits:
    'The list does not get faster, and the total work can even grow. React can pause between components, not in the middle of one slow component.',
  steps: [
    { title: 'One slow render', caption: 'Key a changes the text and the list in one urgent render. The list is slow, and the browser can do nothing else meanwhile.' },
    { title: 'The next key waits', caption: 'Key b is pressed during that work. The letter appears only when the list is finished. Typing feels stuck.' },
    { title: 'Split the update', caption: 'Now the text is updated at once, and the list update is wrapped in startTransition. The letter shows immediately.' },
    { title: 'The list in pieces', caption: 'React renders the list in the background, a piece at a time, and looks up between the pieces.' },
    { title: 'A new key comes', caption: 'React leaves the unfinished list and handles key b first. The old pieces were never shown.' },
    { title: 'Only the newest list', caption: 'Then it renders the list for the newest text. The old list stays on the screen until the new one is ready.' },
  ],
};
