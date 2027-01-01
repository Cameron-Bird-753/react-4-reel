// Scene: a portal in the React tree and in the page (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { Tone } from '../../draw';
import type { PictureProps, Scene } from '../../types';

function Picture({ step }: PictureProps) {
  const portal = step >= 1;
  const clicked = step >= 2;
  const up = step >= 3;
  const wrong = step === 4;
  const right = step === 5;
  const cardTone: Tone = wrong ? 'bad' : up ? 'active' : 'plain';
  const pageDialogX = portal ? 364 : 242;
  return (
    <Canvas>
      <Words x={76} y={22} anchor="middle" tone="dim">
        React tree
      </Words>
      <Words x={353} y={22} anchor="middle" tone="dim">
        the page (DOM)
      </Words>
      <Line from={[188, 12]} to={[188, 236]} />

      <Box x={22} y={36} w={108} h={42} label="Demo" />
      <Line from={[76, 112]} to={[76, 82]} arrow={up} tone={up ? 'active' : 'dim'} />
      <Box x={22} y={114} w={108} h={46} label="Card" sub={up ? 'onClick runs' : undefined} tone={cardTone} />
      <Line from={[76, 194]} to={[76, 164]} arrow={up} tone={up ? 'active' : 'dim'} />
      <Box x={22} y={196} w={108} h={42} label="Dialog" sub={wrong ? 'closed' : undefined} ghost={wrong} tone={wrong ? 'bad' : clicked ? 'warn' : 'plain'} />

      <Box x={299} y={36} w={108} h={42} label="page" />
      <Line from={[296, 112]} to={[335, 82]} />
      <Line from={[418, 112]} to={[371, 82]} arrow={up} tone={up ? 'active' : 'dim'} />
      <Box x={242} y={114} w={108} h={46} label="card" sub={up ? 'not on the way' : undefined} tone={wrong ? 'bad' : 'plain'} />
      <Box x={364} y={114} w={108} h={46} label="layer" sub={up ? 'on the way' : undefined} tone={up ? 'active' : 'plain'} />
      <Line from={[296, 194]} to={[296, 164]} hidden={portal} />
      <Line from={[418, 194]} to={[418, 164]} arrow={up} tone={up ? 'active' : 'dim'} hidden={!portal} />
      <Box x={pageDialogX} y={196} w={108} h={42} label="dialog" sub={wrong ? 'closed' : undefined} ghost={wrong} tone={wrong ? 'bad' : right ? 'ok' : clicked ? 'warn' : 'active'} />

      <Dot x={146} y={up ? 137 : 217} tone="warn" hidden={!clicked} />
      <Dot x={up ? 440 : 454} y={up ? 97 : 184} tone="warn" hidden={!clicked || !portal} />
      <Words x={240} y={270} anchor="middle" tone="active" hidden={step !== 1}>
        two parents: Card in React, layer in the page
      </Words>
      <Words x={240} y={270} anchor="middle" tone="warn" hidden={step !== 2}>
        one click inside the dialog
      </Words>
      <Words x={240} y={270} anchor="middle" tone="active" hidden={step !== 3}>
        in React through Card, in the page past the card
      </Words>
      <Words x={240} y={270} anchor="middle" tone="bad" hidden={!wrong}>
        {'"not inside my box in the page": it closes'}
      </Words>
      <Words x={240} y={270} anchor="middle" tone="ok" hidden={!right}>
        {'"the click hit the dialog": it stays open'}
      </Words>
    </Canvas>
  );
}

export const portalTwoTreesScene: Scene = {
  id: 'portal-two-trees',
  title: 'One dialog, two parents',
  question: 'Why does the card hear a click in a dialog that is somewhere else?',
  lessons: ['a09'],
  Picture,
  limits:
    'This is about handlers such as onClick in JSX. A listener that you add with addEventListener follows the page only. A real dialog also needs a role, a name and care for the keyboard focus.',
  steps: [
    { title: 'Without a portal', caption: 'Card shows a dialog. In the React tree and in the page, the dialog is inside the card. A card that hides what sticks out can cut the dialog off.' },
    { title: 'createPortal', caption: 'The dialog is now drawn in a layer somewhere else in the page. In the React tree nothing moved: Dialog is still a child of Card.' },
    { title: 'A click', caption: 'Someone clicks inside the dialog. Which parents hear it?' },
    { title: 'Up the React tree', caption: 'React sends the click up its own tree, so the onClick of Card runs. In the page, the way up goes through the layer and never through the card.' },
    { title: 'The wrong question', caption: 'Card asks: is the clicked thing inside my box in the page? It is not, so Card takes it for a click outside and closes the dialog. The user only clicked in it.' },
    { title: 'The right question', caption: 'Put the handler on the backdrop behind the dialog, and close only when the click hit the backdrop itself. This click hit the dialog, so the dialog stays.' },
  ],
};
