import tseslint from 'typescript-eslint';

import node from './node.mjs';

export const typeScriptLanguage = {
  files: ['**/*.{ts,tsx,mts,cts}'],
  languageOptions: {
    parser: tseslint.parser,
  },
  rules: {
    // TypeScript already reports undefined names. eslint's no-undef does not understand types.
    'no-undef': 'off',
  },
};

const typescript = [...node, typeScriptLanguage];

export default typescript;
