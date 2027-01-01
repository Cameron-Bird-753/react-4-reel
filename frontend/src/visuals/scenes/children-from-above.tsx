// Scene: who makes the child element (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const STEPS = [
  { down: false, typed: false, page: 'quiet', frame: 'quiet', chart: 'quiet', element: 1 },
  { down: false, typed: true, page: 'renders', frame: 'renders', chart: 'renders', element: 2 },
  { down: true, typed: false, page: 'quiet', frame: 'quiet', chart: 'quiet', element: 1 },
  { down: true, typed: true, page: 'quiet', frame: 'renders', chart: 'quiet', element: 1 },
  { down: true, typed: true, page: 'quiet', frame: 'renders', chart: 'skipped', element: 1 },
];

function Picture({ step }: PictureProps) {
  const { down, typed, page, frame, chart, element } = STEPS[step];
  const tone = (state: string) => (state === 'renders' ? 'active' : state === 'skipped' ? 'ok' : 'plain');
  return (
    <Canvas>
      <Box x={24} y={24} w={150} h={56} label="Page" sub={page} tone={tone(page)} />
      <Box x={24} y={122} w={150} h={56} label="Frame" sub={frame} tone={tone(frame)} />
      <Box x={24} y={220} w={150} h={56} label="Chart (slow)" sub={chart} tone={chart === 'renders' ? 'bad' : tone(chart)} />
      <Line from={[99, 82]} to={[99, 118]} arrow tone={page === 'renders' ? 'active' : 'dim'} />
      <Line from={[99, 180]} to={[99, 216]} arrow tone={chart === 'renders' ? 'bad' : 'dim'} />
      <Line from={[178, 52]} to={[326, 52]} arrow tone={element === 2 ? 'bad' : 'dim'} />
      <Box x={196} y={down ? 133 : 35} w={84} h={34} label="note" tone="warn" />
      <Words x={238} y={down ? 192 : 94} anchor="middle" small tone="warn" hidden={!typed}>
        a key typed
      </Words>
      <Box x={330} y={34} w={136} h={56} label="<Chart />" sub={`element ${element}`} tone={element === 2 ? 'bad' : 'ok'} />
      <Words x={398} y={116} anchor="middle" small tone="dim">
        made by Page
      </Words>
      <Line from={[398, 130]} to={[398, 206]} arrow tone={element === 2 ? 'bad' : 'ok'} hidden={!typed} />
      <Words x={398} y={232} anchor="middle" tone={element === 2 ? 'bad' : 'ok'} hidden={!typed}>
        {element === 2 ? 'a new one' : 'the same one'}
      </Words>
    </Canvas>
  );
}

export const childrenFromAboveScene: Scene = {
  id: 'children-from-above',
  title: 'Handed in from above',
  question: 'How can a part inside a rendering component stay quiet?',
  lessons: ['o05'],
  Picture,
  limits: 'If Chart has state of its own or reads a context that changes, it still renders for that.',
  steps: [
    { title: 'The state is at the top', caption: 'Page holds the note. It also makes the element <Chart />, which says: put a chart here.' },
    { title: 'A key is typed', caption: 'The note belongs to Page, so Page renders. It makes a new chart element, and the slow chart renders too.' },
    { title: 'Move the note down', caption: 'Now Frame holds the note. Page still makes the chart element and hands it to Frame as children.' },
    { title: 'A key is typed again', caption: 'Only Frame renders. Page did not run, so nobody made a new element. Frame holds the same one as before.' },
    { title: 'The same element: skipped', caption: 'React sees the very same element and leaves the chart alone. The page is quick again, and there is no memo in it.' },
  ],
};
