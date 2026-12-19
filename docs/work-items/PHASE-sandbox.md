# Phase: sandbox

Owner: developer. Agents: read only.

Status: done
Kind: feature
Name: The Walled Forge
Plain: a code editor sandbox that runs the learner's React code fully on this computer

Goal: The editor sandbox from the curriculum (a12): a Sandbox page where learners write or change a small React component and run it, with the installed TypeScript compiler and React 19, inside a locked iframe with no network (no Sandpack; `docs/decisions/editor-sandbox.md`). General starters plus two a12 exercises linked from the lesson. Spec: `docs/architecture/sandbox-spec.md`.

Battles:
- A `r4r-m21-sandbox`: Siege of Copperfold, compiler, locked frame, Sandbox page and a12 exercises (orders r4r-1110..r4r-1113). Status: won.

Battle r4r-m21-sandbox done: PRs #215, #216

| Task (envelope ID or slug) | Agent | State | SHA / PR | Notes for the next session |
|---|---|---|---|---|
| r4r-1110-sandbox-compile | dsh | todo | | battle r4r-m21-sandbox |
| r4r-1111-sandbox-frame | dsh | todo | | battle r4r-m21-sandbox |
| r4r-1112-sandbox-page | dsh | todo | | battle r4r-m21-sandbox |
| r4r-1113-sandbox-a12 | dsh | todo | | battle r4r-m21-sandbox |

Decisions made in this phase: `docs/decisions/editor-sandbox.md` (no Sandpack: TypeScript compiler in the page, code in a locked iframe; no new packages).
Open questions: none.
