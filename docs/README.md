# PrismoWerks Home product site

The static product site introduces Home, Together, Küche, Prismo Kids, Prismocade and Dollar Bills. Open `index.html` in a browser to preview the site, then choose a product or open the interactive sample household (`demo/index.html`). The demo has no live service connections or external trackers.

## Screenshot gallery

| Product | Page | Screenshot |
| --- | --- | --- |
| Home | [Overview](home.html) | [home.png](screenshots/home.png) |
| Together | [Overview](together.html) | [together.png](screenshots/together.png) |
| Küche | [Overview](kuche.html) | [kuche.png](screenshots/kuche.png) |
| Prismo Kids | [Overview](kids.html) | [kids.png](screenshots/kids.png) |
| Prismocade | [Overview](prismocade.html) | [prismocade.png](screenshots/prismocade.png) |
| Dollar Bills | [Overview](dollar-bills.html) | [dollar-bills.png](screenshots/dollar-bills.png) |

All six images are 1200 × 780 PNG captures of the self-contained product demo. All records are fictional. The Kids treehouse illustration is the original generic room artwork from the Kids source project (`together/prismo_kids/treehouse.webp`); it contains no personalized buddies, child profiles or licensed media. The hotspots in the product preview only change the sample station description; they do not play media, pair a device, or store information.

## Robot Adventure 3D

The Robot Adventure tour uses unmodified browser screenshots from a standalone game session with a fresh profile, no network access and no household records. The parts sequence starts on the workbench. The workshop, neighborhood and sailing images show the customization screen and the built-in neighborhood and sailing practice scenes. These are product illustrations outside the automated registry. Only the images ship with the tour. The game, account access and shared saves stay in Kids.

## Regenerate the screenshots

Use a Chromium-compatible headless executable. From the Home repository root:

```sh
CHROME_BIN=/path/to/chromium docs/scripts/capture-previews.sh
```

The script renders each demo view from its local HTML with isolated temporary browser profiles. Add `CHROME_EXTRA_FLAGS=--no-sandbox` only in an isolated execution environment if required. Review all six captures before sharing them. The fictional-data banner must remain visible; these are product previews, not evidence of a live app's implementation or release status.

The earlier Pepperwick interface tour remains in `screenshots/overview.png` and the Home README gallery. The interactive demo and its six illustrative captures are separate from the reviewed running-app gallery.

<!-- verified-gallery:start -->
| Product | View | Build | Capture |
| --- | --- | --- | --- |
| Prismo Home | desktop-today | 0a4edce | [PNG](screenshots/verified/home/desktop-today-933c8bbcd098a761.png) |
| Prismo Home | growth-dashboard | 0a4edce | [PNG](screenshots/verified/home/growth-dashboard-f4eb4581fbf31cfc.png) |
| Prismo Home | growth-import-review | 0a4edce | [PNG](screenshots/verified/home/growth-import-review-4eaf420f1a7c1d51.png) |
| Prismo Kids | adulting-autumn | 07f29d0 | [PNG](screenshots/verified/kids/adulting-autumn-1ddd1df6f3ec9515.png) |
| Prismo Kids | adulting-dashboard | 07f29d0 | [PNG](screenshots/verified/kids/adulting-dashboard-343bcedb522dc09e.png) |
| Prismo Kids | adulting-planning | 07f29d0 | [PNG](screenshots/verified/kids/adulting-planning-8d79ba33bd864e82.png) |
| Prismo Kids | adulting-summer | 07f29d0 | [PNG](screenshots/verified/kids/adulting-summer-98114c657e301f1c.png) |
| Prismo Kids | adulting-transition | 07f29d0 | [PNG](screenshots/verified/kids/adulting-transition-b7755d95c38762c9.png) |
| Prismo Kids | teens-dashboard | 07f29d0 | [PNG](screenshots/verified/kids/teens-dashboard-fd68cf207d9dd6d4.png) |
| Prismo Kids | teens-planning | 07f29d0 | [PNG](screenshots/verified/kids/teens-planning-2959af689344455d.png) |
| Prismo Kids | teens-spring | 07f29d0 | [PNG](screenshots/verified/kids/teens-spring-cc8e3af2fdd34ee5.png) |
| Prismo Kids | treehouse | 4f01086 | [PNG](screenshots/verified/kids/treehouse-d7c2f58e66664199.png) |
| Prismo Küche | meal-planner | 7d6540c | [PNG](screenshots/verified/kuche/meal-planner-8653ce9108868f78.png) |
| Prismocade | arcade-floor | 4ad7c0b | [PNG](screenshots/verified/prismocade/arcade-floor-3e529a3ba2ff5fe1.png) |
| Prismo Together | calendar | dc25a8e | [PNG](screenshots/verified/together/calendar-c77a48cd61713541.png) |
<!-- verified-gallery:end -->

## Verified capture publishing

The registry at [screenshots/registry.json](screenshots/registry.json) is the authority for verified gallery screenshots, build provenance and feature status. Existing illustrative demo screenshots remain labeled as previews. The registry generates selected product views with customer-friendly captions, [product README fragments](product-readmes/), this README and the repository README.

Private development workflows capture immutable tested source on an isolated, fictional-data profile. Only reviewed PNG pixels and a strict manifest can enter the public staging branch. The central repository-dispatch workflow verifies checksums, rejects older builds, accumulates concurrent product changes in a single update PR, and checks generated files. A failed capture leaves the previous registry and images available. No private repository checkout or private-read credential is used by the public workflow.

### Active review and publishing path

- Every capture is generated in a fictional isolated environment. Home runs in its dedicated Linux guest, with verified release materialization, no personal data mounts and capture-time loopback-only networking. The Home screenshot depicts the deliberate disconnected-source mode.
- The current GitHub organization does not permit private required-reviewer environments, deploy keys, or bot-created PRs. The owner reviews each successful private Actions artifact (including fictional screen content), downloads its manifest and uses the local source-only Home publishing helper: `publishing/promote_reviewed_local.sh PRODUCT RUN_ID MANIFEST_SHA256`. It checks the completed capture run and the exact reviewed manifest hash, repeats OCR and checksum checks, and creates a website update PR through the existing local GitHub session. No existing GitHub session credential is uploaded into workflow secrets.
- The public main branch requires PR-based updates and the registry validation check; force pushes and deletions are disabled. Explicit artifact approval enables CI-gated automatic merge. The existing public Pages site deploys the validated docs directory when main advances, then verifies live registry and asset checksums.
- Each product supports manual refresh, tested-branch pushes, published releases, weekly refresh, and product-update or screenshot-refresh repository-dispatch triggers. Owner-approved product promotions also request a Home refresh. Kids uses the checksum-verified Together source-only fixture pinned to its tested revision without a cross-repository credential.
- If organizational policy changes, remote review-environment promotion with a narrowly scoped public-site credential remains available as an optional route. Leave PUBLIC_CAPTURE_ENABLED and GALLERY_REMOTE_PROMOTION_ENABLED unset until required review protection and properly scoped credentials are configured.
- Revert a website PR through a validated rollback PR to restore the previous registry. The preceding gh-pages branch and content-addressed PNGs remain available for recovery.

Run locally with `python docs/scripts/registry.py validate`, `python -m unittest discover -s docs/scripts -p test_registry.py`, and `python docs/scripts/registry.py render`. A missing or stale product view is reported by `python docs/scripts/registry.py stale`.
