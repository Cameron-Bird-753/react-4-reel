// ESLint flat config for the react-4-reel frontend.
// Not type-aware on purpose: `tsc --noEmit` in `npm test` is the type check.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default [
  { ignores: ['dist/', '.vite/', 'node_modules/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    // Lesson Bad variants break hook rules on purpose (lesson-spec section 5):
    // the learner watches the broken version fail. Only files named
    // `*.bad.tsx` may do this; Good variants and app code must obey the rules.
    files: ['src/**/*.bad.tsx'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
      'react-hooks/exhaustive-deps': 'off',
    },
  },
];
