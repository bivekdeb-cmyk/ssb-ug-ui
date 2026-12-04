# The SSB UG Storybook

The live Storybook is a copy of the SSX staging Storybook (every page and component) with **SSB UG added to
the Brand menu: SST / SSB / SSB UG**. It opens on Brand SSB UG · Theme Dark; switch Theme for UG Light, and Brand
to SST or SSB to see exactly what staging shows.

Stories still receive brand "ssb" (their photo, logo and nav lookups expect sst or ssb): one translator, where
Storybook builds each story's settings, turns Brand "SSB UG" into brand "ssb" plus the UG system. What the preview
reports back to the toolbar stays "SSB UG", so the menu keeps showing it.

Only three of staging's files change (the preview bundle: the Brand menu, the defaults, the translator and
the two reports back to the toolbar; `iframe.html` with the switch; `index.html`'s title), plus `ug/ug.css` and `ug/fonts.css` from this package's `dist/`.

Rebuild it (after `npm run build`, and whenever staging changes):

```bash
node storybook/mirror-staging.mjs https://ssx-ui-staging.vercel.app /tmp/ug-storybook
node storybook/add-ug.mjs /tmp/ug-storybook .
```

Then publish `/tmp/ug-storybook` to the `gh-pages` branch.
