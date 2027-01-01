// Scene: what happens between setState and the screen (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

const ROWS = ['<h1> Cart', '<p> Items', '<button> Add'];

function Picture({ step }: PictureProps) {
  const described = step >= 2;
  const compared = step >= 3;
  const committed = step >= 4;
  return (
    <Canvas>
      <Words x={110} y={32} anchor="middle" tone={step === 2 ? 'active' : 'plain'}>
        Description (render)
      </Words>
      <Words x={370} y={32} anchor="middle" tone={step === 4 ? 'active' : 'plain'}>
        Page (DOM)
      </Words>
      {ROWS.map((row, index) => {
        const y = 54 + index * 66;
        const changes = index === 1;
        return (
          <g key={row}>
            <Box
              x={20}
              y={y}
              w={180}
              h={46}
              ghost
              label={changes ? `${row}: ${described ? 2 : 1}` : row}
              tone={step === 2 ? 'active' : compared && changes ? 'warn' : 'plain'}
            />
            <Line from={[204, y + 23]} to={[276, y + 23]} arrow={changes} tone={changes ? 'warn' : 'dim'} hidden={!compared} />
            <Words x={240} y={y + 14} small anchor="middle" tone={changes ? 'warn' : 'dim'} hidden={!compared}>
              {changes ? 'differs' : 'same'}
            </Words>
            <Box
              x={280}
              y={y}
              w={180}
              h={46}
              label={changes ? `${row}: ${committed ? 2 : 1}` : row}
              tone={changes && step === 4 ? 'ok' : index === 2 && step === 1 ? 'active' : 'plain'}
            />
          </g>
        );
      })}
      <Words x={370} y={270} anchor="middle" tone="active" hidden={step !== 1}>
        click: setItems(2)
      </Words>
      <Words x={370} y={270} anchor="middle" tone="ok" hidden={step !== 5}>
        the browser paints
      </Words>
    </Canvas>
  );
}

export const renderCommitScene: Scene = {
  id: 'render-commit',
  title: 'Render, compare, commit',
  question: 'What happens between setState and the screen?',
  lessons: ['b10', 'b07', 'a01'],
  clip: 'blueprint',
  Picture,
  limits:
    'React keeps its own tree of components and compares with that; it does not read the page back. Effects are not drawn here.',
  steps: [
    { title: 'At rest', caption: 'The description from the last render and the page say the same thing: one item in the cart.' },
    { title: 'Trigger', caption: 'A click calls setItems(2). That only asks for a new render. The page still says 1.' },
    { title: 'Render', caption: 'React calls the component. It returns a new description that says 2. This is only a plan: the page still says 1.' },
    { title: 'Compare', caption: 'React compares the new description with the previous one. The heading and the button are the same. Only the paragraph differs.' },
    { title: 'Commit', caption: 'React changes that one paragraph in the page. The heading and the button are not touched.' },
    { title: 'Paint', caption: 'The browser draws the changed page. Now the person sees 2.' },
  ],
};
