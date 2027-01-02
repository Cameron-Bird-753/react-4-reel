// DemoLab: the live demo in its own React root (docs/architecture/engine-spec.md
// section 9). It owns the controls bar, the aria tablist, the demo session and
// the Timeline's pause state, so a tab switch keeps paused lines and the
// revealed count.
//
// The demo never renders inside the app's root: every session appends a fresh
// child `div` to the container and creates a new React root on it. With
// StrictMode on, `<StrictMode>` is outside `<Profiler id="demo">` (DemoLab's
// shape, engine-spec section 7), so React 19's dev StrictMode runs the mount
// effect cycle (setup -> cleanup -> setup) instead of only calling the
// component twice. With StrictMode off the `<Profiler>` is the root element.
// The root unmount is deferred to a microtask, so it never runs during a
// render, and a session's teardown only touches the root and child it owns.

import {
  Profiler,
  StrictMode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { ComponentType, KeyboardEvent, ProfilerOnRenderCallback } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { getUiPrefs, setUiPrefs, subscribeUiPrefs } from '../app/uiPrefs';
import type { Control } from '../engine/types';
import { labBus } from '../lab/bus';
import { traceComponent } from '../lab/jsx-runtime';
import { labRenderMap } from '../lab/renderMap';
import { labResources, startTracking, stopLeftovers } from '../lab/resources';
import { labSettings } from '../lab/settings';
import { labValues } from '../lab/values';
import { DomPanel } from './DomPanel';
import { LabRenderMap } from './RenderMapPanel';
import type { ChosenCommit } from './RenderMapPanel';
import { StatePanel } from './StatePanel';
import { TimelinePanel } from './TimelinePanel';
import './panels.css';

export type DemoLabProps = {
  Demo: ComponentType;
  // The listed controls are shown, except StrictMode, which is shown in every
  // demo (usability-spec section 2). Reset is always shown (engine-spec
  // section 9).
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
  labRenderMap.clear();
  labValues.setDemoMounted(true);

  const child = document.createElement('div');
  child.className = 'demo-root';
  container.append(child);

  // Start tracking before the render, so the demo's mount effects report the
  // resources they create. `stopTracking` restores the exact originals.
  const stopTracking = startTracking(container);
  const root = createRoot(child);

  const Traced = traceComponent(Demo);
  const demo = <Traced />;
  labRenderMap.top(demo);
  const onRender: ProfilerOnRenderCallback = (_id, phase) => {
    labBus.emit({ kind: 'commit', phase });
  };

  root.render(
    strict ? (
      <StrictMode>
        <Profiler id="demo" onRender={onRender}>
          {demo}
        </Profiler>
      </StrictMode>
    ) : (
      <Profiler id="demo" onRender={onRender}>
        {demo}
      </Profiler>
    ),
  );

  sessionRef.current = { child, root, stopTracking };
}

const TABS = [
  { id: 'dom', label: 'DOM' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'map', label: 'Render map' },
  { id: 'state', label: 'State & leaks' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function DemoLab({ Demo, controls }: DemoLabProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<DemoSession | null>(null);
  // Bumped whenever an effect run is superseded, so a start that has not run
  // yet (the app's StrictMode double-effect, a fast toggle) does nothing.
  const generationRef = useRef(0);
  const tabButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [demoMounted, setDemoMounted] = useState(true);
  const [resetToken, setResetToken] = useState(0);
  // StrictMode lives in the shared UI-preferences store, so the choice is the
  // same in every demo and survives a reload (usability-spec section 2).
  const strict = useSyncExternalStore(subscribeUiPrefs, getUiPrefs, getUiPrefs).strictMode;
  // Pause owns the Timeline queue for every lesson, whether or not the lesson
  // lists the `step` control (engine-spec section 9). Keeping the state here
  // means a tab switch does not lose the paused lines or the revealed count.
  const [paused, setPaused] = useState(false);
  const [revealed, setRevealed] = useState(0);
  // The commit chosen in the render map; null follows the newest one.
  const [chosenCommit, setChosenCommit] = useState<ChosenCommit>(null);
  const [activeTab, setActiveTab] = useState<TabId>('timeline');
  const settings = useSyncExternalStore(labSettings.subscribe, labSettings.get, labSettings.get);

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
  }, [demoMounted, strict, resetToken, Demo]);

  // Unmount and Mount keep what the demo leaked running: that is the bug the
  // cleanup lessons show. Reset, a StrictMode change, another variant or
  // another page end it. This effect comes after the session effect, so its
  // cleanup is queued after the old session has retired.
  useEffect(
    () => () => {
      enqueueSessionTask(stopLeftovers);
    },
    [strict, resetToken, Demo],
  );

  const shows = (control: Control) => controls?.includes(control) ?? false;

  // Reset always starts a new session: unmount, clear the stores, mount anew.
  function resetDemo() {
    setDemoMounted(true);
    setRevealed(0);
    setResetToken((value) => value + 1);
  }

  // Mount/Unmount toggles only the demo (and `demoMounted`); the logs stay, so
  // a leak remains visible in the panels.
  function toggleMounted() {
    setDemoMounted((mounted) => !mounted);
  }

  // Changing the mode writes the store and restarts the session, exactly like
  // Reset (usability-spec section 2).
  function toggleStrict() {
    setUiPrefs({ strictMode: !strict });
    setDemoMounted(true);
  }

  function changeNetworkDelay(value: number) {
    labSettings.set({ networkDelayMs: value });
  }

  // Turning pause on keeps the lines that already happened and queues what
  // comes next; turning it off shows everything.
  function togglePause() {
    if (paused) {
      setPaused(false);
      return;
    }
    setRevealed(labBus.getEvents().length);
    setPaused(true);
  }

  function revealNextEvent() {
    setRevealed((count) => Math.min(count + 1, labBus.getEvents().length));
  }

  // Clear also empties the pause queue (engine-spec section 9).
  function clearTimeline() {
    labBus.clear();
    setRevealed(0);
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = TABS.length - 1;
    let next: number | null = null;
    if (event.key === 'ArrowRight') {
      next = index === last ? 0 : index + 1;
    } else if (event.key === 'ArrowLeft') {
      next = index === 0 ? last : index - 1;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = last;
    }
    if (next === null) {
      return;
    }
    event.preventDefault();
    setActiveTab(TABS[next].id);
    tabButtonRefs.current[next]?.focus();
  }

  const active = TABS.find((tab) => tab.id === activeTab) ?? TABS[0];

  return (
    <div className="demo-lab">
      <div className="demo-controls" role="group" aria-label="Demo controls">
        <button type="button" onClick={resetDemo}>
          Reset
        </button>
        {shows('mount') && (
          <button type="button" onClick={toggleMounted}>
            {demoMounted ? 'Unmount' : 'Mount'}
          </button>
        )}
        <button type="button" aria-pressed={strict} onClick={toggleStrict}>
          StrictMode {strict ? 'on' : 'off'}
        </button>
        {shows('slowNetwork') && (
          <label className="demo-delay">
            Slow network
            <input
              type="range"
              min={0}
              max={3000}
              step={100}
              value={settings.networkDelayMs}
              onChange={(event) => changeNetworkDelay(Number(event.currentTarget.value))}
            />
            <output>{settings.networkDelayMs} ms</output>
          </label>
        )}
        {shows('step') && (
          <button type="button" aria-pressed={paused} onClick={togglePause}>
            Step
          </button>
        )}
      </div>

      {strict && (
        <p className="demo-hint">
          StrictMode is on: lines marked (dev-only re-run) are React&apos;s extra development
          calls and do not happen in production.
        </p>
      )}

      <div className="demo-stage">
        <div className="demo-canvas" ref={containerRef} />
        {!demoMounted && (
          <p className="demo-unmounted">
            The demo is unmounted. The logs are kept; use Mount or Reset to start a new session.
          </p>
        )}
      </div>

      <div className="demo-tabs" role="tablist" aria-label="Demo panels">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              tabButtonRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`demo-tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`demo-panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className="demo-panel"
        role="tabpanel"
        id={`demo-panel-${active.id}`}
        aria-labelledby={`demo-tab-${active.id}`}
        tabIndex={0}
      >
        {active.id === 'timeline' ? (
          <TimelinePanel
            paused={paused}
            revealed={revealed}
            onTogglePause={togglePause}
            onNext={revealNextEvent}
            onClear={clearTimeline}
          />
        ) : active.id === 'dom' ? (
          <DomPanel container={containerRef.current} />
        ) : active.id === 'map' ? (
          <LabRenderMap chosen={chosenCommit} onChoose={setChosenCommit} />
        ) : (
          <StatePanel />
        )}
      </div>
    </div>
  );
}
