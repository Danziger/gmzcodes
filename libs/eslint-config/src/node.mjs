import { importX } from 'eslint-plugin-import-x';
import globals from 'globals';

import base, { sharedRules } from './base.mjs';

const node = [
  ...base,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    plugins: { 'import-x': importX },
    rules: sharedRules,
  },
];

export default node;
