# Visuals and the Optimisation track

Status: accepted for building (owner, 2026-12-31: "I am a visual learner, the more animations (css all the way to blender) the
better"; "a section on optimisations and issues with optimisations, like using useMemo and useCallback incorrectly").

Two parts: **scenes** (animated explanations of one idea each) and a fifth track, **Optimisation**, whose lessons use the normal
lesson engine. No new packages, no network: SVG and CSS for the scenes, three short pre-rendered Blender clips.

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
moves on every 3.2 s (slow 5 s) and stops at the last step; Play on the last step starts again. The caption is a live region only
while the learner steps by hand, so playing does not flood a screen reader. Any manual step pauses. Left and Right arrow keys work while
focus is in the player. With reduced motion the transitions are off and the steps still work.

**Pictures:** `role="img"` with the step's caption as its name; colour never carries meaning alone (also a word, a shape or a
pattern); colours only from the tokens in `index.css`; text at least 12 px at the drawing's normal size; fits 390 px wide.

**Honesty rule:** a picture is a model. Each scene says in its last step or under it what the drawing leaves out, when that could
mislead. Times in scenes are marked as examples.

| Id | Question it answers | Main lesson | Also in |
|---|---|---|---|
| `render-commit` | What happens between setState and the screen? (clip `blueprint`) | b10 | b07, a01 |
| `snapshot` | Why does `count` not change right after `setCount`? | b12 | a04 |
| `keys` | Why does typed text jump to another row? | b15 | a01 |
| `effect-cleanup` | Why does the clock run faster each time? | b18 | b17, i08 |
| `race` | Why do old search results appear? | b19 | i03 |
| `identity` | Why are two equal objects "different"? (clip `twins`) | b02 | a02, o02 |
| `rerender-wave` | Who renders when a parent renders? (clip `wave`) | a02 | i07, o05 |
| `batching` | Why one render for three updates? | a04 | b12 |
| `callback-nothing` | Why did useCallback change nothing? | o02 | a02 |
| `stale-closure` | Why does the callback see an old value? | o03 | b17 |
| `memo-slot` | When does useMemo hit, and when does it always miss? | o04 | a02 |
| `memo-cost` | When does memo cost more than it saves? | o01 | a03 |
| `transition-lanes` | How can typing stay smooth while a list is slow? | a05 | o06 |
| `windowing` | Why is a long list slow even with memo? | o06 | |

Pages: `#/visuals` (all scenes as cards: title, question, lessons) and `#/visuals/<id>`. A lesson named in a scene shows a **Watch it**
section directly under the jump list, closed by default except for its main scene, with a link to the page. The section is in the
jump list and the section rail only when the lesson has a scene. The home page and the top bar link `Visuals`.

## 2. Blender clips
Scripts in `tools/blender/` build each clip from nothing (Blender 5.3, EEVEE, no downloaded models or textures), render PNG frames,
and ffmpeg makes `frontend/src/visuals/clips/<id>.webm` (VP9, 960x540, 30 fps, no sound, at most 1.5 MB) and a `<id>.png` poster. The app shows them
with a native `<video controls muted playsinline preload="none" poster>`, never autoplay, and a text description beside it.

| Clip | About 6 to 8 s | Teaches |
|---|---|---|
| `blueprint` | A glowing glass blueprint of a small tower beside the solid tower. A new blueprint appears with one block changed; only that block is swapped in the solid one. | Render makes a description; commit changes only the difference. |
| `wave` | A tree of spheres. A pulse starts at a parent and lights every child below. Second run: a glass wall stands before one branch and the pulse stops there. | A render goes down; memo stops it when props are the same. |
| `twins` | Two boxes that look the same turn round and show different tags; then two arrows from two names end at one single box. | Equal contents are not the same reference. |

## 3. Optimisation track
New track id `optimisation`, name "Optimisation", after Advanced. Lessons `o01` to `o06` in `frontend/src/lessons/optimisation/`, lab `dashboard`,
all rules of `lesson-spec.md` apply. a02 already covers inline props and a wrong `useMemo` array, a03 the compiler, r11 reading a profile,
a05 transitions: these lessons do not repeat them and link to them.

Measured numbers: a demo shows render counts (exact) and, where time matters, its own measured milliseconds from
`performance.now()` around a real busy loop of fixed work, labelled "measured here". Texts never promise a number. Tests
check counts, never times.

| Lesson | Good | Bad variants | The point |
|---|---|---|---|
| `o01` Measure first | The one slow chart is memoised; typing is quick | `memo-the-cheap`: ten small labels are memoised and the chart is not. `slow-in-render`: the heavy calculation runs in the parent on every keystroke | Find the slow part, then fix only that. |
| `o02` useCallback that does nothing | memo child and stable handler | `no-memo-child`: useCallback, but the child is not memo. `changing-deps`: the callback depends on the text that changes on each key | useCallback saves nothing by itself: it only keeps an identity that someone must compare. |
| `o03` useCallback that lies | Functional update, or honest deps | `empty-deps`: "Add" always counts from the first render's value. `missing-dep`: sends with an old filter | A wrong dependency list is a bug in the result, not in speed. |
| `o04` useMemo that always misses | Dependencies are primitives | `object-dep`: an options object made in render is a dependency, so it recalculates each time. `memo-with-effect`: a side effect inside useMemo runs at the wrong times | Check that a cache ever hits; keep the calculation pure. |
| `o05` Fix the structure first | State moved into the small part that uses it | `state-too-high`: the text state at the top renders the whole page. `memo-children`: a memo panel gets JSX children, which are new each time | Moving state down, or passing children from above, often needs no memo. |
| `o06` Long lists | Only the visible rows are rendered | `all-rows`: 1,500 rows. `memo-rows`: memo on each row helps updates, not the first show | memo skips repeats; it cannot skip the first time. |

Each lesson has a prediction on at least one variant, two review snippets, and one Field Guide entry in `entries/performance/`:
`usecallback-no-effect`, `callback-old-value`, `usememo-recalculates`, `page-slow-everything-memoised` (o01), `typing-renders-page` (o05); o06 links the existing
`huge-list-slow`. Glossary: new terms only where a lesson marks one.

A page `#/optimise` ("Should I optimise this?") is a decision guide: five questions, one at a time (Is it slow for a user?
Did you measure which component? Can the state move down? Is the work itself heavy? Does the same input come again?), each answer leads to the next
question or to an advice card with its lesson. It works without animation and can be read as a plain list.

## 4. Order of work (one branch, one PR)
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
- `npm test`, `npm run build`, and the pages opened in a browser with no console error and no sideways scroll.
