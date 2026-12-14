# Architecture

Shared file layout for Next.js and Vite + React apps. The React and Next ESLint presets error when a file under `components/` or `domain/` breaks these names, or when an import crosses a layer boundary.

Code depends downward. [Feature-Sliced Design](https://feature-sliced.design/docs/reference/layers) is the source of that direction. Its longer list (`widgets`, `features`, `entities`) is not part of this layout.

## Layers

- `app/` — thin routes. Next.js uses `app/**/page.tsx`. A Vite app uses a code-defined route module.
- `components/pages/` — screen composition. `components/common` does not import it.
- `components/common/` and `components/shell/` — shared UI, with no business rules.
- `domain/` — business logic. It does not import `components/` or `app/`. The exception is `domain/i18n/locale`, which may import `@/components/**/t/**`.

`t/` next to a unit holds that unit's translations (`t/*.t.ts`). Any i18n library can fill those files.

## One unit per directory

The directory name is the stem. A bare `name.ts` is optional. Most directories do not have one.

Every file in the unit directory uses the directory name. The filename rule allows these:

- `name.ts` or `name.tsx` — a plain module or class. There is no `.class.ts` suffix. A class unit can also have `name.component.tsx` for the React wrapper.
- `name.component.tsx`
- `name.page.tsx`
- `name.hooks.ts`
- `name.store.ts`
- `name.service.ts`
- `name.repository.ts`
- `name.schemas.ts`
- `name.routes.ts` or `name.routes.tsx`
- `name.handlers.ts`
- `name.types.ts`
- `name.constants.ts`
- `name.utils.ts` or `name.utils.tsx`
- `name.test.*`
- `name.module.scss`
- `name.t.ts`
- `name.component.{lang}.tsx` — `{lang}` is two letters.

A `t/` directory holds `*.t.ts` files.

A screen unit:

```text
link/
  link.component.tsx
  link.constants.ts
  link.module.scss
```

```text
home/
  home.page.tsx
  home.hooks.ts
```

A class with a React wrapper:

```text
paint/
  paint.ts
  paint.component.tsx
  paint.types.ts
```

Frontend repo. The screen lives under `components/`. The session logic lives under `domain/`. The page reads `domain/session/session.store.ts`. The store calls the API through `domain/session/session.repository.ts`.

```text
app/session/page.tsx       renders the page component

components/pages/session/
  session.page.tsx

domain/session/
  session.store.ts         the session the screens read
  session.repository.ts    calls the API
  session.types.ts
  session.constants.ts
```

Backend repo. A request enters through the routes file, runs in the handlers file, and the service does the work.

```text
session/
  session.routes.ts       each procedure, and which handlers file runs it
  session.handlers.ts     runs the request
  session.schemas.ts      checks the input and the output
  session.service.ts      signs in and signs out
  session.repository.ts   loads and saves the session row
  session.types.ts
  session.constants.ts
```

## Store, service, repository, routes, and handlers

This shape is the same for MobX, Valtio, or Jotai, and for a project with or without an API. The state library, the API transport, the database, and the task runner are chosen in the product's own `ARCHITECTURE.md`.

- **Store.** In the frontend repo, `domain/session/session.store.ts` holds the session when more than one component reads it. `components/pages/session/session.page.tsx` reads that store. The store calls `domain/session/session.repository.ts`. A screen with no shared state has no store.
- **Service.** In the backend repo, `session.service.ts` signs in and signs out. It calls `session.repository.ts`. It does not import the database client or `fetch`.
- **Repository.** `session.repository.ts` is the only file that imports the transport. In the frontend repo, `domain/session/session.repository.ts` calls the API client. In the backend repo the file loads and saves the session row through the database client, a Supabase client, or `fetch`. When load and save is the whole job, the unit has `session.repository.ts` and no `session.service.ts`. A project with no API has no repository.
- **Schemas.** In the backend repo, `session.schemas.ts` describes the input and the output. `session.handlers.ts` and `session.routes.ts` use those schemas.
- **Routes.** In the backend repo, `session.routes.ts` lists each procedure and points it at `session.handlers.ts`. In the frontend repo, `app/session/page.tsx` renders `components/pages/session/session.page.tsx`.
- **Handlers.** In the backend repo, `session.handlers.ts` is the function a route runs. It checks `session.schemas.ts` and calls `session.service.ts`.
- **Task runner.** This package does not choose Nx or Turborepo.

## Components

The file exports the raw component, then the wrapped one. The raw name is the component name plus `Component`. The wrapped name is the component name. That wrapped value is what the rest of the app renders.

Any store wrapper receives the raw component. `export const Comparison = observer(function Comparison() {` is rejected.

```tsx
export function ComparisonComponent() {
  return null;
}

export const Comparison = observer(ComparisonComponent);
```

The React and Next presets error only for an imported MobX `observer`, including `mobx.observer(...)`: an inline function, a raw name that does not match, or a raw component that is not exported. A similar wrapper keeps this same split and is not linted.

## Styles

A unit's styles live in `name.module.scss`. Class selectors are camelCase, so the module exports `styles.logoLink`. Stylelint checks this with `selector-class-pattern`.

CSS modules already scope the class to the file. BEM, SMACSS, kebab-case, and snake_case are unused.

`clsx` joins conditional classes. `class-variance-authority` describes variants. Both take classes from the module.

```tsx
import { clsx } from 'clsx';
import { cva } from 'class-variance-authority';

import styles from './comparison.module.scss';

const comparison = cva(styles.root, {
  variants: {
    tone: {
      quiet: styles.quiet,
      loud: styles.loud,
    },
  },
});

export function ComparisonComponent({ tone, open }: ComparisonProps) {
  return <section className={clsx(comparison({ tone }), open && styles.open)} />;
}
```

## Import boundaries

The React and Next presets error on these imports:

- `domain/**`, except `domain/i18n/locale/**`: no `@/components`, `@/components/**`, `@/app`, or `@/app/**`.
- `domain/i18n/locale/**`: `@/components` imports only under `**/t/**`. No `@/app`.
- `components/common/**`: no `@/components/pages` or `@/components/pages/**`.
- `components/**`, except `*.store.ts`, `*.service.ts`, and `*.handlers.ts`: no import whose path ends in `.repository`. Components read stores.

The filename rule errors under `components/` and `domain/` when a file name is off the list above. It does not require a bare `name.ts` when another primary file is present. Until those folders exist, they match no files.

## llms.txt

Commit `public/llms.txt`. Generate it at build time. A static export does not add `app/llms.txt/route.ts`. Link the file with `rel="describedby"`. The generator stays in the product repo.

## From another repo

In the product root `AGENTS.md`:

```md
Follow `node_modules/@gmzcodes/eslint-config/ARCHITECTURE.md`.
```

Product-specific notes stay in that repo's `AGENTS.md`, after this line. Cursor reads the root `AGENTS.md`. It does not open this file inside `node_modules` on its own.
