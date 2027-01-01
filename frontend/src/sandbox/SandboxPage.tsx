// The Sandbox page, `#/sandbox` (docs/architecture/sandbox-spec.md section 6):
// pick a starter, edit the code, press Run. The code is compiled here with
// `compile()` and runs only inside the locked `SandboxFrame`; nothing the
// learner writes runs in this page.
import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent } from 'react';
import { getUiPrefs, setUiPrefs, subscribeUiPrefs } from '../app/uiPrefs';
import { compile } from './compile';
import type { CompileError } from './compile';
import { clearDraft, getDraft, setDraft } from './drafts';
import { EMPTY_MAP } from '../lab/renderMapCore';
import type { MapSnapshot } from '../lab/renderMapCore';
import { RenderMapPanel } from '../panels/RenderMapPanel';
import type { ChosenCommit } from '../panels/RenderMapPanel';
import { loadMapSources } from './mapSources';
import { loadReactSources } from './reactSources';
import { buildRunScript } from './runScript';
import { SandboxConsole } from './SandboxConsole';
import type { ConsoleLine } from './SandboxConsole';
import { SandboxFrame } from './SandboxFrame';
import type { SandboxEvent } from './SandboxFrame';
import { STARTERS, findStarter } from './starters';
import type { Starter } from './starters';

const TIMEOUT_STATUS = 'The sandbox did not answer in 5 seconds (an endless loop?). Press Reset frame.';
const LEFT_STATUS = 'The code tried to open another page; the frame was stopped. Press Reset frame.';

let fallbackRunCounter = 0;

function newRunId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  fallbackRunCounter += 1;
  return `run-${fallbackRunCounter}`;
}

function showStarter(id: string): void {
  window.history.replaceState(null, '', `#/sandbox?starter=${encodeURIComponent(id)}`);
  // replaceState does not fire hashchange; the router snapshot must change.
  window.dispatchEvent(new Event('hashchange'));
}

function readStrictMode(): boolean {
  return getUiPrefs().strictMode;
}

// `hasMap`: the code of this run was started with the render map's recorder.
type Frame = { id: string; script: string; hasMap: boolean };

export function SandboxPage({ starterId }: { starterId?: string }) {
  const starter = findStarter(starterId);
  return (
    <section className="sandbox-page">
      <h1>Sandbox</h1>
      <p>
        Write a small React component and run it. Your code runs in a locked frame on this computer: no
        network, no storage, no pop-ups (use console.log). Of the live panels of the lessons, only the
        render map works here.
      </p>
      <div className="sandbox-starter">
        <label htmlFor="sandbox-starter-select">Starter</label>
        <select
          id="sandbox-starter-select"
          value={starter.id}
          onChange={(event) => showStarter(event.target.value)}
        >
          {STARTERS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.title}
            </option>
          ))}
        </select>
      </div>
      <p className="sandbox-starter-intro">{starter.intro}</p>
      {starter.lessonId && (
        <p>
          <a href={`#/lesson/${starter.lessonId}`}>From lesson {starter.lessonId}</a>
        </p>
      )}
      {/* Keyed by starter: switching starters loads that starter's draft. */}
      <SandboxWorkshop key={starter.id} starter={starter} />
    </section>
  );
}

function SandboxWorkshop({ starter }: { starter: Starter }) {
  const strictMode = useSyncExternalStore(subscribeUiPrefs, readStrictMode);
  const [code, setCode] = useState(() => getDraft(starter.id) ?? starter.code);
  const [status, setStatus] = useState('Not run yet');
  const [errors, setErrors] = useState<CompileError[]>([]);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [mapOpen, setMapOpen] = useState(false);
  const [map, setMap] = useState<MapSnapshot | null>(EMPTY_MAP);
  const [chosen, setChosen] = useState<ChosenCommit>(null);
  const [needsReset, setNeedsReset] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  // A newer Run makes an older, still compiling one stop.
  const token = useRef(0);
  const hasRun = useRef(false);
  // Read at the moment the script is built, so it may change while compiling.
  const mapWanted = useRef(false);

  async function run(strict: boolean) {
    hasRun.current = true;
    const mine = ++token.current;
    setStatus('Compiling...');
    setErrors([]);
    setNeedsReset(false);
    const result = await compile(code);
    if (mine !== token.current) {
      return;
    }
    if (!result.ok) {
      setErrors(result.errors);
      setFrame(null);
      setStatus(`Compile errors: ${result.errors.length}`);
      return;
    }
    const { sources } = await loadReactSources();
    // Only on demand: the recorder puts a wrapper around each component, and the
    // code can notice that (render-map-spec section 5).
    const hasMap = mapWanted.current;
    const mapSources = hasMap ? await loadMapSources() : null;
    if (mine !== token.current) {
      return;
    }
    const script = buildRunScript({ sources, code: result.code, strict, map: mapSources });
    setLines([]);
    setMap(EMPTY_MAP);
    setStatus('Running...');
    setFrame({ id: newRunId(), script, hasMap });
  }

  const handleEvent = useCallback((event: SandboxEvent) => {
    if (event.type === 'console') {
      setLines((previous) => [...previous, { level: event.level, text: event.text }]);
    } else if (event.type === 'map') {
      setMap(event.map);
    } else if (event.type === 'ran') {
      setStatus('Ran without errors');
    } else if (event.type === 'error') {
      setStatus(`Error: ${event.message}`);
      setLines((previous) => [...previous, { level: 'error', text: event.message }]);
    } else if (event.type === 'timeout') {
      setStatus(TIMEOUT_STATUS);
      setNeedsReset(true);
    } else {
      setStatus(LEFT_STATUS);
      setNeedsReset(true);
      setFrame(null);
    }
  }, []);

  function resetFrame() {
    token.current += 1;
    setFrame(null);
    setNeedsReset(false);
    setStatus('Stopped');
  }

  function changeCode(next: string) {
    setCode(next);
    setDraft(starter.id, next);
  }

  function resetToStarter() {
    setCode(starter.code);
    clearDraft(starter.id);
  }

  function toggleStrict() {
    const next = !strictMode;
    setUiPrefs({ strictMode: next });
    if (hasRun.current) {
      void run(next);
    }
  }

  function toggleMap() {
    const open = !mapOpen;
    setMapOpen(open);
    mapWanted.current = open;
    // A frame that hangs or was stopped is not started again from here.
    if (open && frame && !frame.hasMap && !needsReset) {
      void run(strictMode);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void run(strictMode);
    }
  }

  function selectLine(line: number) {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    textarea.focus();
    if (line < 1) {
      return;
    }
    const all = code.split('\n');
    const index = Math.min(line, all.length) - 1;
    const start = all.slice(0, index).reduce((sum, text) => sum + text.length + 1, 0);
    textarea.setSelectionRange(start, start + all[index].length);
  }

  const lineCount = code.split('\n').length;
  const gutter = Array.from({ length: lineCount }, (_, index) => index + 1).join('\n');

  return (
    <div className="sandbox-layout">
      <div className="sandbox-editor">
        <label htmlFor="sandbox-code">Code (TypeScript and JSX)</label>
        <div className="sandbox-editor-box">
          <div className="sandbox-gutter" ref={gutterRef} aria-hidden="true">
            {gutter}
          </div>
          <textarea
            id="sandbox-code"
            ref={textareaRef}
            className="sandbox-textarea"
            value={code}
            spellCheck={false}
            wrap="off"
            aria-describedby="sandbox-code-help"
            onChange={(event) => changeCode(event.target.value)}
            onKeyDown={onKeyDown}
            onScroll={(event) => {
              if (gutterRef.current) {
                gutterRef.current.scrollTop = event.currentTarget.scrollTop;
              }
            }}
          />
        </div>
        <p id="sandbox-code-help" className="sandbox-help">
          Tab moves focus; indent with spaces. Run with the button or Ctrl+Enter (Cmd+Enter on a Mac).
        </p>
        <div className="sandbox-buttons">
          <button type="button" onClick={() => void run(strictMode)}>
            Run
          </button>
          <button type="button" onClick={resetToStarter}>
            Reset to starter
          </button>
          <button type="button" aria-pressed={strictMode} onClick={toggleStrict}>
            {strictMode ? 'StrictMode on' : 'StrictMode off'}
          </button>
        </div>
        {errors.length > 0 && (
          <section className="sandbox-errors" aria-label="Compile errors">
            <h2>Compile errors</h2>
            <ul>
              {errors.map((error, index) => (
                <li key={index}>
                  <button type="button" onClick={() => selectLine(error.line)}>
                    {error.line === 0 && error.column === 0
                      ? `Compiler: ${error.message}`
                      : `Line ${error.line}, column ${error.column}: ${error.message}`}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className="sandbox-preview">
        <p role="status" className="sandbox-status">
          {status}
        </p>
        {needsReset && (
          <button type="button" onClick={resetFrame}>
            Reset frame
          </button>
        )}
        {frame && <SandboxFrame key={frame.id} runId={frame.id} script={frame.script} watchMap={mapOpen && frame.hasMap} onEvent={handleEvent} />}
        <div className="sandbox-map">
          <button
            type="button"
            aria-expanded={mapOpen}
            aria-describedby={mapOpen ? undefined : 'sandbox-map-help'}
            onClick={toggleMap}
          >
            Render map: see what renders
          </button>
          {!mapOpen && (
            <p id="sandbox-map-help" className="map-note">
              {frame?.hasMap
                ? 'This run still has the map. Press Run to run the code without it.'
                : 'Opening the map runs your code again, with a small recorder around each component.'}
            </p>
          )}
          {mapOpen &&
            (map ? (
              <RenderMapPanel getMap={() => map} chosen={chosen} onChoose={setChosen} />
            ) : (
              <p className="map-note">
                The map cannot be drawn: there are too many components, or the code changed the data.
              </p>
            ))}
        </div>
        <SandboxConsole lines={lines} onClear={() => setLines([])} />
      </div>
    </div>
  );
}
