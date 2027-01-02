// Scene: types are gone when the code runs (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const PARCEL_X = [24, 24, 24, 330, 24, 176, 176];

function Picture({ step }: PictureProps) {
  const guard = step >= 4;
  const good = step === 6;
  const x = PARCEL_X[step];
  return (
    <Canvas>
      <Words x={24} y={24} small tone="dim">{step === 2 || step === 3 ? 'after the build: plain JavaScript' : 'before it runs: the type check reads the code'}</Words>
      <Box x={24} y={34} w={166} h={40} label={guard ? 'isOrder(data)' : 'data as Order'} tone={step === 1 ? 'active' : 'plain'} hidden={step === 2 || step === 3} />
      <Line from={[196, 54]} to={[226, 54]} arrow tone={step === 1 ? 'ok' : 'dim'} hidden={step === 2 || step === 3} />
      <Box x={232} y={34} w={228} h={40} label={step === 0 ? 'type check' : 'type check: no error'} tone={step === 1 ? 'ok' : 'plain'} hidden={step === 2 || step === 3} />
      <Words x={24} y={60} tone="warn" hidden={step !== 2 && step !== 3}>all types are gone from the code</Words>

      <Line from={[20, 92]} to={[460, 92]} />
      <Words x={24} y={114} small tone="dim">the data itself</Words>

      {/* The label: it flies off when the code is built. */}
      <Box x={step >= 2 ? 300 : 24} y={step >= 2 ? 36 : 126} w={136} h={32} label="label: Order" tone="warn" ghost hidden={step >= 2} />
      <Line from={[240, 128]} to={[240, 258]} tone="active" hidden={!guard} />
      <Words x={240} y={122} small anchor="middle" tone="active" hidden={!guard}>guard: looks inside</Words>

      <Words x={395} y={154} small anchor="middle" tone="dim">your component</Words>
      <Box x={322} y={162} w={146} h={60} label="" ghost tone="dim" />
      <Box x={x} y={good ? 240 : 164} w={130} h={56} label="id: 7" sub="no customer" tone={step === 3 || step === 5 ? 'bad' : 'plain'} hidden={good} />
      <Box x={good ? 330 : 24} y={164} w={130} h={56} label="id: 8" sub="customer: C-12" tone="ok" hidden={!good} />
      <Words x={24} y={256} small tone="dim" hidden={step !== 0}>an answer from the server</Words>
      <Words x={24} y={256} small tone="dim" hidden={step !== 1}>nobody opened this box</Words>
      <Words x={456} y={250} small anchor="end" tone="bad" hidden={step !== 3}>order.customer.name: crash</Words>
      <Words x={176} y={280} small tone="bad" hidden={step !== 5}>{'stopped: "This order is not complete"'}</Words>
      <Words x={456} y={250} small anchor="end" tone="ok" hidden={!good}>shows the customer</Words>
    </Canvas>
  );
}

export const labelAndBoxScene: Scene = {
  id: 'label-and-box',
  title: 'A label is not the box',
  question: 'Why does my app crash when the type check finds no error?',
  lessons: ['r03'],
  Picture,
  limits: 'The type in this picture says that every order has a customer. If a missing customer is allowed, write that in the type (customer?: ...). Then the type check makes you handle it, as in the demo of this lesson. TypeScript also believes your guard, so a guard with a mistake is one more wrong label.',
  steps: [
    { title: 'Data comes in', caption: 'The server sends an order. It has an id, but the customer is missing. The code says "data as Order": it puts a label on the box.' },
    { title: 'The type check reads the label', caption: 'TypeScript checks your code before it runs. It reads the label and believes it, because "as" means: trust me. It cannot see the real data.' },
    { title: 'The label is gone', caption: 'The code that runs in the browser is plain JavaScript. All types were taken out on the way. Only the box is left.' },
    { title: 'The box is opened', caption: 'The component asks for the name of the customer. There is no customer, so the page crashes, although the type check had no error.' },
    { title: 'A guard at the door', caption: 'A type guard is code that runs. It looks into the box and answers: is this really an order? TypeScript then uses this answer.' },
    { title: 'The bad box stops here', caption: 'The customer is missing, so the guard says no. The app shows a message, and the component never gets this order.' },
    { title: 'A good box goes through', caption: 'This order has a customer. The guard says yes, and now the label and the box agree. Check data once, at the place where it comes in.' },
  ],
};
