# PrismoWerks Home product site

The static product site introduces Home, Together, Küche, Prismo Kids and Prismocade. Open `index.html` in a browser to preview the site, then choose a product or open the interactive sample household (`demo/index.html`). The demo has no live service connections or external trackers.

## Screenshot gallery

| Product | Page | Screenshot |
| --- | --- | --- |
| Home | [Overview](home.html) | [home.png](screenshots/home.png) |
| Together | [Overview](together.html) | [together.png](screenshots/together.png) |
| Küche | [Overview](kuche.html) | [kuche.png](screenshots/kuche.png) |
| Prismo Kids | [Overview](kids.html) | [kids.png](screenshots/kids.png) |
| Prismocade | [Overview](prismocade.html) | [prismocade.png](screenshots/prismocade.png) |

All five images are 1200 × 780 PNG captures of the self-contained product demo. All records are fictional. The Kids treehouse illustration is the original generic room artwork from the Kids source project (`together/prismo_kids/treehouse.webp`); it contains no personalized buddies, child profiles or licensed media. The hotspots in the product preview only change the sample station description; they do not play media, pair a device, or store information.

## Regenerate the screenshots

Use a Chromium-compatible headless executable. From the Home repository root:

```sh
CHROME_BIN=/path/to/chromium docs/scripts/capture-previews.sh
```

The script renders each demo view from its local HTML with isolated temporary browser profiles. Add `CHROME_EXTRA_FLAGS=--no-sandbox` only in an isolated execution environment if required. Review all five captures before sharing them. The fictional-data banner must remain visible; these are product previews, not evidence of a live app's implementation or release status.

The earlier Pepperwick interface tour remains in `screenshots/overview.png` and the Home README gallery. Current five-product site imagery comes from `demo/`.
