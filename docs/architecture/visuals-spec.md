# Visuals and the Optimisation track

Status: built on 2026-12-31; accepted for building (owner, 2026-12-31: "I am a visual learner, the more animations (css all the way to blender) the
better"; "a section on optimisations and issues with optimisations, like using useMemo and useCallback incorrectly").

Two parts: **scenes** (animated explanations of one idea each) and a fifth track, **Optimisation**, whose lessons use the normal
lesson engine. No new packages, no network: SVG and CSS for the scenes, eight short pre-rendered Blender clips.

## 1. Scenes
A scene is a list of steps over one drawing. Going to the next step changes attributes and classes; CSS transitions do the
moving. So a scene can be played, stopped, stepped back and tested, and each frame has words.

```ts
type SceneStep = { title: string; caption: string };
type Scene = {
  id: string; title: string; question: string;       // the question the scene answers
  steps: readonly SceneStep[];                         // 4 to 8
  Picture: ComponentType<{ step: number }>;            // SVG, pure: the same step always gives the same picture
  lessons: string[];                                   // lesson ids that show it, first = main one
  clip?: ClipId;                                       // a Blender clip shown above the steps
};
```

Files: `frontend/src/visuals/` with `types.ts`, `ScenePlayer.tsx`, `ScenesPage.tsx`, `scenes.ts` (registry), `scenes/<id>.tsx`,
`visuals.css`, `clips/`.

**Player:** Play / Pause, Back, Next, Restart, a row of step buttons, speed (slow, normal), "Step 2 of 6". It starts paused. Play
moves on every 7 s (slow 11 s) and stops at the last step; Play on the last step starts again. The caption is a live region only
while the learner steps by hand, so playing does not flood a screen reader. Any manual step pauses. Left and Right arrow keys work while
focus is in the player. With reduced motion the transitions are off and the steps still work.

**Pictures:** `role="img"` with the step's caption as its name; colour never carries meaning alone (also a word, a shape or a
pattern); colours only from the tokens in `index.css`; text at least 12 px at the drawing's normal size; fits 390 px wide.

**Honesty rule:** a picture is a model. `memo-slot` says that useMemo keeps only the last result and that React may drop it;
`rerender-wave` and the clip `wave` say that own state or changed context still renders a memo component; `transition-lanes` says that the work does not get
faster and that React can only pause between components; `memo-cost` says that one failed comparison is tiny and that the real cost is harder code and
false confidence. Each scene says in its last step or under it what the drawing leaves out, when that could
mislead. Times in scenes are marked as examples.

| Id | Question it answers | Main lesson | Also in |
|---|---|---|---|
| `render-commit` | What happens between setState and the screen? (clip `blueprint`) | b10 | b07, a01 |
| `snapshot` | Why does `count` not change right after `setCount`? | b12 | a04 |
| `keys` | Why does typed text jump to another row? (clip `rows`) | b15 | a01 |
| `effect-cleanup` | Why does the clock run faster each time? (clip `cleanup`) | b18 | b17, i08 |
| `race` | Why do old search results appear? | b19 | i03 |
| `identity` | Why are two equal objects "different"? (clip `twins`) | b02 | a02, o02 |
| `rerender-wave` | Who renders when a parent renders? (clip `wave`) | a02 | i07, o05 |
| `children-from-above` | How can a part inside a rendering component stay quiet? | o05 | |
| `batching` | Why one render for three updates? | a04 | b12 |
| `callback-nothing` | Why did useCallback change nothing? | o02 | a02 |
| `stale-closure` | Why does the callback see an old value? | o03 | b17 |
| `memo-slot` | When does useMemo hit, and when does it always miss? | o04 | a02 |
| `memo-cost` | When does memo buy nothing? | o01 | a03 |
| `transition-lanes` | How can typing stay smooth while a list is slow? | a05 | o06 |
| `windowing` | Why is a long list slow even with memo? | o06 | |

Second set (2026-12-31, in `scenes/beginner/`, `scenes/intermediate/`, `scenes/advanced/`, each with its own list):

| Id | Question it answers | Main lesson | Also in |
|---|---|---|---|
| `event-loop` | Why does a timer of 0 ms run last? | b04 |  |
| `click-bubbles` | How can one listener hear every button? | b05 |  |
| `props-down-events-up` | How can a child change something its parent owns? | b08 | b09 |
| `one-value` | Why does the header say 0 when the cart has 2 items? | b09 |  |
| `behind-reacts-back` | Why does my change to the page disappear? | b11 |  |
| `controlled-input` | Why does my input not let me type? | b13 |  |
| `button-or-div` | What is wrong with a div that I can click? | b14 |  |
| `hide-or-remove` | Why is my text gone, or still there? | b16 |  |
| `effect-when` | What does the list at the end of useEffect do? | b17 |  |
| `one-owner` | Why do two parts of my page show different things? | i01 |  |
| `derived-value` | Why is my total one step behind? | i02 |  |
| `ref-box` | Why does the page stay at 0 when my ref changes? | i04 |  |
| `reducer-machine` | How can my page show "loading" and "error" together? | i05 |  |
| `context-jump` | How can a deep component read a value that nobody passes to it? | i06 |  |
| `context-readers` | Why does the room list render when I type a message? | i07 |  |
| `subscribe-listen` | Why do messages from the old room keep coming? | i09 |  |
| `error-climb` | Why did one small error empty the whole page? | i10 |  |
| `before-paint` | Why does my tooltip jump to another place? | i11 |  |
| `same-or-new` | Why is my typed note gone after I switch the view? | a01 |  |
| `compiler-cache` | What does the React Compiler add to my code? | a03 |  |
| `suspense-boundary` | What stays on the screen while one part waits? | a06 |  |
| `optimistic-save` | What should the page show while a save is on its way? | a07 |  |
| `tearing` | Why do two widgets show different numbers for the same thing? | a08 |  |
| `portal-two-trees` | Why does the card hear a click in a dialog that is somewhere else? | a09 |  |
| `one-id-each` | Why does a label put the cursor in the wrong field? | a10 |  |
| `ref-handle` | What should a parent get when it holds a ref to my component? | a10 |  |
| `strict-drill` | Why does my effect run twice in development? | a11 |  |

Third set (2026-12-31, in `scenes/reading/` and `scenes/beginner/`), for lessons that had no picture:

| Id | Question it answers | Main lesson | Also in |
|---|---|---|---|
| `what-runs-when` | In what order does the code in this file run? | b01 |  |
| `list-pipeline` | Do filter, map and spread change my list? | b03 |  |
| `seven-steps` | How do I find a bug without guessing? | b06 | b20, i12, a12 |
| `page-moves` | Who draws the frames when something glides over the page? | b16 | b10 |
| `which-file` | Which file draws the thing that I see? | r01 |  |
| `read-top-down` | Where do I start in a long component? | r02 | r05, r12 |
| `label-and-box` | Why does my app crash when the type check finds no error? | r03 |  |
| `text-or-markup` | How can a message from a user run code on my page? | r04 |  |
| `what-a-test-proves` | Why are my tests green when the button does not work? | r07 |  |
| `read-a-diff` | What do the plus and minus lines tell me? | r08 |  |
| `error-stack` | Where do I look in a long red error? | r09 |  |

Without a scene on purpose: r06 (a good question is a text; a picture would repeat it) and r10 (a map of names). r11 reads a profile: its chart
is already the picture, and the scenes of a02 and o01 show what the bars mean.

`page-moves` was checked in Chrome: one render and many frames for a class change on the same element, no frame between for a new key, and frames
for a new element with @keyframes or @starting-style.

**Links from the Field Guide:** an entry or a glossary term can name one scene (`scene`, an id); its page then shows "Watch it" with the question. A test
checks that the id exists. Name a scene only when it shows that cause or that term.

A lesson page shows every scene that it is the main lesson of, else the first one that names it. `#/visuals` groups the cards by the track of
the main lesson.

Pages: `#/visuals` (all scenes as cards: title, question) and `#/visuals/<id>`. A lesson named in a scene shows a **Watch it**
section directly under the jump list, closed by default except for its main scene, with a link to the page. The section is in the
jump list and the section rail only when the lesson has a scene; choosing it there also opens it. The home page and the top bar link `Visuals`.

## 2. Blender clips
Scripts in `tools/blender/` build each clip from nothing (Blender 5.3, EEVEE, no downloaded models or textures), render PNG frames,
and ffmpeg makes `frontend/src/visuals/clips/<id>.webm` (VP9, 960x540, 30 fps, no sound, at most 1.5 MB) and a `<id>.png` poster. The app shows them
with a native `<video controls muted playsinline preload="none" poster>`, never autoplay, and a text description beside it.

| Clip | About 6 to 9 s | Teaches |
|---|---|---|
| `blueprint` | A glowing glass blueprint of a small tower beside the solid tower. A new blueprint appears with one block changed; only that block is swapped in the solid one. | Render makes a description; commit changes only the difference. |
| `wave` | A tree of spheres. A pulse starts at a parent and lights every child below. Second run: a glass wall stands before one branch and the pulse stops there. | A render goes down; memo stops it when props are the same. |
| `twins` | Two boxes that look the same turn round and show different tags; then two arrows from two names end at one single box. | Equal contents are not the same reference. |
| `rows` | List rows with flags (the typed text). Milk comes in at the top: with index keys the flags stay and end on the wrong rows, with ids they move along. | A key says which row is the same one as before. |
| `event-loop` | One machine, two tubes. Promise balls go first; a promise made by the first timer goes before the second timer. | One thing at a time; all promise callbacks run before the next timer. |
| `beacon` | A beacon lights three readers past dark blocks; its value changes from 1 to 2 and all readers follow, also behind a memo wall. | A context value reaches its readers only, and memo does not stop it. |
| `suspense` | A wall with one gap; a frame "loading" holds it until the block arrives. | A boundary around the slow part lets the rest stand. |
| `cleanup` | Gears pile up without a cleanup; with one, the old gear leaves before the next starts. | Cleanup runs before the effect runs again. |

`rows` belongs to the scene `keys`, `cleanup` to `effect-cleanup`. What a clip leaves out is said in its `text` in `clips.ts`.

## 3. Optimisation track
New track id `optimisation`, name "Optimisation", after Advanced. Lessons `o01` to `o06` in `frontend/src/lessons/optimisation/`, lab `dashboard`,
all rules of `lesson-spec.md` apply. a02 already covers inline props and a wrong `useMemo` array, a03 the compiler, r11 reading a profile,
a05 transitions: these lessons do not repeat them and link to them.

Measured numbers: a demo shows render counts with on-screen refs, as a02 does, and, where time matters, milliseconds labelled "measured here".
The heavy work and the clock live in a plain `.ts` helper (`slow-work.ts`), which tests mock; one block is about 100 ms or less. The numbers are shown without
setting state in render and without an extra commit, and no demo uses `<Profiler>` for timing (a normal production build does not report it).
Texts never promise a number. Tests check differences in counts with StrictMode off, never times. The lab's wrapper gives plain demo components extra work that
memo components do not get, and memo children are missing from the Timeline: o06 therefore compares counts only, uses memo rows in both row variants or plain
`<li>` elements, and lessons that count memo children say that the Timeline does not list them.

Each of o02, o04 and o05 says once that the React Compiler does much of this memoisation by itself, that this app does not use it, and links a03. o02 says that
useCallback also helps without memo when the function is a dependency of an effect.

| Lesson | Good | Bad variants | The point |
|---|---|---|---|
| `o01` Measure first | A cost table per part points at the chart; the chart is memoised and typing is quick | `memo-the-cheap`: the small labels are memoised, the chart is not, so it is as slow as before. `guess-the-filter`: the quick filter gets a useMemo and the chart is not touched | Find the slow part, then fix only that. |
| `o02` useCallback that does nothing | memo child and stable handler | `no-memo-child`: useCallback, but the child is not memo. `changing-deps`: the callback depends on the text that changes on each key | useCallback saves nothing by itself: it only keeps an identity that someone must compare. |
| `o03` useCallback that lies | Functional update, or honest deps | `empty-deps`: "Add" always counts from the first render's value. `missing-dep`: sends with an old filter | A wrong dependency list is a bug in the result, not in speed. |
| `o04` useMemo that always misses | Dependencies are primitives | `object-dep`: an options object made in render is a dependency, so it recalculates each time. `memo-with-effect`: a "saved" log written inside useMemo runs during render and is skipped when the values are equal, so a save goes missing (also with StrictMode off) | Check that a cache ever hits; keep the calculation pure. |
| `o05` Fix the structure first | State moved into the small part that uses it | `state-too-high`: the text state at the top renders the whole page. `memo-children`: a memo panel gets JSX children, which are new each time | Moving state down, or passing children from above, often needs no memo. |
| `o06` Long lists | Only the visible rows are rendered | `all-rows`: 1,500 rows. `memo-rows`: memo on each row helps updates, not the first show | memo skips repeats; it cannot skip the first time. |

Each lesson has a prediction on at least one variant, two review snippets, and one Field Guide entry in `entries/performance/`:
`usecallback-no-effect`, `callback-old-value` (only useCallback dependencies; links `function-shows-old-value`), `usememo-recalculates`,
`slow-although-memoised` (o01), `typing-renders-page` (o05; only state placed too high, links `everything-rerenders-when-typing`); o06 links the
existing `huge-list-slow`. Glossary: new terms only where a lesson marks one.

A page `#/optimise` ("Should I optimise this?") is a decision guide: five questions, one at a time (Is it slow for a user?
Did you measure which component? Can the state move down? Is the work itself heavy? Does the same input come again?), each answer leads to the next
question or to an advice card with its lesson. It works without animation and can be read as a plain list. "Not slow" ends in "Stop here, do not optimise"; there are
branches for context (i07) and for transitions (a05).

## 4. Order of work (one branch, one PR)
A scene names an o-lesson only from the step that creates the lesson.
1. Player, page, routes, lesson section, registry tests, scenes `render-commit`, `snapshot`, `keys`, `effect-cleanup`, `race`.
2. Scenes `identity`, `rerender-wave`, `batching`, `transition-lanes`.
3. Track, o01 to o03 with scenes `memo-cost`, `callback-nothing`, `stale-closure` and entries.
4. o04 to o06 with scenes `memo-slot`, `windowing` and entries; the decision guide.
5. Blender clips.
6. Docs (curriculum, overview, lesson-spec), browser check at 390 px and 1440 px, fixes from the review.

## 5. Checks
- Registry test: unique ids, 4 to 8 steps, no empty text, lesson ids exist, every picture renders at every step without an error, the
  same step gives the same markup, no colour literal in a scene.
- Player test: play, stop at the end, manual step pauses, keys, timers gone after unmount.
- Each lesson: demo tests that prove the good counts and the bad ones, and an end-to-end test, as the other lessons have.
- Existing lists and tests that change: track map (`engine/types.ts` and its test), `App.test.tsx` (tracks, top bar, home links), `router.ts`, breadcrumbs,
  `theme.test.ts` (add `visuals.css`), `fieldguide/entries.test.ts` (id list), `LESSON_CYCLE`, `SectionRail` (targets as a prop), `engine-spec.md` (five tracks),
  `curriculum.md`. The `Visuals` link comes after Sandbox in the top bar and before it on the home page.
- `npm test`, `npm run build`, and the pages opened in a browser with no console error and no sideways scroll.
