# @gmzcodes/ui

Shared React UI for GMZcodes apps.

## Install

```bash
pnpm add @gmzcodes/ui
```

Peer dependencies: `class-variance-authority`, `clsx`, `react`, `sass`.

## GenericList

`GenericList` renders `data` through `itemComponent`. Each item receives `{ data, index }` and optional `additionalProps`. The item component owns its root element, usually an `li`.

```tsx
import { GenericList, type GenericListItemProps } from '@gmzcodes/ui';

type LinkItem = { href: string; label: string };

function LinkItem({ data }: GenericListItemProps<LinkItem>) {
  return (
    <li>
      <a href={data.href}>{data.label}</a>
    </li>
  );
}

<GenericList
  data={links}
  itemComponent={LinkItem}
  itemKey={(item) => item.href}
/>
```

`data` can be a mutable or readonly array. `rootTag` defaults to `ul`. Pass `ol` for an ordered list. Remaining `ul` props, including `className`, go on the root.

## SimpleFormattedText

`SimpleFormattedText` spaces adjacent `p`, `ul`, `ol`, and `li` blocks. `spacing` is `wide` (16px, default) or `tight` (8px). Remaining `div` props, including `className`, go on the root.

```tsx
import { SimpleFormattedText } from '@gmzcodes/ui';

<SimpleFormattedText>
  <p>First paragraph.</p>
  <p>Second paragraph.</p>
</SimpleFormattedText>
```

## FormattedText

`FormattedText` renders `children`, or `content` as a string, a string array, or an MDX component, then spaces the result with `SimpleFormattedText`. `spacing` matches `SimpleFormattedText`. Remaining `div` props, including `className`, go on the root.

```tsx
import { FormattedText } from '@gmzcodes/ui';

<FormattedText content={['First paragraph.', 'Second paragraph.']} />
```

MDX `content` uses heading ids from the visible text. Override shortcodes with `components`. Helpers: `headingSlug`, `plainText`, `headingsFromMdxSource`, `extractMdxStructure`, `structuresMatch`.

## Link

`Link` renders an internal path through `component`, and an external URL as an `https` anchor. `component` is the routing framework link (`next/link`, TanStack Router, and so on). It defaults to `a`. Absolute schemes such as `https:`, `mailto:`, and protocol-relative URLs are external. Paths and hashes stay internal.

External links open in a new tab with `noopener noreferrer`. Pass `utmSource` to append `utm_source` when the outbound `http(s)` URL does not already have one. `utmMedium` does the same for `utm_medium`. `siteHost` skips those tags on the same site.

```tsx
import NextLink from 'next/link';
import { Link } from '@gmzcodes/ui';

<Link href="/blog" component={NextLink} utmSource="gmzcodes" siteHost="gmzcodes.com">
  Blog
</Link>
<Link href="https://example.com" utmSource="gmzcodes">
  Example
</Link>
```

Bind the router `component`, `utmSource`, `siteHost`, and `siteUrl` once in an app adapter, then import that adapter at call sites. gmzcodes.com does this in `@/components/common/link`. A TanStack app passes its own link and maps `href` to `to` in that adapter. Helpers: `isExternalHref`, `withExternalSource`, `externalRel`.

## PlausibleScript

`PlausibleScript` inserts the current Plausible snippet: the site-specific `pa-….js` tracker, then `plausible.init()`. `scriptId` is the filename stem from Plausible, without `.js`. The tags are plain `<script>` elements, so the same component works in Next.js, Vite, and other React apps.

```tsx
import { PlausibleScript } from '@gmzcodes/ui';

<PlausibleScript scriptId="pa-…" />
```

Copy `scriptId` from Plausible Site settings → Tracking → Site installation.

## ChunkLoadRecovery

`ChunkLoadRecovery` inlines a script that reloads the page once after a stale hashed chunk. That happens when cached HTML still points at assets from a previous deploy. `storageKey` is the `sessionStorage` stamp that blocks a second reload within 15 seconds. `assetPath` defaults to `/_next/static/`. Mount it at the start of the document body as a raw `<script>`.

```tsx
import { ChunkLoadRecovery } from '@gmzcodes/ui';

<ChunkLoadRecovery storageKey="gmzcodes.chunk-reload" />
```

## Worth moving here

Some additional candidates worth moving here:

- `Select` derived from BaseUI, already in danziger.github.io/pocketsynth and gasofa.ad — searchable listbox with a custom option item
- `Modal`, `Dialog`, and `BottomDrawer` from danziger.github.io/pocketsynth and gasofa.ad
- `Tooltip` from danziger.github.io/pocketsynth
- `Tabs` from danziger.github.io/pocketsynth and gasofa.ad
- `BlurredEdges` from danziger.github.io/pocketsynth
