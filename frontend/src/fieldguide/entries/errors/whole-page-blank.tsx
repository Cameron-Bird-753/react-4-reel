// Field Guide entry: a render error takes the whole screen down (lesson i10,
// docs/architecture/lesson-spec.md section 11). The demo reuses lesson i10's
// Good per-widget boundaries and its Bad variant with one boundary around the
// whole panel, so the learner can compare how far the fallback reaches.
import {
  oneBoundaryForAllVariant,
  safeWidgetsVariant,
} from '../../../lessons/intermediate/i10-error-boundaries/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'whole-page-blank',
  symptom:
    'The screen goes blank or loses a whole group of widgets: the Console shows the error and names the component that threw, and no useful fallback appears where the content should be',
  plainSymptom: 'Whole page goes blank',
  category: 'errors',
  causes: [
    {
      cause:
        'A component throws during render and no error boundary sits above it, so React unmounts the whole React tree and the page shows nothing. This is the cause without the demo; add a boundary around the app or around the risky area.',
      howToConfirm: [
        {
          tool: 'Console and the React DevTools tree',
          steps: [
            'Reproduce the crash and read the Console: with no boundary, React 19 reports the error as uncaught and warns "An error occurred in the <...> component. Consider adding an error boundary to your tree" (React 18 says "The above error occurred in the <...> component" instead).',
            'Follow the source from that component up to the root: no error boundary wraps it anywhere on the way.',
            'Open React DevTools > Components: the component tree is gone after the error, which is why the page is blank rather than showing one broken widget.',
          ],
        },
        {
          tool: 'Sources breakpoint',
          steps: [
            'In Sources, turn on pausing on uncaught and on caught exceptions (React catches render errors itself), then repeat the action that breaks the screen.',
            'The debugger stops on the throwing line; look at the Scope pane to see the value that made the component throw.',
          ],
        },
      ],
      fix: 'Wrap the risky subtree (or the app root) in an error boundary with a fallback that tells the user what happened, and fix the throwing code. A boundary does not repair the bug, but it keeps the rest of the page usable while you do.',
    },
    {
      cause:
        'One error boundary wraps a whole group of widgets. The boundary catches the one widget that throws and replaces its entire subtree with the fallback, so every widget in the group disappears and the page looks blank. The demo in this entry shows this cause.',
      howToConfirm: [
        {
          tool: "This entry's demo",
          steps: [
            'Select "Bad: one boundary for everything" and click "Break the reactions widget".',
            'The room header, the reactions and the members are all replaced by one fallback, and the Console message names the single PanelBoundary as the boundary React used.',
            'Switch to "Good: each widget has its own boundary" and break the same widget: only the reactions widget shows the fallback, and the room header and composer keep rendering.',
          ],
        },
        {
          tool: 'React DevTools > Components',
          steps: [
            'Inspect the tree before the crash and count the boundary components (WidgetBoundary or PanelBoundary in the demo): one per widget means a local failure, one around the group means the whole group can vanish.',
            'After the crash, select the fallback and walk up to the boundary that renders it; its state shows the error message and its position shows how much of the page it owns.',
          ],
        },
      ],
      fix: 'Split the big boundary into one boundary per independent widget, each with its own fallback and reset. A failing widget then loses only its own panel, and the rest of the page keeps working; lesson i10\'s Good variant shows the per-widget shape.',
    },
  ],
  demo: { good: safeWidgetsVariant, bad: oneBoundaryForAllVariant },
  concepts: [],
  lessons: ['i10', 'i12', 'r12'],
  scene: 'error-climb',
  learnMore: `I am learning React (intermediate level). Explain why a render error can make the whole page go blank, and how an error boundary limits the damage. I understand components, rendering, state and events.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (no boundary at all, and one boundary around all the widgets together), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
