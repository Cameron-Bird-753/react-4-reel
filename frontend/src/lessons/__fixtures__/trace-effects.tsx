// Demo fixtures for the traced effect tests (engine-spec sections 6 and 7).
// Only the components a test renders through `traceComponent` have their hooks
// traced; the effects below run in the normal React order either way.
import { useEffect, useLayoutEffect } from '@lab/react';
import { getCurrentOwner } from '../../lab/owner';

export type OwnerSnapshot = {
  inside: ReturnType<typeof getCurrentOwner>;
  cleanup: ReturnType<typeof getCurrentOwner>;
};

export const ownerSeen: OwnerSnapshot = { inside: null, cleanup: null };

export function resetOwnerSeen(): void {
  ownerSeen.inside = null;
  ownerSeen.cleanup = null;
}

export function OwnerProbe() {
  useEffect(() => {
    ownerSeen.inside = getCurrentOwner();
    return () => {
      ownerSeen.cleanup = getCurrentOwner();
    };
  }, []);

  return <p>owner probe</p>;
}

export function DepsEffect({ dep }: { dep: number }) {
  useEffect(() => {}, [dep]);

  return <p>deps {dep}</p>;
}

export function MultiDepsEffect({ a, b, c }: { a: number; b: number; c: number }) {
  useEffect(() => {}, [a, b, c]);

  return <p>{`${a} ${b} ${c}`}</p>;
}

export function NoDepsEffect({ tick }: { tick: number }) {
  useEffect(() => {});

  return <p>tick {tick}</p>;
}

export function CleanupOnChange({ dep }: { dep: number }) {
  useEffect(() => {
    return () => {};
  }, [dep]);

  return <p>cleanup {dep}</p>;
}

export function LayoutProbe({ dep }: { dep: number }) {
  useLayoutEffect(() => {
    return () => {};
  }, [dep]);

  return <p>layout {dep}</p>;
}
