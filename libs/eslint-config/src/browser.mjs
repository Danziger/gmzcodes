import { importX } from 'eslint-plugin-import-x';
import globals from 'globals';

import base, { sharedRules } from './base.mjs';

export default [
  ...base,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
      },
    },
    plugins: { 'import-x': importX },
    rules: sharedRules,
  },
];
