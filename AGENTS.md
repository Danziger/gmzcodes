# Agent guidelines

## Lint

Run oxlint, then ESLint, then Stylelint:

```bash
pnpm lint
pnpm lint:fix
```

Oxlint owns correctness. ESLint owns JavaScript style and `import-x/order`. Stylelint owns SCSS.

Do not enable the same rule in both tools. `eslint-plugin-oxlint` is last in `eslint.config.mjs` and turns off the overlap from `.oxlintrc.json`.

This repo uses the Next.js pair: `@gmzcodes/eslint-config/next` and `oxlint/next.json`. The other pairs are Vite + React and plain TypeScript. Snippets are in [`libs/eslint-config/README.md`](libs/eslint-config/README.md).

## Architecture

Follow `node_modules/@gmzcodes/eslint-config/ARCHITECTURE.md`.

The source file is [`libs/eslint-config/ARCHITECTURE.md`](libs/eslint-config/ARCHITECTURE.md).
