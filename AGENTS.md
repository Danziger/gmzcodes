# Agent guidelines

## Lint

Run oxlint, then ESLint, then Stylelint:

```bash
pnpm lint
pnpm lint:fix
```

Oxlint owns correctness. ESLint owns JavaScript style and `import-x/order`. Stylelint owns SCSS.

Do not enable the same rule in both tools. `eslint-plugin-oxlint` is last in `eslint.config.mjs` and turns off the overlap from `.oxlintrc.json`.

A custom ESLint rule file starts with a TSDoc comment: what the rule checks, then a short example. See `libs/eslint-config/src/inline-type.mjs`.

This repo uses the Next.js pair: `@gmzcodes/eslint-config/next` and `oxlint/next.json`. The other pairs are Vite + React and plain TypeScript. Snippets are in [`libs/eslint-config/README.md`](libs/eslint-config/README.md).

## Architecture

Follow `node_modules/@gmzcodes/eslint-config/ARCHITECTURE.md`.

The source file is [`libs/eslint-config/ARCHITECTURE.md`](libs/eslint-config/ARCHITECTURE.md).

## Components and styles

- A `name.component.tsx` or `name.page.tsx` file defines one component. Subcomponents live as units under that unit's `components/` directory. Another unit imports the parent, not a subcomponent.
- A public part keeps the parent name. Export `const Modal = { Root, Header, Body, Footer }` from `modal.component.tsx`. Use `<Modal.Root>` and `<Modal.Header>`. Do not import `Header`.
- When a component needs to be connected to the store using a wrapper (e.g. Mobx), export the raw component as `ExampleComponent`, then `export const Example = observer(ExampleComponent)`. The same split applies to a similar wrapper. ESLint errors on an imported MobX `observer`, including `namespace.observer(...)`.
- CSS module class names are camelCase. BEM, SMACSS, kebab-case, and snake_case are unused.
- CSS custom properties are camelCase (`--logoLink`).
- A boolean field on a `*Props` type starts with `is`, `are`, `has`, `can`, `should`, or `did` (`isOpen`, `hasMenu`).
- Conditional classes use `clsx`. Variants use `class-variance-authority`.
