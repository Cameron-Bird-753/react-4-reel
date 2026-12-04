// Who is running a traced effect right now (engine-spec sections 6 and 8).
//
// The resource tracker attributes timer/listener/fetch calls to the component
// whose effect (or effect cleanup) made them. `runWithOwner` is internal wiring
// for `lab/react.ts`; only `getCurrentOwner` is the public read.

import type { Who } from './bus';

let currentOwner: Who | null = null;

export function getCurrentOwner(): Who | null {
  return currentOwner;
}

// Set for the duration of the user's effect function or its cleanup; always
// restored, also when the function throws.
export function runWithOwner<T>(who: Who, run: () => T): T {
  const previous = currentOwner;
  currentOwner = who;
  try {
    return run();
  } finally {
    currentOwner = previous;
  }
}
