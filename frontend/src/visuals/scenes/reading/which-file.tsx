// Scene: from index.html to the component on the screen (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const PATH = ['index.html', 'main.tsx', 'App.tsx', 'routes.tsx', 'CartContext.tsx'];
const DOES = ['loads main.tsx', 'renders App', 'renders ShopRoutes', 'renders CartBadge', 'has CartBadge in it'];
const pathY = (index: number) => 36 + index * 50;
// How far the walk from the top has come; -1 while only searching.
const WALK = [-1, -1, 1, 3, 4, 4];

function Picture({ step }: PictureProps) {
  const walk = WALK[step];
  const found = step >= 4;
  return (
    <Canvas>
      <Words x={20} y={24} small tone="dim">the files that the app uses</Words>
      {PATH.map((file, index) => (
        <g key={file}>
          <Box x={34} y={pathY(index)} w={136} h={34} label={file} tone={index === walk ? 'active' : index < walk ? 'ok' : 'plain'} />
          {index > 0 && <Line from={[102, pathY(index) - 15]} to={[102, pathY(index) - 2]} arrow tone={index <= walk ? 'ok' : 'dim'} />}
          <Words x={180} y={pathY(index) + 22} small tone={index === walk ? 'active' : 'plain'} hidden={index > walk}>{DOES[index]}</Words>
        </g>
      ))}
      <Dot x={20} y={pathY(Math.max(walk, 0)) + 17} r={7} hidden={walk < 0} />

      <Words x={350} y={24} small tone="dim">the page</Words>
      <Box x={350} y={34} w={110} h={40} label="Cart: 2" tone={found ? 'ok' : 'active'} />

      <Words x={326} y={148} small tone={step === 1 ? 'active' : 'dim'} hidden={step < 1}>{'search: "cart"'}</Words>
      <Box x={step < 1 ? 350 : 326} y={step < 1 ? 34 : 158} w={144} h={50} label="OldCartWidget" sub={step === 1 ? 'the first match' : 'nobody imports it'} tone={step === 1 ? 'active' : 'bad'} ghost={step > 1} hidden={step < 1} />
      <Box x={326} y={218} w={144} h={50} label={step === 5 ? 'CartBadge' : '?'} sub={step === 5 ? 'imported by routes' : 'more matches'} tone={step === 5 ? 'ok' : 'dim'} hidden={step < 1} />

      <Words x={34} y={290} small tone={found ? 'ok' : 'dim'}>
        {['Which file draws this link?', 'a match is a word, not proof', 'start where the browser starts', 'follow what each file renders', 'this file draws the link', 'then use search to check'][step]}
      </Words>
    </Canvas>
  );
}

export const whichFileScene: Scene = {
  id: 'which-file',
  title: 'The way from the first file to the screen',
  question: 'Which file draws the thing that I see?',
  lessons: ['r01'],
  Picture,
  limits: 'This is the small project of the lesson. In another project the first file can have another name, and a framework can choose the page from the folder names. The React DevTools can also show you the name of the component that you point at.',
  steps: [
    { title: 'A link on the page', caption: 'You see "Cart: 2" and want to change it. The project has many files, and you know none of them.' },
    { title: 'The quick way goes wrong', caption: 'You search for "cart" and open the first match, OldCartWidget. The word is in that file, but no other file imports it. So it cannot be on the page.' },
    { title: 'Start at the door', caption: 'The browser loads index.html, and that loads main.tsx. This file starts React and renders App.' },
    { title: 'Follow what is rendered', caption: 'App renders ShopRoutes. In routes.tsx you find the header of the page, with CartBadge in it. You read only a few lines in each file.' },
    { title: 'The file that draws it', caption: 'routes.tsx imports CartBadge from CartContext.tsx. Here is the text "Cart:" and the number. This is the file to change.' },
    { title: 'Now search helps', caption: 'You know the name now. Search for CartBadge and you see who uses it. First follow the way from the top, then check it with a search.' },
  ],
};
