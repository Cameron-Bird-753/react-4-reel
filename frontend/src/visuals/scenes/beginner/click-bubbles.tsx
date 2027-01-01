// Scene: a click travels up the DOM tree (visuals-spec section 1).
import { Box, Canvas, Dot, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const BUTTONS = ['Tea', 'Bread', 'Jam', 'Milk'];
const buttonX = (index: number) => 18 + index * 114;

function Picture({ step }: PictureProps) {
  const added = step >= 2;
  const own = step === 1 || step === 2;
  const shared = step >= 3;
  const click = step === 2 || step === 4 ? 'button' : step === 5 ? 'list' : step === 6 ? 'box' : 'none';
  const travels = step >= 4;
  const dot = click === 'list' ? { x: 186, y: 126 } : click === 'box' ? { x: 186, y: 46 } : { x: 444, y: 212 };
  return (
    <Canvas>
      <Line from={[240, 68]} to={[240, 104]} tone={click === 'box' ? 'active' : 'dim'} />
      {BUTTONS.map((label, index) => (
        <Line
          key={label}
          from={[240, 148]}
          to={[buttonX(index) + 48, 190]}
          tone={index === 3 && (click === 'list' || click === 'box') ? 'active' : 'dim'}
          hidden={index === 3 && !added}
        />
      ))}
      <Box x={170} y={24} w={140} h={44} label="div" sub="the box" tone={click === 'box' ? 'active' : 'plain'} />
      <Box x={170} y={104} w={140} h={44} label="ul" sub="the list" tone={click === 'list' ? 'ok' : 'plain'} />
      {BUTTONS.map((label, index) => (
        <Box
          key={label}
          x={buttonX(index)}
          y={190}
          w={96}
          h={44}
          label={label}
          sub="button"
          tone={index === 3 && click === 'button' ? (travels ? 'active' : 'bad') : 'plain'}
          hidden={index === 3 && !added}
        />
      ))}
      {[0, 1, 2].map((index) => (
        <Box
          key={index}
          x={shared ? 326 : buttonX(index) + 7}
          y={shared ? 112 : 246}
          w={82}
          h={28}
          label="listener"
          tone={shared ? 'ok' : 'warn'}
          hidden={!own && !(shared && index === 0)}
        />
      ))}
      <Words x={408} y={266} anchor="middle" small tone="bad" hidden={step !== 2}>
        no listener
      </Words>
      <Words x={20} y={266} small hidden={step !== 5}>
        event.target = the button Milk
      </Words>
      <Words x={20} y={288} small hidden={step !== 5}>
        event.currentTarget = the list
      </Words>
      <Dot {...dot} r={7} tone={travels ? 'active' : 'bad'} hidden={click === 'none'} />
      <Words x={20} y={50} small tone={travels ? 'active' : 'bad'} hidden={click === 'none'}>
        dot = the click
      </Words>
    </Canvas>
  );
}

export const clickBubblesScene: Scene = {
  id: 'click-bubbles',
  title: 'A click travels up the tree',
  question: 'How can one listener hear every button?',
  lessons: ['b05'],
  Picture,
  limits:
    'Before it goes up, the event first travels down from the page to the button. Each button sits in its own li, and the click passes that too. A few events, such as focus, do not go up. Code can also stop an event on its way.',
  steps: [
    { title: 'The page is a tree', caption: 'The browser keeps the page as a tree of nodes. This box holds a list, and the list holds three buttons.' },
    { title: 'A listener on each button', caption: 'You want to know which button was clicked. The first idea: give each button its own listener.' },
    { title: 'A new button is silent', caption: 'Code adds a fourth button later and forgets the listener. Someone clicks it, and nothing happens.' },
    { title: 'One listener on the list', caption: 'Take the listeners off the buttons and put one on their parent, the list.' },
    { title: 'Click the new button', caption: 'The click starts at the button Milk, which has no listener of its own.' },
    { title: 'The click goes up', caption: 'The event goes up to the parent. This is called bubbling. The listener on the list runs, and event.target tells it which button was clicked.' },
    { title: 'And further up', caption: 'The click goes on to the box and up to the top of the page. Every parent on the way could listen.' },
  ],
};
