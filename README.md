# react-4-reel

A local React teaching app: good and bad versions side by side, with live
DOM, lifecycle and hook-state panels.

## Run locally

On a fresh clone on the PC:

```bash
cd frontend
npm ci
```

Then, while developing:

```bash
npm run dev
```

`npm run dev` serves the app on http://127.0.0.1:5173. Lessons are meant for
`npm run dev`: a production build has no `Profiler` timings and no StrictMode
re-runs, so the commit lines and the dev-only re-runs do not appear there.
After editing a demo file, reload the page: demo files do not hot-update
(Fast Refresh). Run the checks with:

```bash
npm test
```

`npm test` runs ESLint, the TypeScript type check and the Vitest suite.
