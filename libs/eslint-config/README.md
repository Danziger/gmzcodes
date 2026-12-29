# @gmzcodes/eslint-config

Shared ESLint and oxlint presets for three kinds of repo: Next.js, Vite + React + TypeScript, and plain TypeScript.

Oxlint runs first and owns correctness. ESLint owns style and `import-x/order`. Do not enable the same rule in both. `eslint-plugin-oxlint` must be last in the ESLint config so it turns off the rules oxlint already runs.

Oxlint resolves `extends` as a file path. Point it at the installed JSON file, not the package export name.

## Install

```bash
pnpm add -D @gmzcodes/eslint-config eslint oxlint eslint-plugin-oxlint
```

Scripts:

```json
{
  "scripts": {
    "lint": "oxlint && eslint .",
    "lint:fix": "oxlint --fix && eslint . --fix"
  }
}
```

Do not install `eslint-config-next`. Next.js correctness rules are in the oxlint `next` preset.

## Next.js

`.oxlintrc.json`:

```json
{
  "extends": ["./node_modules/@gmzcodes/eslint-config/oxlint/next.json"],
  "ignorePatterns": [".next/**", "out/**", "dist/**", "next-env.d.ts"]
}
```

`eslint.config.mjs`:

```js
import next from '@gmzcodes/eslint-config/next';
import oxlint from 'eslint-plugin-oxlint';

export default [
  ...next,
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
];
```

`next` includes the React and TypeScript oxlint rules, plus the Next.js plugin. The ESLint preset adds browser and Node globals.

## Vite + React + TypeScript

`.oxlintrc.json`:

```json
{
  "extends": ["./node_modules/@gmzcodes/eslint-config/oxlint/react.json"],
  "ignorePatterns": ["dist/**", "coverage/**"]
}
```

`eslint.config.mjs`:

```js
import react from '@gmzcodes/eslint-config/react';
import oxlint from 'eslint-plugin-oxlint';

export default [
  ...react,
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
];
```

`react` is the TypeScript preset plus React and jsx-a11y. The ESLint preset uses browser globals. There are no Next.js rules.

## Plain TypeScript

`.oxlintrc.json`:

```json
{
  "extends": ["./node_modules/@gmzcodes/eslint-config/oxlint/typescript.json"],
  "ignorePatterns": ["dist/**", "coverage/**"]
}
```

`eslint.config.mjs`:

```js
import typescript from '@gmzcodes/eslint-config/typescript';
import oxlint from 'eslint-plugin-oxlint';

export default [
  ...typescript,
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
];
```

`typescript` extends `node`. Oxlint adds TypeScript correctness. The ESLint preset parses `.ts` and `.tsx` so style rules can run, and it does not include React or Next.js.

## Shared layers

ESLint (`src/`) and oxlint (`oxlint/`) use the same preset names:

| Preset | Extends | What it adds |
|--------|---------|----------------|
| `base` | — | Shared rules, no environment |
| `node` | `base` | Node globals |
| `browser` | `base` | Browser globals |
| `typescript` | `node` | TypeScript correctness on oxlint. The ESLint preset parses TypeScript and does not enable type-aware rules. |
| `react` | `browser` on ESLint, `typescript` on oxlint | Browser environment, plus React and jsx-a11y on oxlint. ESLint errors on unit file names and layer imports. |
| `next` | `react` | Node and browser globals, plus the Next.js plugin on oxlint. ESLint errors on unit file names and layer imports. |

To add a project rule, append it after the preset and before `eslint-plugin-oxlint`:

```js
import typescript from '@gmzcodes/eslint-config/typescript';
import oxlint from 'eslint-plugin-oxlint';

export default [
  ...typescript,
  {
    rules: {
      'no-console': 'warn',
    },
  },
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
];
```

## Architecture

File layout, suffixes, and import boundaries live in [`ARCHITECTURE.md`](ARCHITECTURE.md). The package export is `@gmzcodes/eslint-config/architecture`. On disk, after install:

```text
node_modules/@gmzcodes/eslint-config/ARCHITECTURE.md
```

The React and Next ESLint presets error on those rules. They match no files until `components/` or `domain/` exists. The plain TypeScript preset does not include them.

Those presets also error when an imported MobX `observer` wraps an inline function, including `mobx.observer(...)`. Export the raw component as `ComparisonComponent`, then `export const Comparison = observer(ComparisonComponent)`. A similar wrapper keeps that split and is not linted.

They also error on an inline object type (`layout/no-inline-type`). `type QuotePageProps = { quoteId: string }` is allowed. `{ quoteId: string }` in a signature, a field, a generic, an assertion, or `satisfies` is not.

They also error on a boolean field of a `*Props` type that does not start with `is`, `are`, `has`, `can`, `should`, or `did` (`layout/boolean-prefix`).

Oxlint errors on more than one component in a file (`react/no-multi-comp`). A subcomponent is a unit under the parent unit's `components/` directory. ESLint errors when a nested unit sits outside that folder, when another unit imports a subcomponent, and when a file re-exports that subcomponent on its own. A public part stays on the parent compound export: `<Modal.Header>`, not `Header`.

A consuming repo's root `AGENTS.md` starts with this line. Product-specific notes stay after it, in that repo:

```md
Follow `node_modules/@gmzcodes/eslint-config/ARCHITECTURE.md`.
```

Cursor reads that root file. It does not open markdown inside `node_modules` on its own.

## Stylelint

```bash
pnpm add -D stylelint stylelint-config-standard-scss @stylistic/stylelint-plugin
```

```js
// stylelint.config.mjs
export { default } from '@gmzcodes/eslint-config/stylelint';
```

Indentation is 2 spaces, matching the EditorConfig preset. Formatting rules that Stylelint removed in version 16 come from `@stylistic/stylelint-plugin`, under the `@stylistic/scss` namespace. Class selectors are camelCase (`selector-class-pattern`) so a CSS module can export `styles.logoLink`. Custom properties are camelCase too (`custom-property-pattern`).

## EditorConfig

The package ships `.editorconfig`: LF, UTF-8, 2-space indent, single quotes, a final newline, and trailing whitespace trimmed. Markdown turns off the line-length limit and keeps trailing double spaces.

Copy it to the project root. Editors pick it up automatically. In a monorepo, copy it once at the root.

```bash
cp node_modules/@gmzcodes/eslint-config/.editorconfig .editorconfig
```

## Versions

Pinned dependencies are exact. Peer dependencies stay minimum ranges.

`typescript-eslint` 8.75.0 accepts TypeScript `>=4.8.4` and `<6.1.0`. Stay on TypeScript 6.0.3. Move consumers to TypeScript 7.0.2 only after that peer range includes it.

A consumer pins `oxlint` and `eslint-plugin-oxlint` to the same exact version. Those sit at 1.97.0, with ESLint 10.17.0 and Stylelint 18.2.0.

Stylelint 18 wants Node `^22.22.2`, `^24.15.0`, or `>=26`. The peer is already `stylelint` `>=18`, so that is the Node floor for repos using this config.

## Toolchain

Product monorepos copy this note into their shared decisions. File layout stays in [`ARCHITECTURE.md`](ARCHITECTURE.md).

- Direct dependencies are exact versions. Every product `pnpm-workspace.yaml` sets `saveExact: true`.
- Every product `pnpm-workspace.yaml` sets `minimumReleaseAge: 10080` (one week, in minutes). A lockfile that includes a package published in the last week fails the next pnpm script.
- Vendor agent skills are linked in `.agents/skills`, not `.cursor/skills`.
- The `@tanstack/react-router` skills `react-router` and `router-query` conflict with this repo's client-app rules, so do not use them:
  - `react-router` steers toward file-based routes and the Vite plugin; client apps here use a code-defined tree (`createRootRoute`, `createRoute`, `addChildren`).
  - `router-query` puts TanStack Query in components (`useQuery` / `useMutation`); components here read MobX stores only.
  - `migrate-from-react-router` doesn't apply.
- Layout and store rules stay in [`ARCHITECTURE.md`](ARCHITECTURE.md).

Vite, React, Playwright, Turbo, Sass, fonts, and the pnpm version stay in each product repo. Renovate owns those pins.

## Publishing

This package is public on npm as `@gmzcodes/eslint-config`. Inside this monorepo, consumers use `"@gmzcodes/eslint-config": "workspace:*"` and do not need a publish. Outside repos install from npm after a release.

Versioning is independent per lib (`nx.json` → `release.projectsRelationship: independent`) and driven by conventional commits.

From the monorepo root:

```bash
# Log in once for the @gmzcodes scope
npm login

# Preview the version bump and changelog (no publish)
nx release --projects=eslint-config --dry-run

# Bump version, write changelogs, create the git tag
nx release --projects=eslint-config

# Publish the new version to npm
nx release publish --projects=eslint-config
```

Or from root scripts:

```bash
pnpm release:dry-run
pnpm release
```

Those run Nx Release for every changed publishable lib under `libs/*`. To ship only this package, pass `--projects=eslint-config` as above.

CI can run `nx release publish --projects=eslint-config` with an `NPM_TOKEN` secret (npm Automation or Publish token for `@gmzcodes`) on tag push or manual dispatch.

## License

UNLICENSED
