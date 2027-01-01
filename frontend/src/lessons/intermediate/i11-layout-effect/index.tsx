// Lesson i11: useLayoutEffect vs useEffect (docs/architecture/curriculum.md,
// Intermediate track; docs/architecture/lessons-m14-spec.md section i11). The
// demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11. A layout effect
// runs after the DOM update but before the browser paints; a plain effect runs
// after the paint. Use the first when a measurement must change what is
// painted, and keep its work small.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i11Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A stagehand hangs a sign before the curtain goes up. They measure the
        wall and the sign, choose the height, and only then drill the hole. If
        they measured after the curtain was up, the audience would watch the
        sign appear in one place and jump to another.
      </p>
      <p>
        A tooltip is that sign. It has to know its own height and how much room
        is above the message before it can decide whether to sit above or
        below. In the Good demo the tooltip does that measuring in the moment
        just before the screen is drawn, so nobody sees the first guess. In the
        first Bad demo it measures just after the screen is drawn: for one
        frame the tooltip is above the message, cut off by the edge of the chat
        window, and then it drops into place. That quick jump is the flicker.
      </p>
      <p>
        The second Bad demo shows the other danger. Measuring and calculating
        before the screen is drawn is only cheap if the work is small. A heavy
        loop in that moment holds the whole screen back, because the browser
        cannot draw anything until the work finishes.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="use-layout-effect">useLayoutEffect</Term> is an effect that
        runs after React has written the new DOM but before the browser{' '}
        <Term id="paint">paints</Term>. If it measures an element and sets state,
        React re-renders and commits again straight away, still before that
        paint. The browser therefore only ever shows the corrected result.
        useEffect runs after the paint, so its first frame shows whatever the
        component rendered before the effect had its say. That visible jump is
        the <Term id="flicker">flicker</Term>.
      </p>
      <p>
        &quot;After the paint&quot; is the normal case for useEffect, not a promise.
        When the update comes from a click or a key press, React may run the
        effect before the browser paints, and then you do not see the jump. Do
        not rely on that: when the screen must never show the first value, use
        useLayoutEffect.
      </p>
      <p>
        The Timeline shows the difference. With useLayoutEffect, the{' '}
        <code>layout effect run</code> line comes before the commit line of the
        re-render that repositions the tooltip. With useEffect, a{' '}
        <code>commit</code> line comes first, then a plain <code>effect run</code>
        line, and only then the re-render that moves the tooltip. The{' '}
        <Term id="layout">layout</Term> is the browser&apos;s step of turning
        the styled DOM into boxes on the screen; measuring in a layout effect
        works on the DOM React just wrote.
      </p>
      <p>
        The same timing applies on mount: React writes the DOM, runs the layout
        effects, lets the browser paint, and then runs the passive effects. A
        layout effect can therefore measure the tooltip&apos;s real
        <code>offsetHeight</code> and the message&apos;s position even on the
        first render, which is exactly what the Good demo does. The cost of
        that guarantee is that everything inside a layout effect delays the
        paint: the Bad heavy-layout-effect demo puts a large loop there and the
        chat window appears only when the loop ends. Keep layout effects to the
        measurement that must change the paint, and move everything else to a
        plain effect or an event handler.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: measuring in useEffect after the paint</h3>
      <p>
        Select &quot;Bad: measure in useEffect after the paint&quot; and watch
        the chat window. The tooltip first appears above the message, where the
        top edge of the window cuts it off, and then jumps below. The line
        &quot;Frames shown in the wrong place&quot; climbs with every
        open, and the Timeline shows a <code>commit</code> line, then a plain{' '}
        <code>effect run</code> line, then another commit that moves the
        tooltip.
      </p>
      <p>
        Why: the component&apos;s first render guesses &quot;above&quot;. That
        guess is written to the DOM and the browser paints it, and only after
        the paint does the useEffect measure the tooltip and correct the
        placement. The correction itself is right; it just arrives one frame
        too late, and that frame is the flicker.
      </p>

      <h3>Bad: a heavy layout effect blocks the paint</h3>
      <p>
        Select &quot;Bad: a heavy layout effect blocks the paint&quot;. The chat
        window appears late, all at once, and the line under it reports that the
        layout effect blocked the paint for some milliseconds. Click
        &quot;Measure again with the heavy loop&quot; and the delay repeats.
      </p>
      <p>
        Why: React has to finish every layout effect before it lets the browser
        paint. A large loop in that phase keeps the previous screen on display,
        so the chat window
        cannot appear until the loop is done. A
        measurement needs only a few property reads; a long calculation is work
        that does not have to happen before the paint.
      </p>

      <h3>Good: measuring in useLayoutEffect before the paint</h3>
      <p>
        Select the Good variant: the tooltip is already below the message from
        its first visible frame, the wrong-place counter stays at 0, and the
        Timeline shows a <code>layout effect run</code> line before the commit
        that places the tooltip. The slowed loop opens and closes the tooltip
        every 1.5 s, so the correction happens again and again and still never
        reaches the screen in the wrong place.
      </p>
    </div>
  );
}

export const i11Lesson: Lesson = {
  id: 'i11',
  track: 'intermediate',
  lab: 'chat',
  title: 'useLayoutEffect vs useEffect',
  plainGoal:
    'Measure and reposition a tooltip before the browser paints with useLayoutEffect, so it never shows in the wrong place, and keep layout work small enough not to block the paint.',
  variants: i11Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline (layout effect run before effect run)',
      steps: [
        'Mount the Good variant and read the Timeline from the top: the layout effect run line comes before the commit line of the render that places the tooltip below the message.',
        'Switch to the measure-in-effect variant: a commit line now comes first, then a plain effect run line, and only then the commit that moves the tooltip. That order is the one-frame flicker.',
        'Use Pause timeline and Next event to step through the lines one at a time; the layout effect run sits inside the commit, the plain effect run after it.',
      ],
    },
    {
      tool: 'Performance panel paint markers',
      steps: [
        'Open the browser DevTools Performance panel, start a recording, and let the slowed loop open the tooltip once; stop the recording.',
        'Find the paint markers around the chat window. In the Good variant the first paint already shows the tooltip below the message; in the measure-in-effect variant an earlier paint shows it above, and a later paint moves it.',
        'Compare the paint markers with the Timeline lines: an effect run after the commit that is followed by another paint is a correction arriving after the screen was already drawn.',
      ],
    },
  ],
  versions: {
    same: 'React 18 and React 19 provide both hooks with the same timing: useLayoutEffect runs after the DOM update and before the browser paints, and useEffect normally runs after the paint. After a click or a key press React may run useEffect before the paint too, so the flicker is not certain, but only useLayoutEffect promises that it cannot be seen. The dependency array, the cleanup and the StrictMode double invocation of effects also behave the same in both versions. Use a layout effect only for work that must change what is painted, and keep it small, because it delays the paint.',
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
      question:
        'The tooltip appears above the message for a moment and then jumps below. Why?',
      choices: [
        'useEffect runs after the paint, so one frame shows the first placement before the measurement corrects it',
        'useRef returns a new object on every render, so the measurement is lost',
        'The empty dependency array stops React from running the effect at all',
      ],
      answer: 0,
      why: 'The first render guesses "above" and React writes that to the DOM. The browser paints it, and only then does useEffect measure the room above and set the corrected placement. The correction is right but one frame late, which is the visible jump. useLayoutEffect runs before the paint and would make the same correction invisible.',
    },
    {
      snippet: `function Panel() {
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    setWidth(boxRef.current?.offsetWidth ?? 0);
  });

  return <div ref={boxRef}>Wide panel content</div>;
}`,
      question:
        'The panel renders an extra time whenever its width changes, and it measures the DOM after every render. What is wrong?',
      choices: [
        'The layout effect has no dependency array, so it measures after every render, and each new width makes React render again before the paint',
        'useLayoutEffect cannot read offsetWidth; only useEffect can measure the DOM',
        'A ref is null inside a layout effect, so the measurement always returns 0',
      ],
      answer: 0,
      why: 'Without a dependency array the layout effect runs after every render and reads the layout again, before the browser can paint. Whenever the measured width differs from the state, React renders once more; it stops when the two are equal, because setting the same value changes nothing. List the values that can change the width as dependencies, and if the width is only needed in an event handler, measure it there instead.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain useLayoutEffect and when to use it instead of useEffect. I understand components, props, state, rendering, effects and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a tooltip measured in useEffect, and a heavy loop inside useLayoutEffect), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['effects-sync'],
  pitfalls: ['layout-flicker'],
  // The section names the order and hypothesis steps.
  troubleshooting: {
    order:
      'Order: read the Timeline for the moment the tooltip appears. A plain effect run after the commit means the browser already had a frame with the first placement, so the correction is the flicker. A layout effect run before the commit that places the tooltip means the correction happened before the paint.',
    hypothesis:
      'Hypothesis: the placement measurement changes what is painted but runs in useEffect, or a layout effect blocks the paint with work that does not need to happen there. Move only that measurement into useLayoutEffect, keep the loop out of it, and replay the slowed loop: the wrong-place counter should stay at 0, and the Timeline should show the layout effect run before the commit.',
  },
};
