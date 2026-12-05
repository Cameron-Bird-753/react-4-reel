// Lesson i11: useLayoutEffect vs useEffect (docs/architecture/curriculum.md,
// Intermediate track; docs/architecture/lessons-m14-spec.md section i11). The
// demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11. A layout effect
// runs after the DOM update but before the browser paints; a plain effect runs
// after the paint. Use the first when a measurement must change what is
// painted, and keep its work small.
import type { Lesson } from '../../../engine/types';
import { i11Variants } from './variants';

function Plain() {
  return (
    <p>
      A tooltip has to measure itself before it can choose a place on the
      screen.
    </p>
  );
}

function Technical() {
  return (
    <p>
      useLayoutEffect runs after React updates the DOM and before the browser
      paints.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      Measuring in a plain useEffect paints one frame with the tooltip in the
      wrong place.
    </p>
  );
}

export const i11Lesson: Lesson = {
  id: 'i11',
  track: 'intermediate',
  lab: 'chat',
  title: 'useLayoutEffect vs useEffect',
  plainGoal:
    'Measure and reposition a tooltip before the browser paints, so it never shows in the wrong place, and keep layout work small.',
  variants: i11Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline',
      steps: [
        'Mount the Good variant and read the Timeline: a layout effect run comes before the commit that places the tooltip.',
        'Switch to the Bad variant: the same measurement now prints a plain effect run after the commit.',
      ],
    },
  ],
  versions: {
    same: 'Both React 18 and React 19 provide useLayoutEffect and useEffect with the same timing: a layout effect runs after the DOM update and before the browser paints, and a plain effect runs after the paint.',
    source: 'https://react.dev/reference/react/useLayoutEffect',
  },
  review: [
    {
      snippet: `function Tooltip() {
  const ref = useRef(null);
  const [place, setPlace] = useState('above');

  useEffect(() => {
    setPlace(roomAbove(ref) ? 'above' : 'below');
  }, []);

  return <div ref={ref} data-place={place}>Sent at 09:41</div>;
}`,
      question: 'Why does the tooltip flicker once before it settles below the message?',
      choices: [
        'useEffect runs after the paint, so one frame shows the first placement',
        'useRef returns a new object on every render, so the measurement is lost',
        'The dependency array is empty, so React never runs the effect',
      ],
      answer: 0,
      why: 'The measurement that changes what is painted belongs in useLayoutEffect: it runs after the DOM update but before the browser paints, so the wrong placement never reaches a frame. A plain effect runs after the paint and leaves the first frame wrong.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain useLayoutEffect and when to use it instead of useEffect. I understand components, props, state, rendering, effects and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['effects-sync'],
  pitfalls: ['layout-flicker'],
};
