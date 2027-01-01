// Scene: what waits and what stays with Suspense (visuals-spec section 1).
import { Bar, Box, Canvas, Line, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const STEPS = [
  { view: 'one', revenue: 90, latency: 40 },
  { view: 'one', revenue: 200, latency: 90 },
  { view: 'each', revenue: 90, latency: 40 },
  { view: 'each', revenue: 200, latency: 90 },
  { view: 'each', revenue: 200, latency: 200 },
  { view: 'loop', revenue: 0, latency: 0 },
  { view: 'kept', revenue: 0, latency: 0 },
];
const FULL = 200;

function Picture({ step }: PictureProps) {
  const { view, revenue, latency } = STEPS[step];
  const one = view === 'one';
  const promises = view === 'loop' || view === 'kept';
  const revenueShown = (view === 'each' && revenue === FULL) || view === 'kept';
  const latencyShown = view === 'each' && latency === FULL;
  return (
    <Canvas>
      <Box x={20} y={12} w={440} h={36} label="Header: stays on the screen" tone="ok" />

      <Words x={20} y={72} small tone="active">
        {one ? 'one Suspense boundary' : 'its own boundary'}
      </Words>
      <Words x={460} y={72} anchor="end" small tone="active" hidden={view !== 'each'}>
        its own boundary
      </Words>
      <Box x={20} y={80} w={440} h={88} label="" ghost tone="active" hidden={!one} />
      <Box x={20} y={80} w={212} h={88} label="" ghost tone="active" hidden={one} />
      <Box x={248} y={80} w={212} h={88} label="" ghost tone="active" hidden={view !== 'each'} />

      <Box x={80} y={98} w={320} h={52} label="Loading the dashboard..." sub="one fallback for both" tone="warn" hidden={!one} />
      <Box x={36} y={98} w={180} h={52} label="Loading..." sub="fallback" tone="warn" hidden={one || revenueShown} />
      <Box x={264} y={98} w={180} h={52} label="Loading..." sub="fallback" tone="warn" hidden={view !== 'each' || latencyShown} />
      <Box x={36} y={revenueShown ? 98 : 190} w={180} h={52} label="Revenue" sub="on the screen" tone="ok" hidden={!revenueShown} />
      <Box x={264} y={latencyShown ? 98 : 190} w={180} h={52} label="Latency" sub="on the screen" tone="ok" hidden={!latencyShown} />

      {[
        { name: 'Revenue data', width: revenue, y: 198 },
        { name: 'Latency data', width: latency, y: 234 },
      ].map(({ name, width, y }) => (
        <g key={name}>
          <Words x={20} y={y + 14} small hidden={promises}>
            {name}
          </Words>
          <Bar x={124} y={y} w={FULL} tone="dim" hidden={promises} />
          <Bar x={124} y={y} w={width} tone={width === FULL ? 'ok' : 'active'} hidden={promises} />
          <Words x={340} y={y + 14} small tone={width === FULL ? 'ok' : 'dim'} hidden={promises}>
            {width === FULL ? 'is here' : 'on its way'}
          </Words>
        </g>
      ))}
      <Words x={20} y={282} tone="bad" hidden={step !== 1}>
        Revenue is ready, but it is hidden
      </Words>

      {[1, 2, 3].map((number) => (
        <g key={number}>
          <Box
            x={view === 'loop' ? 20 + (number - 1) * 150 : 20}
            y={196}
            w={110}
            h={50}
            label={`promise ${number}`}
            sub={view === 'loop' ? 'made in render' : 'made once'}
            tone={view === 'loop' ? 'bad' : 'ok'}
            hidden={!promises || (view === 'kept' && number > 1)}
          />
          <Line from={[number * 150 - 16, 221]} to={[number * 150 + 16, 221]} arrow tone="bad" hidden={view !== 'loop' || number > 2} />
        </g>
      ))}
      <Words x={442} y={226} tone="bad" hidden={view !== 'loop'}>
        ...
      </Words>
      <Words x={20} y={276} tone="bad" hidden={view !== 'loop'}>
        each new try waits for a new promise
      </Words>
      <Words x={150} y={226} tone="ok" hidden={view !== 'kept'}>
        the new try reads the same promise
      </Words>
    </Canvas>
  );
}

export const suspenseBoundaryScene: Scene = {
  id: 'suspense-boundary',
  title: 'Who waits for whom',
  question: 'What stays on the screen while one part waits?',
  lessons: ['a06'],
  clip: 'suspense',
  Picture,
  limits:
    'Reading a promise with use is new in React 19. In React 18, Suspense waits for lazy code, or for data through a library that supports it. An update inside a transition can keep the old content instead of showing the fallback again.',
  steps: [
    { title: 'One boundary for both', caption: 'Revenue and Latency both wait for data. The nearest Suspense boundary above them shows its fallback. The header is outside the boundary, so it stays.' },
    { title: 'Ready, but hidden', caption: 'The data for Revenue is here. But the boundary shows its children together, so Revenue has to wait for the slow Latency.' },
    { title: 'A boundary for each', caption: 'Start again. Now each part has a boundary of its own, with its own small fallback.' },
    { title: 'Only the slow one waits', caption: 'The data for Revenue is here, so React tries Revenue again and shows it. Latency still shows its fallback.' },
    { title: 'The last answer', caption: 'The data for Latency is here too. React tries Latency again, and it takes the place of its fallback.' },
    { title: 'A promise made in render', caption: 'Revenue makes its promise while it renders. Each time the promise is done, React tries again, and the new try makes a new promise. The fallback stays forever.' },
    { title: 'Keep the promise', caption: 'Make the promise once, outside render, or read it from a cache. The new try finds the same promise, which is done, and Revenue appears.' },
  ],
};
