// Drill registry: docs/architecture/practice-spec.md section 2. One file per
// Field Guide category (the same ids as ENTRY_CATEGORIES), so the data stays
// grouped by the category of the entry each drill trains.
import type { EntryCategory } from '../fieldguide/entries';
import type { Drill } from './types';
import a11yDrills from './drills/a11y';
import asyncDrills from './drills/async';
import contextDrills from './drills/context';
import domRefsDrills from './drills/dom-refs';
import effectsDrills from './drills/effects';
import errorsDrills from './drills/errors';
import formsDrills from './drills/forms';
import listsDrills from './drills/lists';
import performanceDrills from './drills/performance';
import react19Drills from './drills/react-19';
import renderingDrills from './drills/rendering';
import securityDrills from './drills/security';
import stateDrills from './drills/state';
import testingDrills from './drills/testing';
import typescriptDrills from './drills/typescript';

// The order matches ENTRY_CATEGORIES, which is also the order of the page's
// "By category" select.
export const drillsByCategory: Record<EntryCategory, Drill[]> = {
  rendering: renderingDrills,
  state: stateDrills,
  effects: effectsDrills,
  async: asyncDrills,
  lists: listsDrills,
  'dom-refs': domRefsDrills,
  forms: formsDrills,
  a11y: a11yDrills,
  context: contextDrills,
  performance: performanceDrills,
  errors: errorsDrills,
  typescript: typescriptDrills,
  security: securityDrills,
  testing: testingDrills,
  'react-19': react19Drills,
};

export const allDrills: Drill[] = Object.values(drillsByCategory).flat();
