# @gmzcodes/styling

Shared SCSS reset, camelCase utilities, media-query mixins, a hover mixin, a tokens skeleton, and `installFocusActive()`.

The reset hides `:focus` outlines. Call `installFocusActive()` on every page that loads it, then draw rings in the app under `.focusActive :focus`.

## Install

```bash
pnpm add @gmzcodes/styling
# peer dependency
pnpm add -D sass
```

## Usage

Import the reset first, before product globals and CSS modules.

```scss
@use '@gmzcodes/styling/reset';
@use '@gmzcodes/styling/utilities';
@use '@gmzcodes/styling/mixins/media-queries' as mq;
@use '@gmzcodes/styling/mixins/hover' as hover;
@use '@gmzcodes/styling/tokens';
```

`@gmzcodes/styling` forwards the reset and the utilities.

```ts
import { installFocusActive } from '@gmzcodes/styling/focus-active';

const uninstall = installFocusActive();
// later: uninstall();
```

In React, call it from an effect:

```tsx
useEffect(() => installFocusActive(), []);
```

## Reset

The reset sets `box-sizing` on elements and pseudo-elements, `html { overflow-y: scroll; scrollbar-gutter: stable }`, font smoothing, `body { margin: 0; min-height: 100dvh }`, inherited link color, `text-decoration: none`, heading `font-size` and `font-weight` inherit, form `font` and `color` inherit, stripped button chrome, block media, `[hidden]`, and a `prefers-reduced-motion` clamp.

Margin and padding go to `0` on `h1`–`h6`, `ul`, `ol`, `p`, `fieldset`, `dl`, `dd`, and `dt`. Lists lose markers. Fieldsets lose the border.

`:focus { outline: none }` hides the UA ring. The reset does not draw a replacement ring.

Product styles own tokens, fonts, colors, link underline, heading size, body background, and layout.

## Focus rings

`installFocusActive()` adds `focusActive` to `<body>` after Tab, and removes it on Escape, mousedown, or touchstart. Component CSS gates rings on that class:

```scss
/* App CSS, not the shared reset */
.focusActive :focus {
  outline: 2px solid currentcolor;
  outline-offset: 2px;
}
```

```scss
:global(.focusActive) &:focus {
  outline: 2px solid currentcolor;
}
```

Without `installFocusActive()`, keyboard users get no outline, because the reset sets `:focus { outline: none }`.

## Utilities

`.noBreak` keeps the last word of a sentence with the icon that follows it, so the icon does not wrap onto the next line alone.

```html
Read the terms
<span class="noBreak">here <img src="info.svg" alt=""></span>
```

`.visuallyHidden` hides content visually and keeps it available to assistive tech.

```html
<button>
  <span class="visuallyHidden">Close</span>
</button>
```

These classes are global. Component styles still live in `name.module.scss`.

## Mixins

Breakpoints: `xxs` 360px, `xs` 480px, `sm` 600px, `md` 800px, `lg` 1000px, `xl` 1200px.

```scss
@use '@gmzcodes/styling/mixins/media-queries' as mq;

.card {
  padding: 8px;

  @include mq.above(md) {
    padding: 16px;
  }
}
```

`above` is `min-width`. `below` is `max-width` of the breakpoint minus 1px. `between` covers a closed range of named breakpoints.

`hover` wraps styles in `@media (hover: hover) and (pointer: fine)`. Use it for `:hover` rules so a tap cannot leave a sticky hover on a touch device.

```scss
@use '@gmzcodes/styling/mixins/hover' as hover;

.card {
  @include hover.hover {
    &:hover {
      background: #f5f5f5;
    }
  }
}
```

## Tokens

`tokens.scss` is an empty `:root` skeleton. Put product custom properties in the app stylesheet.

## Publishing

This package is published from the GMZcodes monorepo. Inside this monorepo, consumers use `"@gmzcodes/styling": "workspace:*"`.

```bash
# From monorepo root
nx release --projects=styling --dry-run
nx release --projects=styling
nx release publish --projects=styling
```

Requires `npm login` with access to the `@gmzcodes` scope.

## License

UNLICENSED
