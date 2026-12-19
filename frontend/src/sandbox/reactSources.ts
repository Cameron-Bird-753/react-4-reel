import type { SandboxModuleId } from 'virtual:r4r-sandbox-react';

export type { SandboxModuleId };

export type ReactSources = { sources: Record<SandboxModuleId, string>; version: string };

let loaded: Promise<ReactSources> | null = null;

// The React files are about 1.3 MB of text: a separate chunk that only the
// sandbox page loads, kept after the first load.
export function loadReactSources(): Promise<ReactSources> {
  loaded ??= import('virtual:r4r-sandbox-react').then((mod) => ({
    sources: mod.reactSources,
    version: mod.reactVersion,
  }));
  return loaded;
}
