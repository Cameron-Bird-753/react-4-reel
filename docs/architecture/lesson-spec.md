# Lesson format and engine spec

Status: accepted (owner, 2026-12-03).

## 1. Lesson page layout
```
+-----------------------------------------------------------------------+
| Track > Lab > Lesson 14: useEffect cleanup                    [Reset] |
| Jump to: Plain | Technical | What breaks & why | How to spot it | ... |
+---------------------------------+-------------------------------------+
| CODE (read-only)                | LIVE DEMO (sticky, bounded height,   |
|  [ Good | Bad: no cleanup | ...]|  scrolls inside its own column)     |
|  What you are looking at:       |   (the component, in its own root)  |
|   Good - <one or two sentences> |   [Mount/Unmount] [StrictMode on/off]|
|  line highlights + notes        +-------------------------------------+
|                                 | DOM panel | Timeline | State/Leaks  |
+---------------------------------+-------------------------------------+
| Sections: Plain | Technical | What breaks & why | How to spot it |    |
|           React 18 vs 19 | Code review | Want to know more?           |
+-----------------------------------------------------------------------+
```
The page uses the whole window width with about 1.5rem side padding (prose
keeps its readable measure). The code column takes 60% of the row and the demo
40% (`minmax(0, 6fr) minmax(0, 4fr)`); long code lines wrap and a highlight
note sits on its own row under its line, so neither is pushed off-screen and
the viewer never scrolls sideways. The jump list sits directly under the header
(above the variant view). Between the jump list and the variant view a
full-width "How to read this demo" box (usability-spec section 8) introduces
the three tabs and a three-step way to use them, links to How React updates and
has **Got it**; dismissing it is remembered (`demoTourDismissed` in
`r4r.ui.v1`) and a later lesson shows only a one-line reopen button. The demo
column is sticky while a taller code column
scrolls, and its height is bounded with its own scroll; below a 60rem window
the columns stack, the code column is full width, and neither applies.
A section rail sits fixed at the right edge, vertically centred: it lists Demo
and the seven sections, marks the current one (`aria-current`, bold text and a
`>` marker) and shows a decorative progress track. It is full (about 10rem,
section names) at 100rem and wider, compact (about 2.5rem, one marker per
section with the name as a hover/focus tooltip) from 60rem to 100rem, and
absent below 60rem. The page reserves the rail's width so content is never
covered. Back to top (in the rail, or fixed at the bottom right below 60rem
after one window height of scroll) scrolls to the top and moves focus to the
lesson `h1`.

## 2. Lesson module
One folder per lesson: `frontend/src/lessons/<track>/<id>-<short>/` with `index.tsx` exporting a `Lesson`:
```ts
type Variant = { id: string; label: string; kind: 'good' | 'bad';
  summary: string;                                   // what the demo shows and why, 1-2 plain sentences
  Demo: React.ComponentType; source: string;          // source via `?raw`
  highlights?: { lines: [number, number]; note: string }[];
  prediction?: { question: string; choices: string[]; answer: number; explain: string };
  needsStrictMode?: true;                            // its point only shows with StrictMode on
};
type Lesson = {
  id: string;             // e.g. 'b14'
  track: 'beginner' | 'intermediate' | 'advanced';
  lab: 'clock' | 'shop' | 'chat' | 'dashboard' | 'none';
  title: string; plainGoal: string;
  variants: Variant[];    // >= 1 good and >= 1 bad (b01-b03 may use 'none' lab with JS-only demos)
  controls?: ('mount' | 'strict' | 'slowNetwork' | 'step')[];
  Plain: React.ComponentType; Technical: React.ComponentType;
  whatBreaks: React.ComponentType;   // per bad variant: what the learner sees, and why
  spotIt: { tool: string; steps: string[] }[];
  versions: { same: string; changed?: { r18: string; r19: string; note: string }; newIn19?: boolean; source: string };
  review: CodeReview[];   // >= 1
  learnMore: string;      // LLM prompt, see §6
  concepts: string[];     // concept card ids, §10 (e.g. 'ownership')
  pitfalls: string[];     // field-guide entry ids this lesson demonstrates, §11
};
type CodeReview = { snippet: string; question: string; choices: string[]; answer: number; why: string };
```
A registry (`lessons/index.ts`) lists lessons in order; a test checks every lesson has a good and a bad variant, a `spotIt`, a `review` and a `learnMore`.

`prediction` is optional (practice-spec section 3). When present, `validateLesson` checks that `answer` is a choice index. Only the lesson page asks it: it passes `predict` to `VariantView`, which shows the question in the demo column until the learner chooses, then mounts the demo and shows the result. The "Predict first" toggle is on by default and remembered in `r4r.practice.v1`; the Field Guide reuses `VariantView` without `predict`, so an entry page never hides its demo. `needsStrictMode: true` is optional (usability-spec section 3): it marks a variant whose point (a double render, a double effect run or a double send) only shows with StrictMode on. `VariantView` reads the flag together with the `uiPrefs` store and shows the "Turn StrictMode on" callout while StrictMode is off.

## 3. Code viewer
- Shows `variant.source`; replaces the import specifier `@lab/react` with `react` before display.
- Syntax highlighting via `prism-react-renderer`; long lines wrap (`pre-wrap`, `overflow-wrap: anywhere`), so the viewer never scrolls sideways. A wrapped line keeps its number on the first visual row and the continuation lines line up with the code, not with the number.
- Highlighted line ranges with their note as text on its own row directly under the first line of the range, indented to the code column (no longer pushed to the far right).
- "Diff vs Good" toggle on bad variants: lines that differ from the good variant are marked; the mark stays on the code row, not below a note.

## 4. Panels and controls
- **DomPanel:** MutationObserver on the demo root; tree view of the demo's DOM; changed nodes flash (added green, removed red, changed amber); a log with timestamps; "pause" and "clear".
- **TimelinePanel:** events from the trace bus in order: `render <Comp>`, `commit`, `effect run <Comp>#n (deps changed: x)`, `cleanup <Comp>#n`, `unmount <Comp>`, `setState <Comp> (from -> to)`, StrictMode double-invokes marked "dev-only re-run". Step mode pauses after each event.
- **StatePanel:** current hook values per component; "Alive resources": intervals, timeouts, listeners, subscriptions, with the component that created them; entries still alive after that component unmounted are shown red as **leaks**.
- **Controls:** Reset (new root), Mount/Unmount the demo, StrictMode on/off, slow network (simulated API delay slider), step.
- Panels must be readable by keyboard and screen reader (text log, not colour only).

## 5. Content rules
- Two voices: **Plain** (short sentences, everyday analogies, no unexplained terms) and **Technical** (correct names: reconciliation, commit phase, closure, referential equality...). Every technical term used in Plain is explained there.
- **What breaks & why** describes what the learner *sees* in the demo and panels, then the cause. Never "because it's best practice".
- **Bad variants** include both React mistakes (missing cleanup, wrong deps, index keys) and "not thinking in React" mistakes (touching the DOM directly with `getElementById`/`innerHTML`/`classList`, mutating props or state, side effects during render, jQuery-style code).
- **How to spot it** follows the troubleshooting method (§9) and names a concrete tool and what to look at (e.g. "React DevTools > Components > select Clock: hooks show 3 intervals").
- **React 18 vs 19**: states what is the same; for differences show both codes; each claim names its react.dev page in `source`. If unsure, leave it out.
- No real company, product or person names in examples.

## 6. "Want to know more?" prompt
A copy button plus the text. Template:
```
I am learning React (<track> level). Explain <concept> to me. I understand <prerequisites>.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.
```

## 7. Progress
localStorage key `r4r.progress.v1`: `{ [lessonId]: { visited: boolean, reviewCorrect: number } }`. Track page shows progress per lesson. No other persistence.

## 8. Simulated services (labs)
- `fakeApi(path, { delayMs, failRate })`: returns fixture data after a delay; honours `AbortSignal`.
- `fakeSocket(room)`: `subscribe(cb) => unsubscribe`, emits messages on an interval. Both report to the resource tracker.

## 9. Troubleshooting method card
The 7 steps from `curriculum.md` ("Troubleshooting method") as a reusable component. Every "How to spot it" section renders the card with the steps that matter for this bug filled in (e.g. step 3: "owner is `<Cart>`; DevTools > Components > Cart > hooks: State [3 items]"). A "Ask an AI agent" box turns the filled-in steps into a question to copy.

## 10. Concept cards and glossary
- Concept cards for the core mental models (`curriculum.md`): plain + technical text, a tiny visual, links to lessons. Ids: `ownership`, `data-flow`, `pure-render`, `snapshot`, `identity`, `effects-sync`, `async-order`, `semantic-dom`.
- Glossary page: every technical term used in a lesson (plain + technical one-liners). A test fails if a lesson's Technical text uses a term marked `<Term>` that has no glossary entry.

## 11. Bug Field Guide (pitfall catalogue)
Grows independently of lessons; most troubleshooting knowledge lives here.
- Entry: `{ id, symptom, plainSymptom, category, causes: { cause, howToConfirm: { tool, steps }[], fix }[], demo?: { good, bad } (same Variant shape as §2), concepts, lessons, versions?, learnMore }`.
- Data in `frontend/src/fieldguide/entries/<category>/<id>.tsx`; one entry per file, so batches of entries are small tasks.
- Categories: rendering, state, effects & cleanup, async & data, lists & keys, DOM & refs, forms, accessibility, context, performance, errors, TypeScript, React 18 -> 19.
- Page: search by symptom text, filter by category and track; "Start from what you see" list (e.g. "Value is one step behind", "Clock runs faster each time", "Typed text jumps to another row", "Old search results appear", "Whole page goes blank", "Can't reach button with Tab", "Everything re-renders when I type").
- Entries with a demo reuse the lesson engine (code, panels, Good/Bad).
- A test checks every entry has at least one cause with a `howToConfirm` and a fix, and that linked lesson ids exist.
