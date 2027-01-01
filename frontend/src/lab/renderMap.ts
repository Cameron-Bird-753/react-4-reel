// The render map of the lesson demos (docs/architecture/render-map-spec.md).
// One demo session runs at a time, so one recorder is enough; DemoLab clears it
// when a session starts, together with the trace bus.
import * as React from 'react';
import { createRenderMap } from './renderMapCore';

export const labRenderMap = createRenderMap(React);
