# Phase: usability

Owner: developer. Agents: read only.

Status: done
Kind: feature
Name: The Lantern Road
Plain: a roomier lesson page that is easy to move around, and a step-by-step view of how React updates the page

Goal: The owner still finds the app hard to use when following what renders. Lesson page at full width with 60/40 code and demo and wrapping code; StrictMode off by default with the button on every demo (remembered) and a callout where a demo needs it; a section rail with Back to top; one model of the React update cycle (Trigger, Render, Commit, Paint, Effects) shown live in the Timeline, explained on a guide page, and linked from lessons and concepts; a short "How to read this demo" box. Spec: `docs/architecture/usability-spec.md`.

Battles:
- r4r-m20-usability "Taking Clearwater" (orders r4r-1102..r4r-1109).

| Task (envelope ID or slug) | Agent | State | SHA / PR | Notes for the next session |
|---|---|---|---|---|
| r4r-1102-wide-wrap | dsh | todo | | battle r4r-m20-usability |
| r4r-1103-strict-off | dsh | todo | | battle r4r-m20-usability |
| r4r-1104-strict-callout | dsh | todo | | battle r4r-m20-usability |
| r4r-1105-section-rail | dsh | todo | | battle r4r-m20-usability |
| r4r-1106-cycle-guide | dsh | todo | | battle r4r-m20-usability |
| r4r-1107-cycle-strip | dsh | todo | | battle r4r-m20-usability |
| r4r-1108-cycle-links | dsh | todo | | battle r4r-m20-usability |
| r4r-1109-demo-tour | dsh | todo | | battle r4r-m20-usability |

Decisions made in this phase (owner, 2026-12-08): full width and 60/40; code wraps; StrictMode off by default, button on every demo, choice remembered; all four teaching aids (live cycle strip, guide page, links back, demo box).
Open questions: none.
Battle r4r-m20-usability done: PRs #205, #206, #207, #208, #209, #210, #211, #212
