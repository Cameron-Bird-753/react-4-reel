# Phase: flaky-tests

Owner: developer. Agents: read only.

Status: done
Kind: bug
Name: The Hollow Fever
Plain: make flaky lesson tests deterministic

Goal: On 2026-12-05 the PR of r4r-1087-a03-react-compiler (#130) was blocked by one CI failure in a test it does not touch: the i10 test "the boundary-misses-handler variant leaves the fallback empty and reaches the window" (status stayed "(nothing yet)", Vitest reported "Unhandled error: The message could not be sent."). A re-run of the same commit passed. Likely cause: DemoLab mounts the demo in its own root, so the demo's effect that adds the window `error` listener can run after the test already clicked Send. Fix: the test waits until the listener is attached.

| Task (envelope ID or slug) | Agent | State | SHA / PR | Notes for the next session |
|---|---|---|---|---|
| r4r-1097-i10-listener-ready | dsh | todo | | battle r4r-m17-flaky-tests |

Decisions made in this phase: a demo that relies on an effect before the user may act shows a visible "ready" marker, and its test waits for that marker (no fixed waits).
Open questions: other lesson tests with the same pattern (listed in the order's completion report).
Battle r4r-m17-flaky-tests done: PRs #148
