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

All six images are 1200 × 780 PNG captures of the self-contained product demo. All records are fictional. The Robot Clubhouse illustration is the generic room artwork without profiles or personalized characters. Its charging station opens the Robot Adventure walkthrough. The other stations show local examples.

The Prismocade tour uses the workshop canvas and station screenshots from a clean profile with outbound browser requests blocked. The PC shows default store shortcuts. The website cannot launch games, play media or place calls. The workshop artwork includes a reduced view of [Idmental’s Shahed-136 rendering](https://commons.wikimedia.org/wiki/File:Shahed_136_rendering.png), cropped and resized under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Current app tours

The product pages use reviewed illustrations in `screenshots/apps`. Home uses the desktop interface with fictional records and a sample feed for Full calendar. Together uses its fictional family database, Küche uses a fresh planner and its sample catalog, and Dollar Bills runs in temporary demo mode. The interactive examples are separate from these app screenshots. The build registry below retains historical captures for documentation. For Home, Together and Küche, the generator substitutes the current illustrations for three superseded captures. New reviewed lead captures can still update the homepage and app galleries.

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
| Prismo Küche | meal-planner | 7d6540c | [PNG](screenshots/verified/kuche/meal-planner-8653ce9108868f78.png) |
| Prismocade | battlestation | 4e018a8 | [PNG](screenshots/verified/prismocade/battlestation-bf4fa23d4887a2ab.png) |
| Prismocade | cabinet | 4e018a8 | [PNG](screenshots/verified/prismocade/cabinet-1ea89b0492b05bd1.png) |
| Prismocade | foosball | 4e018a8 | [PNG](screenshots/verified/prismocade/foosball-12df7fe0449f260a.png) |
| Prismocade | record-player | 4e018a8 | [PNG](screenshots/verified/prismocade/record-player-fb3011e2466cffb3.png) |
| Prismocade | telephone | 4e018a8 | [PNG](screenshots/verified/prismocade/telephone-06b88cb66db8292c.png) |
| Prismocade | television | 4e018a8 | [PNG](screenshots/verified/prismocade/television-2500ca39a0d93931.png) |
| Prismocade | theme | 4e018a8 | [PNG](screenshots/verified/prismocade/theme-b1af8d98913e7c2a.png) |
| Prismocade | workshop | 4e018a8 | [PNG](screenshots/verified/prismocade/workshop-79c4c70026d59019.png) |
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

## Feature guides

The homepage directory links directly to the named stories on each product page. Keep the directory and each page’s topic links in sync. The stories are static HTML outside the generated gallery markers. With JavaScript disabled, all the stories remain readable. The small interactive examples in `assets/features.js` use fictional data in memory. The workshop demo also supports station links, for example `demo/index.html?station=mame#prismocade`.

The additional `screenshots/apps/p-guide.png` and `p-mame.png` illustrations are unmodified 1440 × 1000 Chromium captures of the Prismocade interface. They use an isolated browser profile with outbound requests intercepted, an empty account list and six invented cabinet entries. No game files, media, credentials or service connections are included. These examples sit outside the verified build gallery.
