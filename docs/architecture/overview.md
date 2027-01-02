# react-4-reel: architecture overview

Status: accepted (owner, 2026-12-03).

## Purpose
A local teaching app that makes React understandable, not just usable. Learners (the owner and their team, limited prior knowledge) learn to **read** React/TS code, see what React does with the **DOM**, and see **why** best practices exist by watching the bad version break. End goal: read a code base, spot issues, and ask agents and stakeholders the right questions. Typing code is not the goal; understanding is.

## Principles
1. **Good vs Bad, side by side.** Every lesson runs a working version and at least one broken version of the same code. The learner flips a switch and watches the difference live.
2. **Show what happens behind the scenes.** Four live panels next to every demo: the real DOM changing, a lifecycle timeline (render, commit, effect, cleanup, unmount), a render map of the component tree (`render-map-spec.md`), and live hook state plus leaked resources (timers, listeners, subscriptions).
3. **Explain why, twice.** Each concept has a *Plain* explanation (friendly, no jargon) and a *Technical* one (correct terms the learner will meet in docs, reviews and AI output).
4. **Find it yourself.** Every bad example ends with "How to spot it": which tool shows the bug (browser DevTools, React DevTools, StrictMode, lint, console, Profiler) and what to look for. Debugging tools are taught from the beginner track on.
5. **Incremental.** Four example apps ("labs") grow lesson by lesson; later lessons break things deeper in a growing component tree, so one mistake visibly spreads.
6. **React 18 and 19.** The app runs React 19; every lesson notes what differs in 18 and badges what is new in 19 (ADR `react-versions`).
7. **Keep going with AI.** Each lesson ends with "Want to know more?": a ready-made prompt the learner copies into an LLM for more examples and explanations.

## Content
- Three tracks: Beginner (20 lessons), Intermediate (12), Advanced (12), plus a Reading & Reviewing skills track (12).
- Bug Field Guide: symptom-first pitfall catalogue that grows beyond the lessons; concept cards for the core mental models (ownership, data flow, pure render, snapshot, identity, effects, async order, semantic DOM); a 7-step troubleshooting method used in every lesson. Full list: `docs/architecture/curriculum.md`.
- Four labs: Clock & Counter, Shop, Team Chat, Ops Dashboard (see curriculum).
- Lesson format and engine: `docs/architecture/lesson-spec.md`.

## Shape (single-page app, no backend)
```
frontend/
  src/
    app/          shell: hash router, track/lab navigation, progress (localStorage)
    engine/       lesson page, Good/Bad switch, code viewer, sections
    panels/       DomPanel (MutationObserver), TimelinePanel, StatePanel
    lab/          trace shim (`@lab/react`), resource tracker, event bus
    lessons/      beginner/ intermediate/ advanced/ reading/ ; one folder per lesson
    fieldguide/   entries/<category>/<id>.tsx, concept cards, glossary
    visuals/      animations: scene player, drawings, Blender clips (visuals-spec.md; scripts in tools/blender/)
    sandbox/      editor sandbox: TypeScript compiler, locked frame, Sandbox page
```
- Demo code is real source: the code viewer shows the demo file itself (`?raw` import), with the trace import shown as plain `react` (lesson-spec §3).
- Runs locally (`npm run dev` or a static build on the LAN). No accounts, no server, no network calls; "fetch" demos use a simulated API with controllable delay.

## Decisions
`docs/decisions/stack.md`, `react-versions.md`, `instrumentation.md`, `editor-sandbox.md`.

## Phases
foundation (engine, panels, field guide, pilot lesson b18) -> beginner -> intermediate -> advanced (incl. code editor sandbox, built in campaign `sandbox`); field-guide batches and the reading track run alongside. See `docs/work-items/PHASE-*.md`.
