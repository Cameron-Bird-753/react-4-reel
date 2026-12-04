# Phase: foundation

Owner: developer. Agents: read only.

Status: done
Kind: feature
Name: The Painted Standards
Plain: lesson engine, live panels, field guide and a pilot lesson

Goal: The app runs locally with track/lab/lesson navigation; a lesson page shows read-only code with a Good/Bad switch, a live demo in its own root, and three live panels (DOM changes, lifecycle timeline, hook state and leaked resources); lesson b18 (useEffect cleanup) works end to end; the Field Guide, concept cards and glossary pages exist. Spec: `docs/architecture/lesson-spec.md`, build spec `docs/architecture/engine-spec.md`; decisions `docs/decisions/stack.md`, `instrumentation.md`, `react-versions.md`.

| Task (envelope ID or slug) | Agent | State | SHA / PR | Notes for the next session |
|---|---|---|---|---|
| r4r-1000-scaffold | dsh | done | PR #3 | readiness-gate task |
| r4r-1001-shell | dsh | todo | | battle r4r-m2-foundation; spec `docs/architecture/engine-spec.md` |
| r4r-1002-trace-core | dsh | todo | |  |
| r4r-1003-trace-hooks | dsh | todo | |  |
| r4r-1004-resources | dsh | todo | |  |
| r4r-1005-demolab | dsh | todo | |  |
| r4r-1006-inspect-panels | dsh | todo | |  |
| r4r-1007-lesson-page | dsh | todo | |  |
| r4r-1008-fieldguide | dsh | todo | |  |
| r4r-1009-pilot-b18 | dsh | todo | |  |
Battle r4r-m1-foundation done: PRs #3
Battle r4r-m2-foundation done: PRs #15, #16, #17, #18, #19, #20, #21, #22, #23
