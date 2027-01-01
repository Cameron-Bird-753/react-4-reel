// Scene: filter, map and spread make new values (visuals-spec section 1).
import { Box, Canvas, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const ITEMS = [
  { name: 'Lamp', price: 24, stock: true },
  { name: 'Mug', price: 12, stock: false },
  { name: 'Map', price: 9, stock: true },
  { name: 'Rope', price: 31, stock: true },
];
const itemX = (index: number) => 20 + index * 113;

function Picture({ step }: PictureProps) {
  const spread = step >= 5;
  let slot = -1;
  return (
    <Canvas>
      <Words x={20} y={24} small tone={step === 4 ? 'ok' : 'dim'}>{step === 4 ? 'items: still four, nothing changed' : 'items'}</Words>
      {ITEMS.map((item, index) => {
        if (item.stock) slot += 1;
        const place = itemX(slot);
        return (
          <g key={item.name}>
            <Box x={itemX(index)} y={34} w={101} h={48} label={`${item.name} ${item.price}`} sub={item.stock ? 'in stock' : 'sold out'}
              tone={step === 1 ? (item.stock ? 'ok' : 'bad') : step === 4 ? 'ok' : step === 5 && !item.stock ? 'active' : 'plain'} />
            {item.stock && (
              <>
                <Box x={step < 2 ? itemX(index) : place} y={step < 2 ? 34 : 128} w={101} h={48} label={`${item.name} ${item.price}`} sub="same item"
                  hidden={step < 2 || spread} tone={step === 2 ? 'active' : 'plain'} />
                <Box x={place} y={step < 3 ? 128 : 226} w={101} h={42} label={`"${item.name}: ${item.price}"`}
                  hidden={step < 3 || spread} tone={step === 3 ? 'active' : 'plain'} />
              </>
            )}
          </g>
        );
      })}
      <Words x={20} y={112} small tone={step === 1 ? 'active' : 'dim'} hidden={step < 1 || spread}>
        {step === 1 ? 'filter asks each item: in stock?' : 'filter gives a new list'}
      </Words>
      <Words x={20} y={210} small tone="dim" hidden={step < 3 || spread}>map gives another new list: one text for each item</Words>

      {/* Spread: a copy of the mug with another price. */}
      <Words x={20} y={126} hidden={!spread}>{'const raised = { ...mug, price: 17 }'}</Words>
      <Box x={28} y={138} w={step === 6 ? 304 : 154} h={step === 6 ? 76 : 138} label="" ghost tone="active" hidden={!spread} />
      <Box x={step < 5 ? itemX(1) : 40} y={step < 5 ? 34 : 150} w={130} h={52} label="name: Mug" sub="stock: sold out" tone="active" hidden={!spread} />
      <Box x={step < 5 ? itemX(1) : step === 5 ? 40 : 190} y={step < 5 ? 34 : step === 5 ? 212 : 150} w={130} h={52} label={step < 6 ? 'price: 12' : 'price: 17'} sub={step < 6 ? 'copied' : 'written later'} tone={step === 6 ? 'ok' : 'active'} hidden={!spread} />
      <Box x={190} y={step < 6 ? 150 : 222} w={130} h={52} label="price: 12" sub="replaced" tone="dim" ghost hidden={step !== 6} />
      <Words x={200} y={244} small hidden={step !== 5}>every field comes along</Words>
      <Words x={20} y={292} small tone="ok" hidden={step !== 6}>raised is a new object, and Mug 12 is still in items</Words>
    </Canvas>
  );
}

export const listPipelineScene: Scene = {
  id: 'list-pipeline',
  title: 'A list goes in, a new list comes out',
  question: 'Do filter, map and spread change my list?',
  lessons: ['b03'],
  Picture,
  limits: 'A copy made with spread is only one level deep: an object inside the item would be shared by both. Methods such as sort, push and splice do change the list itself.',
  steps: [
    { title: 'Four items', caption: 'This is the list with the name items. We want a line of text for each item that is in stock.' },
    { title: 'filter asks a question', caption: 'filter calls your function once for each item. Three answers are true. For Mug the answer is false.' },
    { title: 'A new list', caption: 'filter gives back a new list with the three items that passed. They are the same items as above, not copies. Mug is not in this list, but it is still in items.' },
    { title: 'map makes something from each', caption: 'map calls your function for each item and puts every answer in another new list. Three items go in, so three texts come out.' },
    { title: 'Look at the first list again', caption: 'items still has its four items in the same order. filter and map read it, and they never write to it.' },
    { title: 'Spread copies the fields', caption: 'Now one item gets a new price. The three dots copy all fields of Mug into a new object: the name, the stock and the old price.' },
    { title: 'The last value wins', caption: 'After the dots comes price: 17, and it replaces the copied 12. Now there are two objects. The old Mug in the list still costs 12.' },
  ],
};
