// Messages between the app page and the sandbox frame
// (docs/architecture/sandbox-spec.md section 4). The frame cannot know the
// parent's origin and the parent cannot trust the frame, so every message
// carries a tag and the parent checks the sender, the tag and the run id.

export const FRAME_TAG = 'r4r-sandbox';

export type FrameMessage = {
  source: 'r4r-sandbox';
  runId: string | null;
  type: 'ready' | 'ran' | 'error' | 'console' | 'map';
  level?: 'log' | 'warn' | 'error';
  text?: string;
  message?: string;
  componentStack?: string;
  // Not checked here: `readMapSnapshot` (readMap.ts) reads it field by field.
  map?: unknown;
};

const TYPES = ['ready', 'ran', 'error', 'console', 'map'];
const LEVELS = ['log', 'warn', 'error'];

function optionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string';
}

// Checks every field's type; extra fields are ignored.
export function isFrameMessage(data: unknown): data is FrameMessage {
  if (typeof data !== 'object' || data === null) {
    return false;
  }
  const d = data as Record<string, unknown>;
  return (
    d.source === FRAME_TAG &&
    (d.runId === null || typeof d.runId === 'string') &&
    typeof d.type === 'string' &&
    TYPES.includes(d.type) &&
    (d.level === undefined || (typeof d.level === 'string' && LEVELS.includes(d.level))) &&
    optionalString(d.text) &&
    optionalString(d.message) &&
    optionalString(d.componentStack)
  );
}

// Null unless the message comes from the given frame window, has the tag and
// valid fields, and is `ready` or belongs to the current run.
export function acceptFrameMessage(
  event: { source: unknown; data: unknown },
  frameWindow: unknown,
  runId: string,
): FrameMessage | null {
  if (frameWindow === null || frameWindow === undefined || event.source !== frameWindow) {
    return null;
  }
  if (!isFrameMessage(event.data)) {
    return null;
  }
  if (event.data.type !== 'ready' && event.data.runId !== runId) {
    return null;
  }
  return event.data;
}

// The parent's message that hands the frame its script.
export function runMessage(runId: string, script: string) {
  return { source: FRAME_TAG, type: 'run', runId, script } as const;
}

// Asks the running frame to send its render map, or to stop sending it.
export function watchMessage(on: boolean) {
  return { source: FRAME_TAG, type: 'watch', on } as const;
}
