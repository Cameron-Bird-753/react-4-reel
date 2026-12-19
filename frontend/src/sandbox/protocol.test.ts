import { describe, expect, it } from 'vitest';
import { acceptFrameMessage, isFrameMessage, runMessage } from './protocol';

const frameWindow = {};
const message = { source: 'r4r-sandbox', runId: 'run-1', type: 'console', level: 'log', text: 'hi' };

describe('acceptFrameMessage', () => {
  it('accepts the right source and run id', () => {
    expect(acceptFrameMessage({ source: frameWindow, data: message }, frameWindow, 'run-1')).toEqual(message);
  });

  it('accepts ready whatever the run id', () => {
    const ready = { source: 'r4r-sandbox', runId: null, type: 'ready' };
    expect(acceptFrameMessage({ source: frameWindow, data: ready }, frameWindow, 'run-1')).toEqual(ready);
  });

  it('rejects another source window', () => {
    expect(acceptFrameMessage({ source: {}, data: message }, frameWindow, 'run-1')).toBeNull();
  });

  it('rejects when there is no frame window', () => {
    expect(acceptFrameMessage({ source: null, data: message }, null, 'run-1')).toBeNull();
  });

  it('rejects another run id', () => {
    expect(acceptFrameMessage({ source: frameWindow, data: message }, frameWindow, 'run-2')).toBeNull();
  });

  it('rejects a wrong source tag', () => {
    const data = { ...message, source: 'other' };
    expect(acceptFrameMessage({ source: frameWindow, data }, frameWindow, 'run-1')).toBeNull();
  });

  it('rejects a non-object', () => {
    for (const data of ['text', 7, null, undefined]) {
      expect(acceptFrameMessage({ source: frameWindow, data }, frameWindow, 'run-1')).toBeNull();
    }
  });

  it('rejects a wrong field type', () => {
    for (const data of [
      { ...message, text: 5 },
      { ...message, runId: 5 },
      { ...message, type: 'run' },
      { ...message, level: 'fatal' },
      { ...message, message: {} },
    ]) {
      expect(acceptFrameMessage({ source: frameWindow, data }, frameWindow, 'run-1')).toBeNull();
    }
  });
});

describe('isFrameMessage', () => {
  it('ignores extra fields', () => {
    expect(isFrameMessage({ ...message, extra: 1 })).toBe(true);
  });
});

describe('runMessage', () => {
  it('builds the run message', () => {
    expect(runMessage('run-1', 'x()')).toEqual({ source: 'r4r-sandbox', type: 'run', runId: 'run-1', script: 'x()' });
  });
});
