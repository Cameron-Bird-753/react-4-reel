// Scene: equal contents, different objects (visuals-spec section 1).
import { Box, Canvas, Line, Words } from '../draw';
import type { PictureProps, Scene } from '../types';

function Picture({ step }: PictureProps) {
  const renders = step === 4;
  const values = step === 5;
  const objects = !renders && !values;
  return (
    <Canvas>
      <g>
        <Box x={24} y={44} w={60} label="a" hidden={!objects} />
        <Line from={[88, 64]} to={[196, 64]} arrow tone="active" hidden={!objects} />
        <Box x={200} y={38} w={200} h={52} label="{ theme: 'dark' }" sub="object 1" tone="active" hidden={!objects} />

        <Box x={24} y={124} w={60} label="b" hidden={!objects || step < 1} />
        <Line from={[88, 144]} to={[196, 144]} arrow tone="warn" hidden={!objects || step < 1} />
        <Box x={200} y={118} w={200} h={52} label="{ theme: 'dark' }" sub="object 2" tone="warn" hidden={!objects || step < 1} />

        <Box x={24} y={204} w={60} label="c" hidden={step !== 3} />
        <Line from={[88, 218]} to={[196, 84]} arrow tone="ok" hidden={step !== 3} />

        <Words x={200} y={212} tone="bad" hidden={step !== 2}>
          a === b is false
        </Words>
        <Words x={200} y={212} tone="ok" hidden={step !== 3}>
          a === c is true
        </Words>
      </g>
      {[1, 2, 3].map((render) => (
        <g key={render}>
          <Words x={24} y={32 + render * 66} hidden={!renders}>
            {`render ${render}`}
          </Words>
          <Box
            x={140}
            y={6 + render * 66}
            w={190}
            h={48}
            label="{ theme: 'dark' }"
            sub={`object ${render}`}
            tone="warn"
            hidden={!renders}
          />
          <Words x={346} y={32 + render * 66} small tone="bad" hidden={!renders || render === 1}>
            not the same
          </Words>
        </g>
      ))}
      <Words x={240} y={104} anchor="middle" tone="ok" hidden={!values}>
        5 === 5 is true
      </Words>
      <Words x={240} y={144} anchor="middle" tone="ok" hidden={!values}>
        {"'dark' === 'dark' is true"}
      </Words>
      <Words x={240} y={184} anchor="middle" tone="bad" hidden={!values}>
        {'{} === {} is false'}
      </Words>
    </Canvas>
  );
}

export const identityScene: Scene = {
  id: 'identity',
  title: 'Same words, different object',
  question: 'Why are two equal objects "different"?',
  lessons: ['b02', 'a02', 'o02'],
  clip: 'twins',
  Picture,
  steps: [
    { title: 'A name points at an object', caption: 'The code makes one object. The name a does not hold the object; it points at it.' },
    { title: 'Write the same again', caption: 'b is written with the same words. But { } makes a new object each time it runs, so there are now two.' },
    { title: 'Compare', caption: 'For objects, === asks: do both names point at the same object? It does not look inside. So a === b is false.' },
    { title: 'Copy the arrow', caption: 'c = a copies the arrow, not the object. Both point at object 1, so a === c is true. A change through c is seen through a.' },
    { title: 'Inside a component', caption: 'A component is a function that runs on each render. An object, array or function written in it is a new one each time.' },
    { title: 'Simple values', caption: 'Numbers, strings and booleans are compared by what they are. That is why they make the safest props and dependencies.' },
  ],
};
