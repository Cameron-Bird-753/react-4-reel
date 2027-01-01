// Scene: one owner for one value (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

function Picture({ step }: PictureProps) {
  const lifted = step >= 2;
  const cart = step < 4 ? 0 : 1;
  const panel = step === 1 ? 2 : step >= 5 ? 1 : 0;
  const header = step >= 5 ? 1 : 0;
  const down = step >= 5;
  const wrong = step === 1;
  const reading = wrong ? 'bad' : down ? 'ok' : 'plain';
  const items = (count: number) => `${count} item${count === 1 ? '' : 's'}`;
  return (
    <Canvas>
      <Line from={[200, 72]} to={[80, 178]} arrow={lifted} tone={down ? 'active' : 'dim'} />
      <Line from={[280, 72]} to={[400, 178]} arrow={lifted} tone={down ? 'active' : 'dim'} />
      <Line from={[240, 178]} to={[240, 76]} arrow tone={step === 3 || step === 4 ? 'active' : 'dim'} hidden={!lifted} />
      <Line from={[304, 205]} to={[334, 205]} arrow tone={wrong ? 'active' : 'dim'} hidden={lifted} />

      <Box x={160} y={22} w={160} h={50} label="ShopPage" sub={lifted ? 'owns the cart' : 'owns nothing'} tone={step === 4 ? 'active' : 'plain'} />
      <Box x={20} y={180} w={126} h={50} label="Header" sub={`shows ${items(header)}`} tone={reading} />
      <Box x={180} y={180} w={120} h={50} label="Add button" sub={lifted ? 'calls onAdd' : 'adds'} tone={wrong || step === 3 ? 'active' : 'plain'} />
      <Box x={338} y={180} w={126} h={50} label="CartPanel" sub={`shows ${items(panel)}`} tone={reading} />

      {/* Two copies first; then they move up and become one. */}
      <Box x={lifted ? 338 : 31} y={lifted ? 30 : 242} w={104} h={34} label={`count ${header}`} tone="warn" hidden={lifted} />
      <Box x={lifted ? 338 : 349} y={lifted ? 30 : 242} w={104} h={34} label={lifted ? `cart: ${cart}` : `count ${panel}`} tone={lifted ? 'ok' : 'warn'} />

      <Box x={208} y={step === 3 ? 130 : step >= 4 ? 84 : 186} w={64} h={28} label="onAdd" tone="active" hidden={step !== 3 && step !== 4} />
      <Box x={down ? 92 : 220} y={down ? 128 : 66} w={40} h={28} label="1" tone="active" hidden={!down} />
      <Box x={down ? 348 : 220} y={down ? 128 : 66} w={40} h={28} label="1" tone="active" hidden={!down} />
      <Words x={240} y={284} anchor="middle" tone="bad" hidden={!wrong}>
        which one is right?
      </Words>
      <Words x={240} y={270} anchor="middle" tone="ok" hidden={!down}>
        one value, two readers
      </Words>
    </Canvas>
  );
}

export const oneValueScene: Scene = {
  id: 'one-value',
  title: 'One value, one owner',
  question: 'Why does the header say 0 when the cart has 2 items?',
  lessons: ['b09'],
  Picture,
  limits: 'Only state that two places need has to move up. State that one component uses alone stays in that component.',
  steps: [
    { title: 'Two copies', caption: 'Header and CartPanel each have their own count in state. Both start at 0, so they look fine.' },
    { title: 'Add two products', caption: 'The button lives in the panel and changes the count of the panel. The header has its own count, and nobody changes that one.' },
    { title: 'Move the value up', caption: 'Take both counts away. Keep one cart in ShopPage, the closest common parent. We start again with an empty cart.' },
    { title: 'Ask the owner', caption: 'Someone clicks the button. It does not change the cart itself. It calls onAdd, which came from ShopPage.' },
    { title: 'The owner changes it', caption: 'ShopPage sets its own state. The cart now has 1 item. Nobody else may write it.' },
    { title: 'Everyone reads the same', caption: 'ShopPage renders and hands the value down. Header and CartPanel show the same number, because there is only one.' },
  ],
};
