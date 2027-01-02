import { useLayoutEffect, useRef } from 'react';
import { frameDocument } from './frame';
import type { MapSnapshot } from '../lab/renderMapCore';
import { acceptFrameMessage, runMessage, watchMessage } from './protocol';
import { readMapSnapshot } from './readMap';

export type SandboxEvent =
  | { type: 'ran' }
  | { type: 'error'; message: string; componentStack?: string }
  | { type: 'console'; level: 'log' | 'warn' | 'error'; text: string }
  // Null: the frame sent a map that this page does not accept.
  | { type: 'map'; map: MapSnapshot | null }
  | { type: 'timeout' }
  | { type: 'left' };

type Props = {
  runId: string;
  script: string;
  // Whether the page shows the render map: only then the frame sends it.
  watchMap?: boolean;
  onEvent: (event: SandboxEvent) => void;
};

const ANSWER_MS = 5000;

// The locked frame (docs/architecture/sandbox-spec.md section 5). The parent
// renders it with key={runId}: every run gets a fresh frame with clean globals.
export function SandboxFrame({ runId, script, watchMap = false, onEvent }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const onEventRef = useRef(onEvent);
  const scriptRef = useRef(script);
  const watchRef = useRef(watchMap);
  const posted = useRef(false);
  const left = useRef(false);
  const loads = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(() => {
    onEventRef.current = onEvent;
    scriptRef.current = script;
  });

  useLayoutEffect(() => {
    watchRef.current = watchMap;
    if (posted.current) {
      frameRef.current?.contentWindow?.postMessage(watchMessage(watchMap), '*');
    }
  }, [watchMap]);

  // Added in a layout effect so the listener exists before the frame can
  // answer. The refs keep "posted once" and "left" true across StrictMode's
  // extra effect run, because the iframe element itself is not recreated.
  useLayoutEffect(() => {
    function stopTimer() {
      if (timer.current !== null) {
        clearTimeout(timer.current);
        timer.current = null;
      }
    }
    function onMessage(event: MessageEvent) {
      const frameWindow = frameRef.current?.contentWindow ?? null;
      const message = acceptFrameMessage(event, frameWindow, runId);
      if (message === null || left.current) {
        return;
      }
      if (message.type === 'ready') {
        if (posted.current || frameWindow === null) {
          return;
        }
        posted.current = true;
        // '*' because the frame has an opaque origin; nothing secret is sent.
        frameWindow.postMessage(runMessage(runId, scriptRef.current), '*');
        if (watchRef.current) {
          frameWindow.postMessage(watchMessage(true), '*');
        }
        stopTimer();
        timer.current = setTimeout(() => {
          timer.current = null;
          onEventRef.current({ type: 'timeout' });
        }, ANSWER_MS);
      } else if (message.type === 'ran') {
        stopTimer();
        onEventRef.current({ type: 'ran' });
      } else if (message.type === 'error') {
        stopTimer();
        onEventRef.current({
          type: 'error',
          message: message.message ?? 'Error',
          componentStack: message.componentStack,
        });
      } else if (message.type === 'map') {
        onEventRef.current({ type: 'map', map: readMapSnapshot(message.map, runId) });
      } else {
        onEventRef.current({ type: 'console', level: message.level ?? 'log', text: message.text ?? '' });
      }
    }
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      stopTimer();
    };
  }, [runId]);

  // The first load is the sandbox page; a second one means the frame went to
  // another page (a form or a link that got through): stop and tell the page.
  function onLoad() {
    loads.current += 1;
    if (loads.current >= 2 && !left.current) {
      left.current = true;
      if (timer.current !== null) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      onEventRef.current({ type: 'left' });
    }
  }

  // Never add allow-same-origin (the code would reach this page's storage and
  // DOM), allow-popups, allow-modals or allow-top-navigation (it could open
  // windows, block the page or send the learner away). allow-forms stays so
  // forms can be tried; the CSP's form-action 'none' blocks their submit.
  return (
    <iframe
      ref={frameRef}
      title="Sandbox preview"
      sandbox="allow-scripts allow-forms"
      srcDoc={frameDocument()}
      className="sandbox-frame"
      onLoad={onLoad}
    />
  );
}
