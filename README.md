# ssb-ug-ui

SSB UG is the design system for the Scaler School of Business UG pages. It is a theme layer on top
of the SSX design system ([`@kishanscaler/ssx-ui`](https://www.npmjs.com/package/@kishanscaler/ssx-ui)):
sites keep using SSX's React components, and SSB UG adds its own themes and styling as CSS that loads
after SSX's.

- Live Storybook: https://bivekdeb-cmyk.github.io/ssb-ug-ui/ (SSB UG is in the Brand menu next to SST and SSB; it opens on SSB UG · Dark, switch Theme for UG Light)
- Repository: https://github.com/bivekdeb-cmyk/ssb-ug-ui

## What it is, and what it isn't

- **It is** two themes (UG Dark and UG Light), a type scale by role and component styling, shipped
  as one CSS file plus design tokens.
- **It isn't** a fork of SSX and has no components of its own. SSX stays the component library; use
  its components, props and docs as usual. Nothing in this package applies until a page switches it
  on (every selector is scoped to `[data-system="ug"]`).

## Install

```bash
npm i ssb-ug-ui @kishanscaler/ssx-ui
```

`@kishanscaler/ssx-ui` is a peer dependency (`^0.8.0`).

## Usage

Import order matters: SSX's styles first, then SSB UG's fonts, then SSB UG.

```css
@import '@kishanscaler/ssx-ui/styles.css';
@import 'ssb-ug-ui/fonts.css';
@import 'ssb-ug-ui/ug.css';
```

Then switch it on at the page root:

```html
<html data-brand="ssb" data-theme="dark" data-system="ug">   <!-- or data-theme="light" -->
```

### Next.js

Import the three stylesheets in the root layout, in that order, and put the attributes on `<html>`:

```tsx
// app/layout.tsx
import '@kishanscaler/ssx-ui/styles.css';
import 'ssb-ug-ui/fonts.css';
import 'ssb-ug-ui/ug.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-brand="ssb" data-theme="dark" data-system="ug">
      <body>{children}</body>
    </html>
  );
}
```

If the site self-hosts fonts (for example with `next/font`), skip `ssb-ug-ui/fonts.css` and load
Source Serif 4 yourself.

### Storyblok-driven site

- Load the stylesheets in the same order as above.
- Add a page-level field **Theme** with two options, **UG Dark** and **UG Light**. The root layout
  reads it and sets the `<html>` attributes (`data-theme="dark"` or `data-theme="light"`, with
  `data-brand="ssb"` and `data-system="ug"`). Set them on the server so the first paint is already
  themed.
- Add a section blok option: **Green band** on UG Dark pages, **Dark section** on UG Light pages
  (see the markup below).

Step-by-step notes for the Storyblok developers: [`docs/STORYBLOK.md`](docs/STORYBLOK.md).

## The two themes

**UG Dark** is the reviewed "V4" page's forest-green dark look, matched exactly. A green band inside
it:

```html
<section data-band="green">...</section>
```

**UG Light** is a warm light companion. It follows SSX's light structure with a warm ground and
forest ink. A dramatic section inside it is a standard SSX dark island, which SSB UG's selectors keep
on UG Dark:

```html
<section data-brand="ssb" data-theme="dark">...</section>
```

## Rules

- **Always on `<html>`.** Never put `data-system="ug"` (or the theme) on a section wrapper. SSX's
  menus, dialogs and toasts render in portals at the end of `<body>`, outside any wrapper, and would
  lose the theme.
- **Don't nest a dark island inside a green band.** Bands and islands are siblings at section level.

## Design decisions

- **Dark: V4 parity.** UG Dark reproduces the reviewed V4 page.
- **Light: SSX's structure, warmer.** UG Light keeps SSX's light structure, with a warm ground and
  forest ink.
- **Serif by role.** Source Serif 4 is used for titles, the hero and figures; everything else stays
  on SSX's Plus Jakarta Sans and JetBrains Mono.
- **Buttons use V4's 13px label.**
- **No weight above 500.**

## What's in the package

- `dist/ug.css`: the generated stylesheet (both themes' tokens, type, component styling).
- `dist/fonts.css`: the Source Serif 4 import.
- `tokens/`: the design tokens in DTCG format, for tools that read tokens rather than CSS
  (`ssb-ug-ui/tokens/*`).

`dist/` is committed, so the package can also be installed straight from the git repository.

## Development

```bash
npm run build   # src/styles/*.css -> dist/ug.css and dist/fonts.css
npm run check   # every selector scoped to [data-system="ug"], no !important, balanced braces
```

`dist/ug.css` is built from `src/styles/` in this order: `tokens-dark.css`, `tokens-light.css`,
`type.css`, `components.css`. Edit those, never `dist/`.

## Versioning

Semver. The peer range on `@kishanscaler/ssx-ui` follows the SSX minor this release was checked
against. On each new SSX minor, re-check both themes (components, portals, dark islands) before
widening the range, and release a new version if anything changed.

See [`CHANGELOG.md`](CHANGELOG.md).
