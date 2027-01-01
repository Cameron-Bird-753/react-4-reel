// Scene: what React keeps and what it throws away (visuals-spec section 1).
import { Box, Canvas, Line, Move, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

// Where a part can be: in its place under Card, thrown away on the right, or
// not made yet (it then waits, hidden, at the description on the left).
type Spot = 'place' | 'away' | 'not yet';
const SPOTS: Record<Spot, { x: number; y: number }> = {
  place: { x: 160, y: 104 },
  away: { x: 330, y: 132 },
  'not yet': { x: 10, y: 104 },
};

function Part({ spot, hidden, name, sub, note, tone }: { spot: Spot; hidden: boolean; name: string; sub: string; note: string; tone: Tone }) {
  return (
    <Move {...SPOTS[spot]} hidden={hidden}>
      <Box x={0} y={0} w={140} h={120} label="" tone={tone} />
      <Words x={70} y={24} anchor="middle">
        {name}
      </Words>
      <Words x={70} y={44} anchor="middle" small tone="dim">
        {sub}
      </Words>
      <Box x={10} y={60} w={120} h={48} label={note} sub="typed note" tone={note === 'empty' ? 'warn' : 'plain'} />
    </Move>
  );
}

const ELEMENTS = [
  { label: '<Body>', sub: 'view: chart' },
  { label: '<Body>', sub: 'view: table' },
  { label: '<ChartView>', sub: 'no key' },
  { label: '<TableView>', sub: 'no key' },
  { label: '<TableView>', sub: 'no key' },
  { label: '<Body>', sub: 'key: A' },
  { label: '<Body>', sub: 'key: B' },
];
const VERDICTS: { text: string; tone: Tone }[] = [
  { text: '', tone: 'dim' },
  { text: 'same type: keep', tone: 'ok' },
  { text: '', tone: 'dim' },
  { text: 'another type', tone: 'bad' },
  { text: 'another type', tone: 'bad' },
  { text: '', tone: 'dim' },
  { text: 'another key', tone: 'bad' },
];

function Picture({ step }: PictureProps) {
  return (
    <Canvas>
      <Box x={160} y={14} w={140} label="Card" />
      <Line from={[230, 56]} to={[230, 90]} arrow />
      <Box x={150} y={94} w={160} h={140} label="" ghost tone="dim" />
      <Words x={230} y={256} anchor="middle" small tone="dim">
        one place under Card
      </Words>

      <Words x={75} y={88} anchor="middle" small tone="dim">
        the new render says
      </Words>
      <Box x={10} y={104} w={130} h={56} label={ELEMENTS[step].label} sub={ELEMENTS[step].sub} ghost tone="active" />
      <Words x={75} y={188} anchor="middle" small tone={VERDICTS[step].tone}>
        {VERDICTS[step].text}
      </Words>

      <Part spot="place" hidden={step > 1} name="Body" sub={step === 0 ? 'view: chart' : 'view: table'} note="check it" tone={step === 1 ? 'ok' : 'plain'} />
      <Part spot={step < 4 ? 'place' : 'away'} hidden={step < 2 || step > 4} name="ChartView" sub="its own type" note="check it" tone={step > 2 ? 'bad' : 'plain'} />
      <Part spot={step < 4 ? 'not yet' : 'place'} hidden={step !== 4} name="TableView" sub="its own type" note="empty" tone="active" />
      <Part spot={step < 6 ? 'place' : 'away'} hidden={step < 5} name="Body" sub="key: A" note="check it" tone={step === 6 ? 'bad' : 'plain'} />
      <Part spot={step < 6 ? 'not yet' : 'place'} hidden={step !== 6} name="Body" sub="key: B" note="empty" tone="active" />

      <Words x={400} y={122} anchor="middle" tone="bad" hidden={step !== 4 && step !== 6}>
        thrown away
      </Words>
    </Canvas>
  );
}

export const sameOrNewScene: Scene = {
  id: 'same-or-new',
  title: 'The same part, or a new one?',
  question: 'Why is my typed note gone after I switch the view?',
  lessons: ['a01'],
  Picture,
  limits:
    'A list has many places, and there keys also let a part move to another place with its state. The animation about keys shows that.',
  steps: [
    { title: 'A part with state', caption: 'Card shows Body in one place. Someone typed a note, and the note is state that lives in Body.' },
    { title: 'Same type, same place', caption: 'The new render asks for Body again, with another view. The type and the place are the same, so React keeps the part and only changes the prop. The note stays.' },
    { title: 'Now with two types', caption: 'Start again. This time the chart and the table are two components, ChartView and TableView, and each one has its own note.' },
    { title: 'Another type', caption: 'The view is switched. The new render asks for TableView in the place where ChartView is. The types are different, so React cannot keep the part.' },
    { title: 'Out with the old', caption: 'ChartView is thrown away, with its state and everything below it. TableView is made new, so its note is empty.' },
    { title: 'Again, with a key', caption: 'Body is back, and it has a key, A. The note is typed again. The key is part of what makes it "the same one".' },
    { title: 'Another key', caption: 'The type is the same, but the key is now B. For React this is another part, so it starts new and empty. That is useful when you want a reset on purpose.' },
  ],
};
