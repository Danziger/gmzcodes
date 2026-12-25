<h1 align="center">GMZcodes</h1>

<p align="center">
    👨‍💻 Dani Gamez's personal site, shared libraries, and tooling monorepo. Powered by Next.js,  React, SCSS <a href="https://nx.dev">Nx</a> and <a href="https://pnpm.io">pnpm</a>.
</p><p align="center">
    🚀 Check it out at <a href="https://gmzcodes.com">https://gmzcodes.com</a>!
</p>

<br />


<p align="center">
    <a href="https://gmzcodes.com" target="_blank">
        <img src="./apps/gmzcodes/public/og.png" alt="Dani Gámez Franco — personal website" />
    </a>
</p>

<br />

## Quick Sttart

Take a look at `package.json`, the scripts are self-explanatory, but otherwise `pnpm install` and `pnpm dev` work in `90%` of teh cases :D

```bash
pnpm install
pnpm dev          # nx dev gmzcodes
pnpm build        # nx build gmzcodes
pnpm lint         # oxlint, then eslint, then stylelint
pnpm test         # nx run-many -t test
pnpm deploy       # build + gh-pages
```

The project will be accessible at http://localhost:3000/.

Requirements: Node.js ≥ 22, pnpm ≥ 10.30.

<br />


Creating a new lib
------------------

```bash
nx g @nx/js:library my-lib \
  --directory=libs/my-lib \
  --importPath=@gmzcodes/my-lib \
  --bundler=vite \
  --unitTestRunner=vitest \
  --publishable

# Set "private": false in libs/my-lib/package.json
# Add README with install, usage, and publishing steps

nx build my-lib
nx test my-lib
```

Consume within the monorepo:

```json
"@gmzcodes/my-lib": "workspace:*"
```

Optional: add a docs page on the site under `apps/gmzcodes/src/app/(site)/libs/`.

<br />


Publishing to npm
-----------------

Publishable packages live under `libs/*` with `"private": false` and the `@gmzcodes` scope.

```bash
npm login   # @gmzcodes scope

# Dry-run version bump + changelog
nx release --dry-run

# Publish one package
nx release publish --projects=corre

# Publish all changed libs
nx release publish
```

Nx Release uses **independent versioning** per lib (`nx.json` → `release.projectsRelationship: independent`).

- Monorepo consumers: `"@gmzcodes/corre": "workspace:*"` (no publish needed)
- External consumers: `pnpm add @gmzcodes/corre`

Publishable libs: `@gmzcodes/corre`, `@gmzcodes/eslint-config`, `@gmzcodes/styling`.

CI can run `nx release publish` with an `NPM_TOKEN` secret on tag push or manual dispatch.

<br />


Common Nx commands
------------------

```bash
nx graph
nx affected -t build
pnpm lint
nx build corre
nx dev gmzcodes
```

<br />


Some other sites I've built
---------------------------

- **[Stylophone.js](https://danziger.github.io/stylophonejs/)**

  🎹 The classic Stylophone, now in your phone and computer.

- **[Key.js](https://keyjs.dev)**

  ⌨ Press any key to get the JavaScript keyboard event event key, code, which, keyCode and more properties!

- **[Slot.js](https://danziger.github.io/slotjs/)**

  🎰 Circular slot machine mobile-first SPA built with JavaScript, CSS variables and Emojis!

- **[Stars.js](https://danziger.github.io/starsjs/)**

  ✨ Generate a rotating galaxy in a canvas.

- **[Job.js](https://danziger.github.io/jobjs/)**

  💼 Sharable image summaries for your open positions: Share your jobs as an image on LinkedIn and Instagram to get a visibility boost and more applicants!

<br />


Author
------

<img
    src="https://s.gravatar.com/avatar/ff1de7f1a325c8005379a310949f7f23?s=128"
    alt="Dani Gámez Franco"
    align="left" />

Dani Gámez Franco

LinkedIn: https://www.linkedin.com/in/danigamezfranco/

Stack Overflow: https://stackoverflow.com/users/3723993/danziger
