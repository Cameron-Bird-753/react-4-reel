# React 18 and 19: run 19, compare with 18 in every lesson

- Status: accepted (owner, 2026-12-03)
- Date: 2026-12-03

## Context
The owner wants both React 18 and 19 shown, with new features highlighted. Learners will read code bases on either version.

## Options
1. **Run 19, show 18 as notes and side-by-side code** (chosen). Every lesson has a "React 18 vs 19" section: what is the same, what changed, the 18 code next to the 19 code where they differ. 19-only features carry a "New in 19" badge.
2. Two live runtimes (npm aliases `react18`/`react19`, a second Vite entry in an iframe). Truly runs both, but the JSX runtime and react-dom are bound per build, so it doubles build config, tests and the trace shim. Too costly for the value.
3. Run 18 only. Leaves out Actions, `use`, `useOptimistic`, ref-as-prop: the things new code bases use.

## Decision
Option 1. Behaviour that only exists in 18 (for example `forwardRef` being required, `ReactDOM.render` warnings, legacy context) is shown as code and explained, not run. Revisit option 2 only if a lesson truly needs to *run* 18 behaviour.

## Consequences
- Version facts in lessons must be correct: each 18/19 claim names the React doc page it comes from (lesson-spec §5). Uncertain claims are marked and not taught.
- Covered 19 topics include: ref as a prop (no `forwardRef`), ref cleanup functions, `<Context>` as provider, `use`, Actions (`useActionState`, `useFormStatus`, `useOptimistic`, form `action`), document metadata, improved hydration/error reporting, React Compiler (separate, opt-in tool).
