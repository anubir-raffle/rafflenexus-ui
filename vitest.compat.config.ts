import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// The form and wizard tests again, on the oldest form libraries the package supports (react-final-form 6, final-form 4,
// final-form-arrays 3), installed in .compat/ by scripts/test-compat.mjs. React stays the package's own.
// Why: react-final-form 6 calls FormSpy's onChange at a different moment than 7, and the wizard's autosave guard has to hold
// on both (2026-11-26, after submitted setup forms lost their values on the live builder).
const old = fileURLToPath(new URL('./.compat/node_modules/', import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^react-final-form$/, replacement: `${old}react-final-form/dist/react-final-form.es.js` },
      { find: /^final-form$/, replacement: `${old}final-form/dist/final-form.es.js` },
      { find: /^final-form-arrays$/, replacement: `${old}final-form-arrays/dist/final-form-arrays.es.js` },
    ],
    dedupe: ['react', 'react-dom'],
  },
  test: {
    environment: 'jsdom',
    include: ['tests/wizard.test.tsx', 'tests/forms.test.tsx', 'tests/inputs.test.tsx'],
    setupFiles: ['tests/setup.ts'],
    server: { deps: { inline: [/final-form/] } },
  },
});
