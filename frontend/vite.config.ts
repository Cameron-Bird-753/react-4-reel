import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { normalizePath } from 'vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { isDemoFile } from './src/lab/jsx-runtime.ts';

// `node_modules/` is a read-only shared folder: nothing may write into it.
// Vite writes the bundled config into `node_modules/.vite-temp` before
// `cacheDir` applies, so every vite/vitest command also passes
// `--configLoader runner` (see package.json scripts). `cacheDir` keeps the
// rest of Vite's caches inside `frontend/`.
//
// The trace shim needs a wrapping JSX runtime, but only for demo files: the
// demo source stays plain React (docs/decisions/instrumentation.md,
// engine-spec section 5). This inline plugin is the whole switch; no package
// is added.
function labJsxRuntime(): Plugin {
  // With `/` on Windows too: Vite's own ids have `/`, and with a second spelling
  // the build would hold this module twice, each with its own trace state.
  const labRuntime = normalizePath(fileURLToPath(new URL('./src/lab/jsx-runtime.ts', import.meta.url)));

  return {
    name: 'react-4-reel:lab-jsx-runtime',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source !== 'react/jsx-runtime' && source !== 'react/jsx-dev-runtime') {
        return null;
      }
      if (!importer || !isDemoFile(importer)) {
        return null;
      }
      return labRuntime;
    },
  };
}

// The sandbox frame needs React as text, with no CDN (docs/decisions/
// editor-sandbox.md, sandbox-spec section 2). This inline plugin serves the
// virtual module `virtual:r4r-sandbox-react` and resolves no other id. The
// `cjs/` files are not in the packages' `exports`, so they are read from disk
// beside each resolved `package.json`, in `load`.
const SANDBOX_REACT_ID = 'virtual:r4r-sandbox-react';
const SANDBOX_REACT_RESOLVED = '\0' + SANDBOX_REACT_ID;

function sandboxReact(): Plugin {
  return {
    name: 'react-4-reel:sandbox-react',
    resolveId(source) {
      return source === SANDBOX_REACT_ID ? SANDBOX_REACT_RESOLVED : null;
    },
    load(id) {
      if (id !== SANDBOX_REACT_RESOLVED) {
        return null;
      }
      const req = createRequire(import.meta.url);
      const reactPkg = req.resolve('react/package.json');
      const reactDomPkg = req.resolve('react-dom/package.json');
      const schedulerPkg = createRequire(reactDomPkg).resolve('scheduler/package.json');
      const files: Record<string, string> = {
        react: path.join(path.dirname(reactPkg), 'cjs/react.development.js'),
        'react/jsx-runtime': path.join(path.dirname(reactPkg), 'cjs/react-jsx-runtime.development.js'),
        'react/jsx-dev-runtime': path.join(
          path.dirname(reactPkg),
          'cjs/react-jsx-dev-runtime.development.js',
        ),
        'react-dom': path.join(path.dirname(reactDomPkg), 'cjs/react-dom.development.js'),
        'react-dom/client': path.join(path.dirname(reactDomPkg), 'cjs/react-dom-client.development.js'),
        scheduler: path.join(path.dirname(schedulerPkg), 'cjs/scheduler.development.js'),
      };
      const sources: Record<string, string> = {};
      for (const [moduleId, file] of Object.entries(files)) {
        this.addWatchFile(file);
        sources[moduleId] = readFileSync(file, 'utf8');
      }
      const version = (JSON.parse(readFileSync(reactPkg, 'utf8')) as { version: string }).version;
      return (
        `export const reactSources = ${JSON.stringify(sources)};\n` +
        `export const reactVersion = ${JSON.stringify(version)};\n`
      );
    },
  };
}

export default defineConfig({
  plugins: [labJsxRuntime(), sandboxReact(), react()],
  cacheDir: '.vite',
  build: {
    // Names of the traced components must survive a production build.
    minify: false,
  },
  server: {
    host: '127.0.0.1',
  },
  resolve: {
    alias: {
      // The trace shim (docs/decisions/instrumentation.md). Demo files import
      // hooks from `@lab/react`; the code viewer rewrites it back to `react`.
      '@lab/react': normalizePath(fileURLToPath(new URL('./src/lab/react.ts', import.meta.url))),
    },
  },
  test: {
    environment: 'jsdom',
    // Documented vitest 5.1.1 option; needed because the shared node_modules
    // is read-only.
    fsModuleCache: false,
  },
});
