import { importX } from 'eslint-plugin-import-x';
import globals from 'globals';

import base, { sharedRules } from './base.mjs';
import layout from './layout.mjs';
import { typeScriptLanguage } from './typescript.mjs';

const next = [
  ...base,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: { 'import-x': importX },
    rules: sharedRules,
  },
  typeScriptLanguage,
  ...layout,
];

export default next;
