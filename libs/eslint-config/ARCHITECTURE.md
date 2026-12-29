# Architecture

Shared layout for Next.js and Vite + React apps. It says where code lives, which way dependencies point, and how a screen, a store, and a route fit together. The React and Next ESLint presets check the rules in this file. The plain TypeScript preset does not.

Code depends downward. [Feature-Sliced Design](https://feature-sliced.design/docs/reference/layers) is the source of that direction. Its longer list (`widgets`, `features`, `entities`) is not part of this layout.

## Layers

- `app/` — thin routes. Next.js uses `app/**/page.tsx`. A Vite app uses a code-defined route module.
- `components/pages/` — screen composition. `components/common` does not import it.
- `components/common/` and `components/shell/` — shared UI, with no business rules.
- `domain/` — business logic. It does not import `components/` or `app/`. The exception is `domain/i18n/locale`, which may import `@/components/**/t/**`.

`t/` next to a unit holds that unit's translations (`t/*.t.ts`). Any i18n library can fill those files.

`components/` next to a unit holds that unit's subcomponents. Each subcomponent is its own unit under `components/`.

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

A nested `components/` directory holds unit directories. Files do not sit directly in it.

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

A unit with subcomponents:

```text
sidebar/
  sidebar.component.tsx
  sidebar.types.ts
  sidebar.module.scss
  components/
    notch/
      notch.component.tsx
    avatar/
      avatar.component.tsx
    nav-row/
      nav-row.component.tsx
```

`sidebar.component.tsx` imports those subcomponents. Another unit imports `sidebar`, not `sidebar/components/notch`.

A public part keeps the parent name. `modal.component.tsx` exports the compound object. Another unit writes `<Modal.Header>`. It does not import `Header`.

```text
modal/
  modal.component.tsx
  components/
    root/
      root.component.tsx
    header/
      header.component.tsx
    body/
      body.component.tsx
    footer/
      footer.component.tsx
```

```tsx
import { Body } from './components/body/body.component';
import { Footer } from './components/footer/footer.component';
import { Header } from './components/header/header.component';
import { Root } from './components/root/root.component';

export const Modal = {
  Root,
  Header,
  Body,
  Footer,
};
```

```tsx
<Modal.Root>
  <Modal.Header />
  <Modal.Body />
  <Modal.Footer />
</Modal.Root>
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

## Named types

An object type is a name in `name.types.ts`. This covers the whole app: props, page props, a hook result, and a store argument.

The React and Next presets error on an inline object type in a signature, a field, a generic, an assertion, or `satisfies`. `layout/no-inline-type` is the rule. A value such as `{ title: pageTitle }` is not a type. The plain TypeScript preset does not include the rule.

A boolean field on a type whose name ends in `Props` starts with `is`, `are`, `has`, `can`, `should`, or `did`, then an uppercase letter. `layout/boolean-prefix` is the rule. `isOpen`, `hasMenu`, `canSubmit`, `shouldSkip`, and `didLoad` pass. `menu` and `issue` do not.

`type QuotePageProps = { quoteId: string }` is the definition, so it is allowed. A nested object inside that alias is not.

```ts
function Page({ quoteId }: { quoteId: string }) {}
interface Bag { meta: { title: string } }
```

A nested store's constructor arguments are `{Class}Stores`, `{Class}Ctx`, and `{Class}Ops`. `QuotesStore` uses `QuotesStoreStores`, `QuotesStoreCtx`, and `QuotesStoreOps`.

`domain/root/root.types.ts` exports the constructor shape. `TStores` and `TContext` are chosen per class. They do not have to match across stores.

```ts
export type StoreClass<TStore, TStores, TContext, TOptions = undefined> = new (
  stores: TStores,
  context: TContext,
  options: TOptions,
) => TStore;
```

## Store, service, repository, routes, and handlers

This file owns the shape. MobX is the example. Valtio, Jotai, React Router, and other combinations keep the same split: a root store, a router store, classes injected into the root, named `Stores`, `Ctx`, and `Ops` subsets passed down, a type-only back-reference, location copied into the router store's own fields, route data pushed in from the route, and navigation going out through the router store. The product `ARCHITECTURE.md` only records a departure. The API transport, the database, and the task runner stay in that product file.

- **Store.** In the frontend repo, `domain/session/session.store.ts` holds the session when more than one component reads it. `components/pages/session/session.page.tsx` reads that store. The store calls `domain/session/session.repository.ts`. A screen with no shared state has no store.
- **Service.** In the backend repo, `session.service.ts` signs in and signs out. It calls `session.repository.ts`. It does not import the database client or `fetch`.
- **Repository.** `session.repository.ts` is the only file that imports the transport. In the frontend repo, `domain/session/session.repository.ts` calls the API client. In the backend repo the file loads and saves the session row through the database client, a Supabase client, or `fetch`. When load and save is the whole job, the unit has `session.repository.ts` and no `session.service.ts`. A project with no API has no repository.
- **Schemas.** In the backend repo, `session.schemas.ts` describes the input and the output. `session.handlers.ts` and `session.routes.ts` use those schemas.
- **Routes.** In the backend repo, `session.routes.ts` lists each procedure and points it at `session.handlers.ts`. In the frontend repo, `app/session/page.tsx` renders `components/pages/session/session.page.tsx`.
- **Handlers.** In the backend repo, `session.handlers.ts` is the function a route runs. It checks `session.schemas.ts` and calls `session.service.ts`.
- **Task runner.** This package does not choose Nx or Turborepo.

Stores, services, and handlers take collaborators in the constructor. They do not construct the repository, the API client, the database client, or the framework router. Whoever constructs the service is the backend composition root.

A nested store's constructor is `(stores, context, options)`. `stores` lists only the other store instances that class uses. `context` lists only the services it uses. `options` lists only its own options. The root passes an object literal for each. It does not pass `this`. An object literal makes TypeScript reject extra keys. A shared context variable may carry extra fields, which is what makes one bucket legal. An app may instead give each store its own context type. Both satisfy `StoreClass`. The framework router is not in `Ctx`. It does not exist until after the root exists.

`RootStore` is the frontend composition root. Its constructor receives the store classes, the context, and the options. It does not receive store instances. It constructs `routerStore` first, then the stores that need it, passing only the subset each type names.

That is the inversion of responsibilities. The route owns the URL. The store owns domain state. The composition root owns construction. The store does not parse the URL, and the route does not hold domain state.

A test constructs `QuotesStore` with a fake `QuotesStoreStores` and a fake `QuotesStoreCtx`. It does not build the rest of the graph, mount a router, open a network, or mock a module. A test can also pass `QuotesStore: FakeQuotesStore` in the class map. Domain stays free of Next, TanStack, `fetch`, and the database client. The one exception is the type-only router import below, which the compiler erases. The same store can be reused with another router or another transport.

The usual MobX line is `makeAutoObservable(this, {}, { autoBind: true })`. The root excludes nested stores so it does not deep-observe through them into the framework router. `RouterStore` excludes the framework router the same way.

## Root store and the router

```text
domain/root/
  root.store.ts          receives store classes, constructs instances, forwards the framework router
  root.types.ts          StoreClass, RootStoreClasses, RootStoreCtx, RootStoreOps
  root.hooks.ts          useRootStore()

domain/router/
  router.store.ts        the only store that holds the framework router
  router.types.ts        RouterStoreStores, RouterStoreCtx, RouterStoreOps, RouterStoreSearch, RouterStoreLocation, RouterStoreResolved
  router.hooks.ts        useRouterStore()

domain/quotes/
  quotes.store.ts        constructor(stores: QuotesStoreStores, context: QuotesStoreCtx, options?: QuotesStoreOps)
  quotes.types.ts        those three types

app/router.tsx           Vite route module. Imports RootStore. The store does not import this file at runtime.
```

`quotes.store.ts` type-imports `RouterStore` only to name `QuotesStoreStores`. The runtime import points from `main` to the classes, and from the route module to `RootStore`. `root.store.ts` type-imports the nested classes for its field types. It does not value-import them.

The framework router is not a `RootStore` constructor argument. `createAppRouter(store)` needs the store first, and the store is the context payload, so it cannot look the router up. `main` constructs the store, then the router, then calls `store.attachRouter(router)`. `RootStore` forwards that into `routerStore`. Nested stores never see `AppRouter`. They call `this.stores.routerStore.openQuote(id)`. A nested constructor must not navigate, because attach has not run yet.

```ts
export interface RootStoreClasses {
  RouterStore: StoreClass<RouterStore, RouterStoreStores, RouterStoreCtx, RouterStoreOps>;
  QuotesStore: StoreClass<QuotesStore, QuotesStoreStores, QuotesStoreCtx, QuotesStoreOps>;
}

export class RootStore {
  routerStore: RouterStore;
  quotesStore: QuotesStore;

  constructor(
    classes: RootStoreClasses,
    context: RootStoreCtx,
    options: RootStoreOps,
  ) {
    this.routerStore = new classes.RouterStore({}, context.router, options.router);
    this.quotesStore = new classes.QuotesStore(
      { routerStore: this.routerStore },
      context.quotes,
      options.quotes,
    );
    makeAutoObservable(this, { routerStore: false, quotesStore: false }, { autoBind: true });
  }

  attachRouter(router: AppRouter) {
    this.routerStore.attach(router);
  }
}
```

`RootStoreCtx` is either one shared bucket passed through, or per-store slices (`context.router`, `context.quotes`). The example shows slices. A shared bucket uses the same `StoreClass` and passes that bucket where the store's `Ctx` type accepts it. `RootStoreOps` holds each store's ops (`options.quotes` is `QuotesStoreOps`). An empty store bag is `export interface RouterStoreStores {}`, not `type RouterStoreStores = {}`.

```ts
export interface QuotesStoreStores {
  routerStore: RouterStore;
}

export interface QuotesStoreCtx {
  api: ApiClient;
}

export interface QuotesStoreOps {
  processMs: number;
}

export interface QuoteFile {
  name: string;
}

export class QuotesStore {
  constructor(
    private stores: QuotesStoreStores,
    private context: QuotesStoreCtx,
    options?: QuotesStoreOps,
  ) {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  addFiles(files: readonly QuoteFile[]) {
    void this.stores.routerStore.openQuote(id);
  }
}
```

Screens read stores through `useRootStore()` and `useRouterStore()`. Components do not call the framework `useRouter`, and they do not read `router.state`.

### TanStack Router

Wire it in two steps in `main.tsx`. `createRouter` does not load routes during construction, so attaching before `RouterProvider` renders is early enough. `openQuote` is a no-op until that attach runs.

```tsx
const store = new RootStore(
  { RouterStore, QuotesStore },
  context,
  options,
);
const router = createAppRouter(store);
store.attachRouter(router);
```

The route module imports the store, types the context, and exports the router type.

```tsx
export interface RouterContext {
  store: RootStore;
}

export function createAppRouter(store: RootStore) {
  return createRouter({
    routeTree,
    context: { store },
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;
```

`router.store.ts` type-imports `AppRouter` so it does not import `app/router.tsx` at runtime. The value import points from the route module into domain, and the type import is erased. `RouterStoreSearch` names the parsed search type.

```ts
import { makeAutoObservable } from 'mobx';
import type { AppRouter } from '@/app/router';

export class RouterStore {
  router: AppRouter | null = null;
  pathname = '/';
  search: RouterStoreSearch | null = null;

  constructor(
    _stores: RouterStoreStores,
    _context: RouterStoreCtx,
    _options: RouterStoreOps,
  ) {
    makeAutoObservable(this, { router: false }, { autoBind: true });
  }

  attach(router: AppRouter) {
    this.router = router;
    this.handleResolved({ toLocation: router.state.location });
    router.subscribe('onResolved', this.handleResolved);
  }

  handleResolved(event: RouterStoreResolved) {
    this.pathname = event.toLocation.pathname;
    this.search = event.toLocation.search;
  }

  openQuote(quoteId: string) {
    return this.router?.navigate({ to: '/quotes/$quoteId', params: { quoteId } });
  }
}
```

`RouterStoreResolved` and `RouterStoreLocation` live in `router.types.ts`. `toLocation` carries `pathname` and `search`.

`makeAutoObservable(this, { router: false }, { autoBind: true })` keeps the framework router off the observable graph and binds actions. `subscribe` gets `this.handleResolved`. That method is already an action, so the assignments do not sit in `runInAction`. A local function would still need `runInAction`.

`onResolved` receives the committed navigation. `pathname` and `search` come from `event.toLocation`, not from `router.state`. `search` is already the parsed value from the route's `validateSearch`. The store does not parse it again. `subscribe` does not replay the current location, so `attach` calls `handleResolved` once with `router.state.location` as `toLocation`. Later updates come only from the event.

`router.state` is not a MobX observable. A computed that reads `this.router.state.location` does not update after navigation.

Path params are on `router.state.matches`, not on `location`. The store does not watch `matches`. Data that should follow the URL is pushed in from the route, which is where validation and typed params already live.

```ts
beforeLoad: ({ context, params }) => {
  context.store.quotesStore.select(params.quoteId);
},
```

The back-reference is the other direction: a store action that needs to change the URL, such as `QuotesStore.addFiles` calling `this.stores.routerStore.openQuote` after a file is added.

```ts
export function useRootStore(): RootStore {
  return useRouteContext({ from: '__root__' }).store;
}

export function useRouterStore(): RouterStore {
  return useRootStore().routerStore;
}
```

### Next.js

There is no `createRouter(store)`, and `next/navigation` only exists inside the tree. A client provider holds one `RootStore` and passes the same class map, context, and options. Server pages do not read the store. They pass params into a client page, which pushes them in. That is the `beforeLoad` direction.

`usePathname`, `useSearchParams`, and `useRouter` are called only from a client bridge. `useSearchParams` sits under `Suspense` so the rest of the layout does not bail out to client rendering. The Next router has no `state.location` and no `onResolved`. The bridge calls the same `handleResolved` action with a `RouterStoreResolved` built from those hooks. Those hook values are React state. A computed that closed over them would not be a MobX subscription.

The bridge builds a small handle. Name it `RouterStoreHandle` in `router.types.ts`. `RouterStore` still excludes that handle from the observable graph. Search is a plain object copied from `URLSearchParams`. The page, or a schema the page calls, validates it. That is `validateSearch` for this router.

```tsx
'use client';

export function ProvidersComponent({ children }: ProvidersProps) {
  const [store] = useState(() => new RootStore(classes, context, options));

  return (
    <RootStoreContext.Provider value={store}>
      <Suspense fallback={null}>
        <RouterSync />
      </Suspense>
      {children}
    </RootStoreContext.Provider>
  );
}

export function RouterSyncComponent() {
  const store = useRootStore();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  useLayoutEffect(() => {
    store.attachRouter({
      pathname,
      search: Object.fromEntries(searchParams.entries()),
      push: (href: string) => router.push(href),
    });
  }, [store, pathname, searchParams, router]);
}

export const RouterSync = observer(RouterSyncComponent);
```

`attach` assigns that handle and calls `handleResolved` with the bridge location. `openQuote` calls `this.router?.push(`/quotes/${quoteId}`)`.

The React context and the hooks live in `domain/root/root.hooks.ts` and `domain/router/router.hooks.ts`. The provider imports them. `ProvidersProps` lives in the provider unit's `name.types.ts`.

```tsx
export function useRootStore(): RootStore {
  const store = useContext(RootStoreContext);
  if (!store) throw new Error('RootStore missing');
  return store;
}

export function useRouterStore(): RouterStore {
  return useRootStore().routerStore;
}
```

On Next 16, `params` is a promise. The client page calls `select`. It does not read the id out of the router store. `PageProps` and `QuotePageProps` are named types.

```tsx
export default async function Page({ params }: PageProps) {
  const { quoteId } = await params;
  return <QuotePage quoteId={quoteId} />;
}
```

```tsx
export function QuotePageComponent({ quoteId }: QuotePageProps) {
  const quotesStore = useRootStore().quotesStore;

  useLayoutEffect(() => {
    quotesStore.select(quoteId);
  }, [quotesStore, quoteId]);

  return null;
}

export const QuotePage = observer(QuotePageComponent);
```

## Components

A `name.component.tsx` or `name.page.tsx` file defines one component. Extra pieces live as units under that unit's `components/` directory. The React and Next presets error on a second component in the same file.

The parent file may assemble those pieces into one compound export, `export const Modal = { Root, Header, Body, Footer }`. Another unit imports `Modal` and writes `<Modal.Root>` and `<Modal.Header>`. The React and Next presets error when a file re-exports a nested subcomponent on its own.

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

CSS custom properties are camelCase as well (`--logoLink`). Stylelint checks this with `custom-property-pattern`.

CSS modules already scope the class to the file. BEM, SMACSS, kebab-case, and snake_case are unused.

The app imports the shared reset once at the root, from `@gmzcodes/styling/reset`. Call `installFocusActive()` from `@gmzcodes/styling/focus-active` on every page that loads that reset. Component styles stay in modules. `.noBreak`, `.visuallyHidden`, and `.focusActive` are the global-class exceptions.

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
  return <section className={clsx(comparison({ tone }), { [styles.open]: open })} />;
}
```

## Import boundaries

The React and Next presets error on these imports:

- `domain/**`, except `domain/i18n/locale/**`: no `@/components`, `@/components/**`, `@/app`, or `@/app/**`. A type-only import of `@/app` is allowed. The only intended use is `import type { AppRouter } from '@/app/router'` in `router.store.ts`. A value import of `app/` still errors.
- `domain/i18n/locale/**`: `@/components` imports only under `**/t/**`. A type-only import of `@/app` is allowed. A value import of `app/` still errors.
- `components/common/**`: no `@/components/pages` or `@/components/pages/**`.
- `components/**`, except `*.store.ts`, `*.service.ts`, and `*.handlers.ts`: no import whose path ends in `.repository`. Components read stores.
- A unit's nested `components/**` is imported only from that unit. Another unit imports the parent, not a subcomponent.
- A public subcomponent stays on the parent compound export. Another unit writes `<Modal.Header>`. It does not import `Header`, and the parent does not re-export `Header`.

The filename rule errors under `components/` and `domain/` when a file name is off the list above. It does not require a bare `name.ts` when another primary file is present. A unit nested under another unit lives in that unit's `components/` directory. Until those folders exist, they match no files.

## Viewport

The viewport meta tag sets `interactive-widget=resizes-content`. A virtual keyboard then resizes the layout viewport, so the page layout uses the remaining space. [MDN documents the directive](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport#interactive-widget).

Next.js exports it from the root layout:

```ts
import type { Viewport } from 'next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
};
```

A Vite app writes the same directives in `index.html`:

```html
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, interactive-widget=resizes-content"
/>
```

## llms.txt

Commit `public/llms.txt`. Generate it at build time. A static export does not add `app/llms.txt/route.ts`. Link the file with `rel="describedby"`. The generator stays in the product repo.

## From another repo

In the product root `AGENTS.md`:

```md
Follow `node_modules/@gmzcodes/eslint-config/ARCHITECTURE.md`.
```

Product-specific notes stay in that repo's `AGENTS.md`, after this line. Cursor reads the root `AGENTS.md`. It does not open this file inside `node_modules` on its own.
