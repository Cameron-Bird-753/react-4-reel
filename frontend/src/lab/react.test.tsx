import * as Lab from '@lab/react';
import * as React from 'react';
import { expect, it } from 'vitest';

const runtimeKeys = (module: object) =>
  Object.keys(module)
    .filter((key) => key !== 'default')
    .sort();

it('re-exports the same hook function as react', () => {
  expect(Lab.useState).toBe(React.useState);
});

it('re-exports every React runtime export', () => {
  // The star re-export in src/lab/react.ts is the runtime source of truth;
  // this guards the typed named list against silently dropping a name.
  expect(runtimeKeys(Lab)).toEqual(runtimeKeys(React));
});
