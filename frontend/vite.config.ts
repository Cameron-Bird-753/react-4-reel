import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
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
  const labRuntime = fileURLToPath(new URL('./src/lab/jsx-runtime.ts', import.meta.url));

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

export default defineConfig({
  plugins: [labJsxRuntime(), react()],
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
      '@lab/react': fileURLToPath(new URL('./src/lab/react.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    // Documented vitest 5.1.1 option; needed because the shared node_modules
    // is read-only.
    fsModuleCache: false,
  },
});
