import next from '@gmzcodes/eslint-config/next';
import oxlint from 'eslint-plugin-oxlint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  ...next,
  globalIgnores([
    '**/node_modules/**',
    '**/dist/**',
    '**/out/**',
    '**/.next/**',
    '**/old/**',
    '**/coverage/**',
    '**/next-env.d.ts',
  ]),
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
]);
