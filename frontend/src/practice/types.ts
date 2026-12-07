// Spot-the-bug drill: docs/architecture/practice-spec.md section 2. It is the
// `CodeReview` shape of engine/types.ts plus the drill id and the Field Guide
// entry the drill trains.

import type { CodeReview } from '../engine/types';

export type Drill = CodeReview & {
  id: string;
  entryId: string;
};
