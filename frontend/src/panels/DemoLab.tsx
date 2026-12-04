// DemoLab: the live demo in its own React root (docs/architecture/engine-spec.md
// section 9). Step 1 of r4r-1005 builds the root lifecycle; the controls, tabs
// and panels follow in the next steps of the same task.
//
// The demo never renders inside the app's root: every session appends a fresh
// child `div` to the container and creates a new React root on it, with a
// `<Profiler>` above `<StrictMode>` (DemoLab's shape, engine-spec section 7).
// The root unmount is deferred to a microtask, so it never runs during a
// render, and a session's teardown only touches the root and child it owns.

import { Profiler, StrictMode, useEffect, useRef, useState } from 'react';
import type { ComponentType, ProfilerOnRenderCallback } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import type { Control } from '../engine/types';
import { labBus } from '../lab/bus';
import { traceComponent } from '../lab/jsx-runtime';
import { labResources, startTracking } from '../lab/resources';
import { labValues } from '../lab/values';

export type DemoLabProps = {
  Demo: ComponentType;
  // Only the controls a lesson lists are shown; Reset is always shown
  // (engine-spec section 9). Used from step 2 on.
  controls?: Control[];
};

type DemoSession = {
  child: HTMLDivElement;
  root: Root;
  stopTracking: () => void;
};

type SessionRef = { current: DemoSession | null };

// One live demo session at a time across the whole page: the resource tracker
// and the trace bus are global too. Operations are chained on microtasks so an
// old root is fully unmounted - including the `unmount` event its wrapper
// queues in a microtask - before the next session clears the stores and starts.
let sessionQueue: Promise<void> = Promise.resolve();

function enqueueSessionTask(task: () => Promise<void> | void): void {
  sessionQueue = sessionQueue.then(task).catch((error: unknown) => {
    // Keep the queue usable after a failure without hiding the error.
    queueMicrotask(() => {
      throw error;
    });
  });
}

// Two turns: the first lets microtasks queued before us (an older session's
// unmount marker) run, the second makes sure their follow-ups did too.
async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

async function retireSession(sessionRef: SessionRef): Promise<void> {
  const session = sessionRef.current;
  if (!session) {
    return;
  }
  sessionRef.current = null;

  // The deferred unmount: this task never runs during a render. Unmounting
  // runs the demo's cleanups while tracking is still on, so a cleanup that
  // starts or stops a resource stays visible in the session it belongs to.
  session.root.unmount();
  session.child.remove();
  session.stopTracking();
  labValues.setDemoMounted(false);

  await flushMicrotasks();
}

function startSession(
  container: HTMLElement,
  Demo: ComponentType,
  strict: boolean,
  sessionRef: SessionRef,
): void {
  // A new session gets a fresh trace and fresh stores (engine-spec section 9).
  labBus.clear();
  labValues.clear();
  labResources.clear();
  labValues.setDemoMounted(true);

  const child = document.createElement('div');
  child.className = 'demo-root';
  container.append(child);

  // Start tracking before the render, so the demo's mount effects report the
  // resources they create. `stopTracking` restores the exact originals.
  const stopTracking = startTracking(container);
  const root = createRoot(child);

  const Traced = traceComponent(Demo);
  const onRender: ProfilerOnRenderCallback = (_id, phase) => {
    labBus.emit({ kind: 'commit', phase });
  };

  root.render(
    <Profiler id="demo" onRender={onRender}>
      {strict ? (
        <StrictMode>
          <Traced />
        </StrictMode>
      ) : (
        <Traced />
      )}
    </Profiler>,
  );

  sessionRef.current = { child, root, stopTracking };
}

export function DemoLab({ Demo }: DemoLabProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<DemoSession | null>(null);
  // Bumped whenever an effect run is superseded, so a start that has not run
  // yet (the app's StrictMode double-effect, a fast toggle) does nothing.
  const generationRef = useRef(0);
  const [demoMounted] = useState(true);
  const [strict] = useState(true);

  useEffect(() => {
    if (!demoMounted) {
      return;
    }
    const generation = generationRef.current + 1;
    generationRef.current = generation;

    enqueueSessionTask(async () => {
      await flushMicrotasks();
      if (generation !== generationRef.current) {
        return;
      }
      const container = containerRef.current;
      if (!container) {
        return;
      }
      // A leftover session (a superseded mount) goes first, so its unmount
      // events land in its own session and not in the one we are about to
      // start.
      await retireSession(sessionRef);
      if (generation !== generationRef.current || !containerRef.current) {
        return;
      }
      startSession(container, Demo, strict, sessionRef);
    });

    return () => {
      // Invalidate a start that has not run yet, then retire this run's
      // session (a no-op if it never started).
      generationRef.current += 1;
      enqueueSessionTask(async () => {
        await retireSession(sessionRef);
      });
    };
  }, [demoMounted, strict, Demo]);

  return (
    <div className="demo-lab">
      <div className="demo-canvas" ref={containerRef} />
    </div>
  );
}
