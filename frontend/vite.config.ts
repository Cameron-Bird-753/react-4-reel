import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// `node_modules/` is a read-only shared folder: nothing may write into it.
// Vite writes the bundled config into `node_modules/.vite-temp` before
// `cacheDir` applies, so every vite/vitest command also passes
// `--configLoader runner` (see package.json scripts). `cacheDir` keeps the
// rest of Vite's caches inside `frontend/`.
export default defineConfig({
  plugins: [react()],
  cacheDir: '.vite',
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
