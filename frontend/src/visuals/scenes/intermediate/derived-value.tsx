// Scene: a stored total is a render late (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const STEPS = [
  { teapot: false, total: 12, items: 1, screen: 12, renders: 0 },
  { teapot: true, total: 12, items: 1, screen: 12, renders: 1 },
  { teapot: true, total: 12, items: 2, screen: 12, renders: 1 },
  { teapot: true, total: 40, items: 2, screen: 12, renders: 1 },
  { teapot: true, total: 40, items: 2, screen: 40, renders: 2 },
  { teapot: true, total: 40, items: 2, screen: 40, renders: 4 },
  { teapot: false, total: 12, items: 1, screen: 12, renders: 0 },
  { teapot: true, total: 40, items: 2, screen: 40, renders: 1 },
];

const CHAIN = [
  { label: 'count: 1', by: 'render 1: the click' },
  { label: 'doubled: 2', by: 'render 2: effect 1' },
  { label: 'plusOne: 3', by: 'render 3: effect 2' },
  { label: 'chain of 3', by: 'render 4: effect 3' },
];

function Picture({ step }: PictureProps) {
  const { teapot, total, items, screen, renders } = STEPS[step];
  const chain = step === 5;
  const derived = step >= 6;
  const wrong = step === 2 || step === 3;
  return (
    <Canvas>
      <Words x={20} y={28} tone={derived ? 'ok' : 'bad'}>
        {chain ? 'a chain of effects' : derived ? 'total is calculated' : 'total is a copy in state'}
      </Words>
      <Words x={460} y={28} anchor="end">
        {`renders: ${renders}`}
      </Words>

      <Box x={20} y={56} w={150} h={150} label="" hidden={chain} />
      <Words x={95} y={80} anchor="middle" hidden={chain}>
        cart (state)
      </Words>
      <Box x={35} y={94} w={120} h={40} label="Mug $12" hidden={chain} />
      <Box x={35} y={teapot ? 146 : 236} w={120} h={40} label="Teapot $28" tone="active" hidden={chain || !teapot} />

      <Box x={200} y={100} w={104} h={56} label={`$${total}`} sub={derived ? 'cart added up' : 'total (state)'} ghost={derived} tone={derived ? 'ok' : step === 3 ? 'active' : 'warn'} hidden={chain} />
      <Line from={[172, 128]} to={[197, 128]} arrow tone={derived ? 'ok' : 'active'} hidden={chain || !(derived || step === 3)} />
      <Box x={step >= 3 ? 190 : 35} y={step >= 3 ? 176 : 146} w={124} h={40} label="setTotal(40)" tone="active" hidden={step !== 3} />
      <Words x={252} y={240} anchor="middle" small tone="active" hidden={step !== 3}>
        effect
      </Words>
      <Line from={[306, 128]} to={[331, 128]} arrow tone={wrong ? 'bad' : 'dim'} hidden={chain} />

      <Box x={334} y={72} w={130} h={118} label="" tone={wrong ? 'bad' : 'plain'} hidden={chain} />
      <Words x={399} y={96} anchor="middle" small tone="dim" hidden={chain}>
        on the page
      </Words>
      <Words x={399} y={128} anchor="middle" hidden={chain}>
        {`Items: ${items}`}
      </Words>
      <Words x={399} y={160} anchor="middle" tone={wrong ? 'bad' : 'plain'} hidden={chain}>
        {`Total: $${screen}`}
      </Words>
      <Words x={399} y={216} anchor="middle" small tone="bad" hidden={!wrong}>
        2 items, old total
      </Words>

      {CHAIN.map(({ label, by }, index) => (
        <g key={label}>
          <Box x={chain ? 20 + index * 48 : 20} y={56 + index * 58} w={120} h={38} label={label} tone="warn" hidden={!chain} />
          <Words x={chain ? 152 + index * 48 : 152} y={80 + index * 58} small hidden={!chain}>
            {by}
          </Words>
          {index > 0 && (
            <Line from={[44 + index * 48, 36 + index * 58]} to={[44 + index * 48, 53 + index * 58]} arrow tone="bad" hidden={!chain} />
          )}
        </g>
      ))}
      <Words x={240} y={274} anchor="middle" tone="ok" hidden={step !== 7}>
        one click, one render, one answer
      </Words>
      <Words x={240} y={274} anchor="middle" tone="bad" hidden={step !== 4}>
        one click, two renders
      </Words>
    </Canvas>
  );
}

export const derivedValueScene: Scene = {
  id: 'derived-value',
  title: 'The total that comes late',
  question: 'Why is my total one step behind?',
  lessons: ['i02'],
  Picture,
  limits:
    'After a click, React may run the effect before the browser paints. Then you do not see the old total, but the extra render is still there. StrictMode calls components twice in development; that is not counted here.',
  steps: [
    { title: 'A total in state', caption: 'The cart is state. The total is state too: a copy, which an effect fills in. Now both say $12.' },
    { title: 'Add a teapot', caption: 'The cart changes, so React renders. The component reads its total from state, and that copy still says $12.' },
    { title: 'The commit is wrong', caption: 'React writes the result to the page: 2 items, but a total of $12. No effect has run yet.' },
    { title: 'The effect runs', caption: 'After the commit, the effect adds up the cart and calls setTotal(40). That asks for one more render.' },
    { title: 'A second render', caption: 'Now the page is right. It took two renders, and the second one was only there to repair the first.' },
    { title: 'It can get longer', caption: 'In this other example each effect sets the value that starts the next effect. One click costs four renders.' },
    { title: 'Without the copy', caption: 'Start again with only the cart in state. The total is added up from the cart in each render. There is nothing to keep in step.' },
    { title: 'Add a teapot again', caption: 'One render reads the new cart and adds it up: $40. Items and total come from the same cart, so they always agree.' },
  ],
};
