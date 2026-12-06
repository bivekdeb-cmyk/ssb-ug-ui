# Announcement bar (SSB UG)

The strip above the navbar (deadlines, intake announcements). Use SSX's components, not custom markup.

```tsx
import { Banner, BannerCountdown } from '@kishanscaler/ssx-ui';

<div className="announcement" /* no data-brand / data-theme: the bar takes the page's theme */>
  <Banner tone="brand" appearance="solid" shine message="Early bird applications close on 20 Dec">
    <BannerCountdown to="2026-12-20T23:59:00+05:30" label="20 Dec, 11:59 PM IST" />
  </Banner>
</div>
```

| | UG Dark | UG Light |
|-|-|-|
| Ground | `surface.brand.solid` #EDEAE0 | #08130D |
| Ink | `content.onBrandSolid` #08130D | #FBFAF6 |

- One centred line: message 14px / 500 (12px on phones, with a shorter message), countdown figures 500 in the
  same ink, units 11px caps at 70%.
- Height 44px desktop, 36px phones (8px / 6px block padding). Sticky at the top of the page, above the navbar.
- Do not wrap the bar in a light island (`data-brand="ssb" data-theme="light"`): that pulls in SSB's light green
  (#068852) and breaks the theme. Do not hard-code colours: the brand-solid tokens are the bar's colours.
- Why cream on UG Dark: brand-solid is the system's highest-emphasis pair and the primary button's colours, so the
  bar and "Apply now" read as one brand action; green on green-black has too little separation from the forest
  ground.
