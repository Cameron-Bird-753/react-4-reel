# Phase: layout

Owner: developer. Agents: read only.

Status: done
Kind: fix
Name: The Broken Causeway
Plain: calm demo panels and a lesson layout that keeps the explanation next to the code

Goal: The owner tried the wide dark layout (battle r4r-m4-look) on a 2752 px window and found three problems. The Timeline grows without limit and pushes the page down, with no way to pause it and no explanation of its lines. The React 18 / 19 code blocks are tiny (auto-fit grid bug). What the selected variant shows is explained only far below the code. The fix: bounded, scrolling panels with Pause / Resume and line help; two full-width 18/19 code viewers; a per-variant summary above the code; the jump list under the header; a sticky demo column.

| Task (envelope ID or slug) | Agent | State | SHA / PR | Notes for the next session |
|---|---|---|---|---|
| r4r-1015-timeline-calm | dsh | todo | | battle r4r-m5-layout |
| r4r-1016-lesson-layout | dsh | todo | | battle r4r-m5-layout |

Decisions made in this phase: every variant carries a plain `summary` shown above the code (owner feedback 2026-12-04: "the info about what's happening is after the code snippet"); Pause is always available, not only with the `step` control.
Open questions: none.
Battle r4r-m5-layout done: PRs #42, #43
