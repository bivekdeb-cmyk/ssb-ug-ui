# SSB UG on the Storyblok-driven site

A short guide for the developers wiring `ssb-ug-ui` into the Storyblok-driven site. SSB UG is CSS
only: the site keeps rendering SSX (`@kishanscaler/ssx-ui`) components, and SSB UG restyles them when
the page's `<html>` carries `data-system="ug"`.

## 1. Install

```bash
npm i ssb-ug-ui @kishanscaler/ssx-ui
```

## 2. Import the CSS, in this order

```tsx
import '@kishanscaler/ssx-ui/styles.css'; // 1. SSX
import 'ssb-ug-ui/fonts.css';             // 2. Source Serif 4 (skip if you self-host it)
import 'ssb-ug-ui/ug.css';                // 3. SSB UG
```

SSB UG must load after SSX. Every SSB UG rule is scoped to `[data-system="ug"]`, so loading it
site-wide doesn't change pages that don't switch it on.

## 3. Page-level Theme field to `<html>` attributes

Add a field to the page content type, for example **Theme** with the options **UG Dark** and
**UG Light** (the values below, `ug-dark` / `ug-light`, are examples; use whatever the schema
stores). The root layout reads it and sets the attributes on `<html>`, on the server:

```tsx
// app/[[...slug]]/layout.tsx: the root layout, so it can read the page's story
import { getStory } from '@/lib/storyblok'; // the site's existing story fetch

export default async function RootLayout({ children, params }) {
  const { slug } = await params;
  const story = await getStory(slug);
  const ug = { 'ug-dark': 'dark', 'ug-light': 'light' }[story?.content?.theme];
  return (
    <html lang="en" data-brand="ssb" data-theme={ug ?? 'light'} data-system={ug ? 'ug' : undefined}>
      <body>{children}</body>
    </html>
  );
}
```

(`'light'` stands in for whatever theme the site's non-UG pages use today.)

The attributes always go on `<html>`, never on a section or page wrapper: SSX's menus, dialogs and
toasts render in portals at the end of `<body>` and only pick up the theme from `<html>`.

## 4. Section option: green band / dark section

Give the section blok one option whose label depends on the page's theme:

| Page theme | Option label   | Markup on the section                                 |
| ---------- | -------------- | ----------------------------------------------------- |
| UG Dark    | Green band     | `<section data-band="green">`                         |
| UG Light   | Dark section   | `<section data-brand="ssb" data-theme="dark">`        |

The UG Light dark section is a standard SSX dark island; SSB UG's selectors keep it on UG Dark.
Don't nest a dark section inside a green band (or the other way round): they are siblings at
section level.

## 5. Check after integrating

- [ ] On a UG Dark page and a UG Light page, open a menu, a dialog and a toast: each renders in the
      page's theme, not SSX's default.
- [ ] Switch a page's Theme in Storyblok and reload: the page and its portals (menus, dialogs,
      toasts) all follow the new theme.
- [ ] No flash of unthemed content: view the page source and confirm `data-system`, `data-theme` and
      `data-brand` are on `<html>` in the server-rendered HTML.
- [ ] Green bands (UG Dark) and dark sections (UG Light) render as expected.
- [ ] Titles, the hero and figures are in Source Serif 4 (check the Network tab or computed font).
- [ ] A page without the Theme field set looks exactly as it did before SSB UG was installed.
