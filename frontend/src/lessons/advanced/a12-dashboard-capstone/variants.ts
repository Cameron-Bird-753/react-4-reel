// The two a12 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m16-spec.md section a12): the Good dashboard
// after the review and the Bad dashboard with eight seeded bugs. The highlights
// point at the lines the lesson text asks the learner to read: the fixes in the
// Good file and one line for each seeded mistake in the Bad file.
import type { Variant } from '../../../engine/types';
import goodSource from './OpsDashboard.good.tsx?raw';
import seededBugsSource from './seeded-dashboard-bugs.bad.tsx?raw';
import { OpsDashboard } from './OpsDashboard.good';
import { SeededDashboardBugs } from './seeded-dashboard-bugs.bad';

export const goodDashboardVariant: Variant = {
  id: 'good',
  label: 'a dashboard with no known bugs',
  kind: 'good',
  summary:
    'The dashboard after the review: the widget rows are memoised with stable props, the filter keeps the input responsive, the live feed reads one external store, the analytics effect records one event with StrictMode on, and the settings dialog has real dialog semantics and unique ids from useId.',
  Demo: OpsDashboard,
  source: goodSource,
  highlights: [
    {
      lines: [161, 180],
      note: 'the analytics effect records its page view under a stable id once, and its cleanup removes the listener it added, so StrictMode\'s second setup is a no-op',
    },
    {
      lines: [184, 200],
      note: 'the urgent filter value drives the input and a deferred copy drives the grid, so a keystroke commits before the list work',
    },
    {
      lines: [201, 209],
      note: 'the live feed is one store read with useSyncExternalStore, so a commit shows one version of it',
    },
    {
      lines: [388, 406],
      note: 'the settings overlay is a real dialog: role, aria-modal, a label, focus moved in and returned, and useId for each label/input pair',
    },
  ],
};

export const seededBugsVariant: Variant = {
  id: 'seeded-dashboard-bugs',
  label: 'the dashboard with eight seeded bugs',
  kind: 'bad',
  summary:
    'The dashboard before the review, with eight seeded bugs on screen: memo rows with new props, a filter that renders the grid in the urgent update, a promise created in render, an optimistic name with no rollback, feed widgets copying the store in an effect, a dialog-shaped div, two fields sharing one id, and an effect that sends twice under StrictMode.',
  needsStrictMode: true,
  Demo: SeededDashboardBugs,
  source: seededBugsSource,
  highlights: [
    {
      lines: [358, 369],
      note: 'bug 1 (a02): memo rows receive a new style object and a new handler on every parent render, so memo cannot skip them',
    },
    {
      lines: [268, 276],
      note: 'bug 2 (a05): the grid is rebuilt during the keystroke, with no deferred value, so the input waits for the grid (too briefly to feel with eight rows)',
    },
    {
      lines: [199, 225],
      note: 'bug 3 (a06): every render creates a new promise for use, so each retry starts the request again; the guard stops it after ten',
    },
    {
      lines: [282, 308],
      note: 'bug 4 (a07): the handler writes the optimistic name and the catch block never puts the last saved name back',
    },
    {
      lines: [132, 155],
      note: 'bug 5 (a08): each feed widget copies the store into its own state in an effect, and the slow copy lands in a later commit',
    },
    {
      lines: [236, 247],
      note: 'bug 7 (a10): both field copies hard-code id="widget-name"',
    },
    {
      lines: [412, 432],
      note: 'bug 6 (a09): the overlay is a plain div with no dialog role, name or focus handling',
    },
    {
      lines: [258, 266],
      note: 'bug 8 (a11): the analytics effect sends on every setup and keeps no record, so StrictMode\'s second setup sends again',
    },
  ],
};

export const a12Variants: Variant[] = [goodDashboardVariant, seededBugsVariant];
