// Field Guide entry: something jumps or flickers right after it appears
// (lesson i11, docs/architecture/lesson-spec.md section 11 and the section i11
// Field Guide line). The demo reuses the lesson's Good tooltip, which measures
// in useLayoutEffect before the paint, and its Bad variant, which measures in a
// plain useEffect and so paints one frame in the wrong place.
import {
  goodTooltipVariant,
  measureInEffectVariant,
} from '../../../lessons/intermediate/i11-layout-effect/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'layout-flicker',
  symptom:
    'A tooltip, menu, badge or panel appears for a frame in the wrong place and then jumps to its final position. The jump is easy to miss at full speed but shows up as a flicker when the element appears and disappears slowly.',
  plainSymptom: 'Something jumps or flickers right after it appears',
  category: 'rendering',
  causes: [
    {
      cause:
        'The measurement that decides the placement runs in useEffect, which runs after the browser has painted. The component renders a first guess, the browser paints it, and only then does the effect measure and set the corrected placement, so the wrong guess is a visible frame.',
      howToConfirm: [
        {
          tool: "this entry's demo",
          steps: [
            'Select "Bad: measure in useEffect after the paint" and watch the top of the chat window: the tooltip appears above the message, clipped, and then drops below it.',
            'Read the line "Frames shown in the wrong place": it climbs every time the slowed loop opens the tooltip.',
            'Switch to the Good variant: the tooltip is below the message from its first frame and the counter stays at 0.',
          ],
        },
        {
          tool: 'Timeline and the Performance panel',
          steps: [
            'In the Bad variant read the Timeline: a commit line comes first, then a plain effect run line, then another commit that moves the tooltip.',
            'Record the mount in the browser Performance panel: a paint marker sits between the first commit and the commit that moves the tooltip.',
            'In the Good variant the Timeline shows a layout effect run before the commit that places the tooltip, and the first paint marker already shows it in place.',
          ],
        },
      ],
      fix: 'Move only the measurement that changes the placement into useLayoutEffect. It runs after React writes the DOM and before the browser paints, so the correction lands in the same frame the element appears in. Keep everything that does not change the paint in a plain effect or an event handler.',
    },
    {
      cause:
        'A heavy calculation or loop runs inside useLayoutEffect. React must finish every layout effect before it lets the browser paint, so the new screen is held back and then appears late or in one jump instead of appearing at once.',
      howToConfirm: [
        {
          tool: "the i11 lesson's heavy-layout-effect variant",
          steps: [
            'Open the i11 lesson and select "Bad: a heavy layout effect blocks the paint".',
            'Watch the chat window appear late, and read the timing line: it reports how long the layout effect blocked the paint.',
            'In the Performance panel, find a long task on the main thread between the commit and the first paint marker, with no paint in between.',
          ],
        },
      ],
      fix: 'Keep layout effects to the small reads and writes that must happen before the paint (a height, a scroll position, a focus call). Move large calculations to a plain effect, a memoised value computed during render, or an event handler, where they do not hold back the first paint.',
    },
  ],
  demo: { good: goodTooltipVariant, bad: measureInEffectVariant },
  concepts: ['effects-sync'],
  lessons: ['i11'],
  scene: 'before-paint',
  learnMore: `I am learning React (intermediate level). Explain why something jumps or flickers right after it appears, and how useLayoutEffect prevents it. I understand components, props, state, rendering, effects and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a placement measured in useEffect, and a heavy loop inside useLayoutEffect), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
