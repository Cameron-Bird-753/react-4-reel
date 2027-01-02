// Bug Field Guide entries: docs/architecture/engine-spec.md section 11 and
// docs/architecture/lesson-spec.md section 11. One module per entry at
// `fieldguide/entries/<category>/<id>.tsx`, default-exporting a FieldGuideEntry
// whose id equals its file name. Content comes with the content tasks, so the
// registry is empty here; a test validates every registered entry.

import type { Variant } from '../engine/types';

// Category ids and display names, in the order the Field Guide filter lists
// them (engine-spec section 11).
export const ENTRY_CATEGORIES = {
  rendering: 'Rendering',
  state: 'State and ownership',
  effects: 'Effects and cleanup',
  async: 'Async and data',
  lists: 'Lists and keys',
  'dom-refs': 'DOM and refs',
  forms: 'Forms',
  a11y: 'Accessibility',
  context: 'Context',
  performance: 'Performance',
  errors: 'Errors',
  typescript: 'TypeScript',
  security: 'Security',
  testing: 'Testing',
  'react-19': 'React 18 -> 19',
} as const;

export type EntryCategory = keyof typeof ENTRY_CATEGORIES;

export type HowToConfirm = {
  tool: string;
  steps: string[];
};

export type FieldGuideCause = {
  cause: string;
  howToConfirm: HowToConfirm[];
  fix: string;
};

// The same Variant shape as a lesson variant (lesson-spec section 2).
export type FieldGuideDemo = {
  good: Variant;
  bad: Variant;
};

export type FieldGuideVersions = {
  same: string;
  changed?: { r18: string; r19: string; note: string };
  newIn19?: boolean;
  source: string | string[];
};

export type FieldGuideEntry = {
  id: string;
  symptom: string;
  plainSymptom: string;
  category: EntryCategory;
  causes: FieldGuideCause[];
  demo?: FieldGuideDemo;
  concepts: string[];
  lessons: string[];
  // The animation that shows this cause (an id of visuals/scenes.ts).
  scene?: string;
  versions?: FieldGuideVersions;
  learnMore: string;
};

export function isEntryCategory(value: string): value is EntryCategory {
  return Object.hasOwn(ENTRY_CATEGORIES, value);
}

function fileSegments(file: string): string[] {
  return file.replace(/\\/g, '/').replace(/^\.\//, '').split('/');
}

export function entryFileId(file: string): string {
  const segments = fileSegments(file);
  return (segments[segments.length - 1] ?? '').replace(/\.tsx$/, '');
}

export function entryFileCategory(file: string): string {
  const segments = fileSegments(file);
  return segments[segments.length - 2] ?? '';
}

// The registry rules of engine-spec section 11: the path is
// `entries/<category>/<id>.tsx` and the id equals the file name.
export function validateEntryFile(file: string, entry: FieldGuideEntry): string[] {
  const problems: string[] = [];
  const category = entryFileCategory(file);
  const fileId = entryFileId(file);

  if (!isEntryCategory(category)) {
    problems.push(
      `${file}: category "${category}" is not one of the categories of engine-spec section 11`,
    );
  }
  if (entry.id !== fileId) {
    problems.push(`${file}: id "${entry.id}" must equal the file name "${fileId}"`);
  }
  if (isEntryCategory(category) && entry.category !== category) {
    problems.push(`${file}: category "${entry.category}" must equal its folder "${category}"`);
  }
  return problems;
}

// The content rules of engine-spec section 11: at least one cause, each with a
// fix and at least one how-to-confirm step, and every linked lesson id exists.
export function validateEntry(
  entry: FieldGuideEntry,
  lessonIds: readonly string[],
): string[] {
  const problems: string[] = [];

  if (entry.causes.length === 0) {
    problems.push(`${entry.id}: at least one cause is required`);
  }
  entry.causes.forEach((cause, causeIndex) => {
    const label = `cause ${causeIndex + 1}`;
    if (cause.howToConfirm.length === 0) {
      problems.push(`${entry.id}: ${label} needs at least one howToConfirm step`);
    }
    cause.howToConfirm.forEach((check, checkIndex) => {
      if (check.tool.trim() === '' || check.steps.length === 0) {
        problems.push(
          `${entry.id}: ${label} howToConfirm ${checkIndex + 1} needs a tool and at least one step`,
        );
      }
    });
    if (cause.fix.trim() === '') {
      problems.push(`${entry.id}: ${label} needs a fix`);
    }
  });
  for (const lessonId of entry.lessons) {
    if (!lessonIds.includes(lessonId)) {
      problems.push(`${entry.id}: linked lesson "${lessonId}" does not exist`);
    }
  }
  return problems;
}

type EntryModule = { default?: FieldGuideEntry };

// Eager: entries are small modules and the page must not wait for a chunk.
const modules = import.meta.glob<EntryModule>('./entries/*/*.tsx', { eager: true });

// A module without a default export must be a registry problem, not a crash at
// import time (a broken entry file would otherwise take the whole app down).
export function buildEntryRegistry(modules: Record<string, EntryModule>): {
  entries: FieldGuideEntry[];
  problems: string[];
} {
  const entries: FieldGuideEntry[] = [];
  const problems: string[] = [];
  for (const [file, module] of Object.entries(modules)) {
    if (!module.default) {
      problems.push(`${file}: must default-export a FieldGuideEntry`);
      continue;
    }
    const fileProblems = validateEntryFile(file, module.default);
    if (fileProblems.length > 0) {
      problems.push(...fileProblems);
    } else {
      entries.push(module.default);
    }
  }
  entries.sort((a, b) => a.plainSymptom.localeCompare(b.plainSymptom));
  return { entries, problems };
}

const registry = buildEntryRegistry(modules);

export const fieldGuideEntries: FieldGuideEntry[] = registry.entries;
export const entryRegistryProblems: string[] = registry.problems;

export function findEntry(
  id: string,
  entries: FieldGuideEntry[] = fieldGuideEntries,
): FieldGuideEntry | undefined {
  return entries.find((entry) => entry.id === id);
}
