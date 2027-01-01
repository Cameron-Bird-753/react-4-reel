// Scene: props go down, events go up (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const STEPS = [
  { owner: '10.00', prop: 'bottom', event: 'none', card: '10.00', total: '10.00' },
  { owner: '9.00', prop: 'bottom', event: 'none', card: '10.00', total: '10.00' },
  { owner: '9.00', prop: 'bottom', event: 'none', card: '9.00', total: '10.00' },
  { owner: '10.00', prop: 'bottom', event: 'bottom', card: '10.00', total: '10.00' },
  { owner: '10.00', prop: 'bottom', event: 'top', card: '10.00', total: '10.00' },
  { owner: '9.00', prop: 'top', event: 'none', card: '10.00', total: '10.00' },
  { owner: '9.00', prop: 'bottom', event: 'none', card: '9.00', total: '9.00' },
] as const;

function Picture({ step }: PictureProps) {
  const { owner, prop, event, card, total } = STEPS[step];
  const wrong = step === 1 || step === 2;
  const agree = step === 6;
  const screen = step === 2 ? 'bad' : agree ? 'ok' : 'plain';
  return (
    <Canvas>
      <Words x={20} y={26} small tone="dim">
        components
      </Words>
      <Words x={304} y={26} small tone="dim">
        on the screen
      </Words>
      <Line from={[280, 20]} to={[280, 284]} />

      <Box x={20} y={38} w={236} h={54} label="ProductList" sub={`owns the lamp: ${owner}`} tone={step === 5 ? 'active' : wrong ? 'bad' : 'plain'} />
      <Box x={20} y={224} w={236} h={54} label="ProductCard" sub={step === 1 ? 'writes on its prop' : step >= 3 && step <= 4 ? 'calls onDiscount' : 'reads its prop'} tone={step === 1 ? 'bad' : event === 'bottom' ? 'active' : 'plain'} />
      <Line from={[76, 96]} to={[76, 220]} arrow tone={step >= 5 ? 'active' : 'dim'} />
      <Line from={[200, 220]} to={[200, 96]} arrow tone="active" hidden={event === 'none'} />
      <Box x={26} y={prop === 'top' ? 112 : 170} w={100} h={32} label={`lamp ${owner}`} tone={wrong ? 'bad' : 'active'} />
      <Box x={146} y={event === 'top' ? 112 : 170} w={108} h={32} label="onDiscount" tone="warn" hidden={event === 'none'} />

      <Box x={304} y={38} w={156} h={54} label={total} sub="Cart total" tone={screen} />
      <Box x={304} y={224} w={156} h={54} label={card} sub="Desk lamp price" tone={screen} />
      <Words x={382} y={164} anchor="middle" tone="bad" hidden={step !== 1}>
        no change to see
      </Words>
      <Words x={382} y={164} anchor="middle" tone="bad" hidden={step !== 2}>
        they disagree
      </Words>
      <Words x={382} y={164} anchor="middle" tone="ok" hidden={!agree}>
        they agree
      </Words>
    </Canvas>
  );
}

export const propsDownEventsUpScene: Scene = {
  id: 'props-down-events-up',
  title: 'Props go down, events go up',
  question: 'How can a child change something its parent owns?',
  lessons: ['b08', 'b09'],
  Picture,
  limits: 'An event does not travel by itself here. The parent hands a function down as a prop, and the child calls it.',
  steps: [
    { title: 'Props go down', caption: 'ProductList owns the lamp and hands it down. ProductCard reads its prop and shows 10.00.' },
    { title: 'The child writes on its prop', caption: 'A discount: the card changes the price in the object it received. It is the same object the parent holds. But nobody told React, so the screen stays the same.' },
    { title: 'Later, by accident', caption: 'Something else makes the parent render. Now the card shows 9.00, but the cart total was not worked out again. Two numbers, two stories.' },
    { title: 'Ask the parent', caption: 'Start again at 10.00. This time the card changes nothing. It calls onDiscount, a function it got from its parent.' },
    { title: 'The event goes up', caption: 'The call reaches ProductList. The parent owns the lamp, so the parent may change it.' },
    { title: 'The owner makes the change', caption: 'ProductList sets its state with a new lamp object that costs 9.00. React renders it again.' },
    { title: 'New props go down', caption: 'The card gets the new lamp, and the total comes from the same data. Both show 9.00.' },
  ],
};
