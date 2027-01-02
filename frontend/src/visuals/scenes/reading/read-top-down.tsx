// Scene: the six parts of a component and one question for each (visuals-spec
// section 1).
import { Box, Canvas, Dot, Words } from '../../draw';
import type { PictureProps, Scene } from '../../types';

const PARTS = [
  { name: 'props', ask: 'Who owns this?', found: 'items: the parent' },
  { name: 'state', ask: 'What is remembered?', found: 'coupon: this component' },
  { name: 'derived values', ask: 'Can it be calculated?', found: 'total: items and coupon' },
  { name: 'effects', ask: 'Where is the cleanup?', found: 'page title: put back' },
  { name: 'handlers', ask: 'What does it change?', found: 'Remove: asks the parent' },
  { name: 'JSX', ask: 'What if it is empty?', found: 'says "Nothing here"' },
];
const partY = (index: number) => 34 + index * 40;

function Picture({ step }: PictureProps) {
  const at = step - 1;
  const bug = step === 7;
  return (
    <Canvas>
      <Words x={36} y={24} small tone="dim">CartPanel, 60 lines</Words>
      <Words x={230} y={24} small tone="dim">{step === 0 ? 'where to start?' : bug ? '"The total is wrong"' : 'what you know now'}</Words>
      {PARTS.map((part, index) => {
        const here = bug ? index === 2 : index === at;
        const read = index < at;
        return (
          <g key={part.name}>
            <Box x={36} y={partY(index)} w={160} h={32} label={part.name} tone={here ? 'active' : read && !bug ? 'ok' : bug ? 'dim' : 'plain'} />
            <Box x={index < at || bug ? 230 : 36} y={partY(index)} w={index < at || bug ? 232 : 160} h={32} label={part.found} tone={here && bug ? 'active' : bug ? 'dim' : 'ok'} hidden={index >= at && !bug} />
            <Words x={230} y={partY(index) + 21} tone="active" hidden={bug || index !== at}>{part.ask}</Words>
          </g>
        );
      })}
      <Dot x={20} y={partY(bug ? 2 : Math.max(at, 0)) + 16} r={7} hidden={step === 0} />
      <Words x={36} y={290} small tone={step === 0 ? 'plain' : 'active'}>
        {step === 0 ? 'six parts, from top to bottom' : bug ? 'one part to open, not 60 lines' : `part ${step} of 6`}
      </Words>
    </Canvas>
  );
}

export const readTopDownScene: Scene = {
  id: 'read-top-down',
  title: 'Six parts, six questions',
  question: 'Where do I start in a long component?',
  lessons: ['r02', 'r05', 'r12'],
  Picture,
  limits: 'Not every component has all six parts, and some teams put them in another order. The questions stay the same. Hooks must be at the top level of the component, before any early return.',
  steps: [
    { title: 'Do not start in the middle', caption: 'A component of 60 lines looks like a lot. But it has only six kinds of code. Go from the top to the bottom and ask one question at each part.' },
    { title: 'Props', caption: 'What comes from outside, and who owns it? The list of items comes from the parent, so this component may only read it.' },
    { title: 'State', caption: 'What does the component remember? Only the coupon and the last removed item. This component owns both.' },
    { title: 'Derived values', caption: 'What is worked out from props and state? The total is calculated in each render. There is no second copy of it that could be wrong.' },
    { title: 'Effects', caption: 'What does it keep in step with the world outside? The title of the browser tab. The cleanup puts the old title back.' },
    { title: 'Handlers', caption: 'What changes when the user does something? Remove does not touch the list. It calls onRemove, and the parent changes its own list.' },
    { title: 'JSX', caption: 'What is on the page, also when the list is empty, still loading or failed? All of these cases have a line here.' },
    { title: 'Now a bug is a question', caption: 'Somebody says: "The total is wrong." You know that the total is a derived value, so you open that part first, and then look at the items and the coupon that go into it.' },
  ],
};
