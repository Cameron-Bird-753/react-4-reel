// Scene: two copies drift, one owner does not (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const STEPS = [
  { filter: 'all', list: 'Mug', detail: 'Mug' },
  { filter: 'garden', list: 'Trowel', detail: 'Mug' },
  { filter: 'garden', list: 'Trowel', detail: 'Mug' },
  { filter: 'garden', list: 'Trowel', detail: 'Trowel' },
  { filter: 'garden', list: 'Trowel', detail: 'Trowel' },
  { filter: 'garden', list: 'Trowel', detail: 'Trowel' },
  { filter: 'garden', list: 'Gloves', detail: 'Gloves' },
];

function Picture({ step }: PictureProps) {
  const { filter, list, detail } = STEPS[step];
  const lifted = step >= 3;
  const passed = step >= 4;
  const differ = list !== detail;
  const show = (name: string) => (step === 3 ? 'waits for a prop' : `shows ${name}`);
  return (
    <Canvas>
      <Line from={[190, lifted ? 112 : 70]} to={[105, 164]} arrow tone={passed ? 'ok' : 'dim'} />
      <Line from={[290, lifted ? 112 : 70]} to={[375, 164]} arrow tone={passed ? 'ok' : 'dim'} />
      <Box x={165} y={14} w={150} h={50} label="ShopPage" sub={`filter: ${filter}`} tone={step === 1 ? 'active' : 'plain'} />
      <Box x={20} y={168} w={170} h={56} label="ProductList" sub={show(list)} tone={passed ? 'ok' : differ ? 'warn' : 'plain'} />
      <Box x={290} y={168} w={170} h={56} label="DetailPane" sub={show(detail)} tone={passed ? 'ok' : differ ? 'bad' : 'plain'} />

      <Line from={[194, 196]} to={[286, 196]} tone="bad" hidden={step !== 2} />
      <Words x={240} y={186} anchor="middle" small tone="bad" hidden={step !== 2}>
        no message
      </Words>

      {/* The two state boxes: below their components, then together in the owner. */}
      <Box x={lifted ? 170 : 305} y={lifted ? 72 : 236} w={140} h={34} label={`state: ${detail}`} tone={differ ? 'bad' : 'warn'} hidden={lifted} />
      <Box x={lifted ? 170 : 35} y={lifted ? 72 : 236} w={140} h={34} label={`state: ${list}`} tone={lifted ? 'ok' : 'warn'} />

      <Box x={passed ? 35 : 170} y={passed ? 236 : 72} w={140} h={34} label={`prop: ${list}`} ghost tone="ok" hidden={!passed} />
      <Box x={passed ? 305 : 170} y={passed ? 236 : 72} w={140} h={34} label={`prop: ${list}`} ghost tone="ok" hidden={!passed} />

      <Box x={step === 5 ? 16 : 35} y={step >= 5 ? 72 : 168} w={146} h={34} label="onSelect: Gloves" tone="active" hidden={step !== 5} />

      <Words x={240} y={292} anchor="middle" small tone="bad" hidden={step !== 2}>
        two owners, two answers
      </Words>
      <Words x={240} y={292} anchor="middle" small tone="ok" hidden={!passed}>
        one owner, one answer
      </Words>
    </Canvas>
  );
}

export const oneOwnerScene: Scene = {
  id: 'one-owner',
  title: 'Two copies or one owner',
  question: 'Why do two parts of my page show different things?',
  lessons: ['i01'],
  Picture,
  limits:
    'When a new filter hides the selected product, the owner also has to choose another one. Passing props is easy here, one level down. In a deep tree the props pass through more components.',
  steps: [
    { title: 'Two copies', caption: 'ProductList and DetailPane each keep the selected product in their own state. Both start with Mug, so all looks fine.' },
    { title: 'The filter changes', caption: 'The filter is now "garden", and Mug is not in the list any more. ProductList puts a garden product in its own copy: Trowel.' },
    { title: 'Nobody told the other one', caption: 'DetailPane has its own copy, and it still says Mug. One question, "what is selected?", now has two answers.' },
    { title: 'Lift the state up', caption: 'Take both copies away. Keep one in ShopPage, the closest parent of the two. ShopPage is now the only owner.' },
    { title: 'Pass it down', caption: 'ShopPage gives the value to both children as a prop. They keep no copy. They show what they are given.' },
    { title: 'A click goes up', caption: 'Someone clicks Gloves. ProductList does not change the value. It calls onSelect, a function from ShopPage.' },
    { title: 'The new value comes down', caption: 'ShopPage sets its state and renders. Both children get Gloves in the same render. They cannot drift apart.' },
  ],
};
