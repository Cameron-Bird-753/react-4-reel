// Scene: only the visible rows (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const ROW = 30;
const SCREEN = { top: 104, rows: 3 };

function Picture({ step }: PictureProps) {
  const windowed = step >= 3;
  // The first drawn row at the top of the screen area.
  const scrolled = step === 4;
  const offset = scrolled ? 5 : 0;
  const first = windowed ? offset - 1 : -3;
  const last = windowed ? offset + 3 : 5;
  const built = step === 0 || step === 1;
  return (
    <Canvas>
      {[-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((row) => {
        const visible = row >= offset && row < offset + SCREEN.rows;
        const exists = row >= first && row <= last;
        return (
          <Box
            key={row}
            x={60}
            y={SCREEN.top + 4 + (row - offset) * ROW}
            w={150}
            h={26}
            label={`row ${row + 101}`}
            tone={step === 2 ? 'dim' : visible ? 'ok' : built ? 'bad' : 'warn'}
            hidden={!exists}
          />
        );
      })}
      <rect className="v-box v-active v-ghost" x={46} y={SCREEN.top - 4} width={178} height={SCREEN.rows * ROW + 8} rx={6} />
      <Line from={[228, SCREEN.top + 44]} to={[262, SCREEN.top + 44]} tone="active" />
      <Words x={268} y={SCREEN.top + 49} tone="active">
        the screen
      </Words>
      <Words x={268} y={44} small tone="dim">
        rows in the page
      </Words>
      <Words x={268} y={68} tone={windowed ? 'ok' : 'bad'}>
        {windowed ? 'about 15' : 'all 1,500'}
      </Words>
      <Words x={268} y={220} small tone="dim">
        {step === 1 ? 'memo, first show' : step === 2 ? 'memo, later render' : windowed ? 'only near the screen' : 'no memo'}
      </Words>
      <Words x={268} y={246} small tone={step === 2 ? 'ok' : windowed ? 'ok' : 'bad'}>
        {step === 2 ? 'all rows skipped' : windowed ? 'little to do' : 'everything is built'}
      </Words>
    </Canvas>
  );
}

export const windowingScene: Scene = {
  id: 'windowing',
  title: 'Only what you can see',
  question: 'Why is a long list slow even with memo?',
  lessons: ['o06'],
  Picture,
  limits:
    'Find in page cannot find rows that are not there, and a screen reader needs to be told how long the list is. For a few hundred simple rows, show them all.',
  steps: [
    { title: 'Everything is built', caption: 'The list has 1,500 rows and the screen shows a handful. React still renders all of them, and the browser keeps them all.' },
    { title: 'memo on the first show', caption: 'memo skips a row that was rendered before with the same props. The first time there is nothing to skip, so it is as slow as before.' },
    { title: 'memo later', caption: 'On the next render all rows are skipped. That helps typing, but the 1,500 rows are still in the page.' },
    { title: 'Windowing', caption: 'Render only the rows on the screen and a few around it. The first show is quick, because there is little to build.' },
    { title: 'Scrolling', caption: 'Rows that leave are removed and the next ones are made. An empty block of the full height keeps the scroll bar right.' },
  ],
};
