# Changelog

All notable changes to this package are recorded here. The project follows
[Semantic Versioning](https://semver.org/).

## 0.2.0

Matched to the reviewed V4 page on phones (audited at 390px and 1440px, 6 Dec 2026) and to the forest UG page
(`/forest` on the site).

- **Phone type scale** (`< 672px`): hero 26px, section titles 24px, card titles 17px, body, leads and sub-lines
  12px, eyebrows 11px, figures 24px. Desktop unchanged (56 / 44 / 18 / 18 / 15 / 12).
- **Buttons on phones**: 13px label, 40px tall (was 14px).
- **Announcement bar**: SSX Banner (brand, solid) + BannerCountdown in the page's own theme; UG Dark draws it in
  the brand-solid pair (cream #EDEAE0, forest ink #08130D), no light island and no hard-coded green. Spec in
  `components.css` and `docs/ANNOUNCEMENT-BAR.md`.
- **SSB logo**: the team's `ssb-logo-v4.svg` (white with the green #20A164 mark) in place of SSX's single-ink logo.

## 0.1.0

Initial release, on top of `@kishanscaler/ssx-ui` `^0.8.0`.

- **UG Dark**: the reviewed V4 page's forest-green dark theme, with green bands
  (`<section data-band="green">`).
- **UG Light**: a warm light companion following SSX's light structure; dramatic sections use a
  standard SSX dark island, kept on UG Dark.
- **Type by role**: Source Serif 4 for titles, the hero and figures, alongside SSX's Plus Jakarta
  Sans and JetBrains Mono; no weight above 500.
- **Component styling** for SSX components under both themes, including V4's 13px button label.
- Design tokens in DTCG format under `tokens/`.
