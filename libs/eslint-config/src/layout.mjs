/**
 * Layout rules for the React and Next presets: unit file names, named object
 * types, boolean prop prefixes, the MobX `observer` split, private
 * subcomponents, and compound scope.
 */

import js from '@eslint/js';

import { sharedRules } from './base.mjs';
import { booleanPrefixRule } from './boolean-prefix.mjs';
import { compoundScopeRule } from './compound-scope.mjs';
import { filenameParser, filenameRule } from './filename.mjs';
import { inlineTypeRule } from './inline-type.mjs';
import { observerRule } from './observer.mjs';
import { privateComponentRule } from './private-component.mjs';

const layoutPlugin = {
  meta: { name: 'layout' },
  rules: {
    filename: filenameRule,
    'no-inline-type': inlineTypeRule,
    'boolean-prefix': booleanPrefixRule,
    observer: observerRule,
    'private-component': privateComponentRule,
    'compound-scope': compoundScopeRule,
  },
};

const CODE = '**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}';
const STYLE = '**/*.scss';

function disabled(rules) {
  return Object.fromEntries(Object.keys(rules).map((name) => [name, 'off']));
}

const domainPatterns = [
  {
    group: ['@/components', '@/components/**'],
    message: 'domain/ does not import components/. Assemble copy in domain/i18n/locale from **/t/**.',
  },
  {
    group: ['@/app', '@/app/**'],
    message: 'domain/ does not import app/.',
    allowTypeImports: true,
  },
];

const localePatterns = [
  {
    regex: '^@/components/(?!.*\\/t\\/).+',
    message: 'domain/i18n/locale only imports components translations under **/t/**.',
  },
  {
    group: ['@/app', '@/app/**'],
    message: 'domain/ does not import app/.',
    allowTypeImports: true,
  },
];

const pagesPatterns = [
  {
    group: ['@/components/pages', '@/components/pages/**'],
    message: 'components/common does not import components/pages.',
  },
];

const repositoryPatterns = [
  {
    regex: '(^|/)[^/]+\\.repository(\\.[a-zA-Z0-9]+)?$',
    message: 'Components read stores. A store, service, or handlers file is what imports a repository.',
  },
];

const layout = [
  {
    files: [`**/components/${ CODE }`, `**/domain/${ CODE }`],
    plugins: { layout: layoutPlugin },
    rules: {
      'layout/filename': 'error',
    },
  },
  {
    files: [`**/components/${ STYLE }`, `**/domain/${ STYLE }`],
    plugins: { layout: layoutPlugin },
    languageOptions: {
      parser: filenameParser,
    },
    rules: {
      ...disabled(js.configs.recommended.rules),
      ...disabled(sharedRules),
      'layout/filename': 'error',
    },
  },
  {
    files: ['**/*.{jsx,tsx}'],
    plugins: { layout: layoutPlugin },
    rules: {
      'layout/observer': 'error',
    },
  },
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    plugins: { layout: layoutPlugin },
    rules: {
      'layout/no-inline-type': 'error',
      'layout/boolean-prefix': 'error',
    },
  },
  {
    files: [`**/${ CODE }`],
    plugins: { layout: layoutPlugin },
    rules: {
      'layout/private-component': 'error',
      'layout/compound-scope': 'error',
    },
  },
  {
    files: [`**/domain/${ CODE }`],
    ignores: ['**/domain/i18n/locale/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: domainPatterns }],
    },
  },
  {
    files: [`**/domain/i18n/locale/${ CODE }`],
    rules: {
      'no-restricted-imports': ['error', { patterns: localePatterns }],
    },
  },
  {
    files: [`**/components/${ CODE }`],
    ignores: [
      '**/components/common/**',
      '**/*.store.ts',
      '**/*.service.ts',
      '**/*.handlers.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: repositoryPatterns }],
    },
  },
  {
    files: [`**/components/common/${ CODE }`],
    ignores: ['**/*.store.ts', '**/*.service.ts', '**/*.handlers.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...pagesPatterns, ...repositoryPatterns] }],
    },
  },
  {
    files: [
      '**/components/common/**/*.store.ts',
      '**/components/common/**/*.service.ts',
      '**/components/common/**/*.handlers.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: pagesPatterns }],
    },
  },
];

export default layout;
