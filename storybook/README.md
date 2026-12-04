# The SSB UG Storybook

The live Storybook is a copy of the SSX staging Storybook (every page and component) with one toolbar item
added, **System: SSX / SSB UG**. It opens on Brand SSB · Theme Dark · System SSB UG. Switch Theme for UG Light;
switch System to SSX to see exactly what staging shows.

Only three of staging's files change (the toolbar line in the preview bundle, `iframe.html` with the switch,
`index.html`'s title), plus `ug/ug.css` and `ug/fonts.css` from this package's `dist/`.

Rebuild it (after `npm run build`, and whenever staging changes):

```bash
node storybook/mirror-staging.mjs https://ssx-ui-staging.vercel.app /tmp/ug-storybook
node storybook/add-ug.mjs /tmp/ug-storybook .
```

Then publish `/tmp/ug-storybook` to the `gh-pages` branch.
