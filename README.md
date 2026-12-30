# Khalil Game — بوابة PS4

Self-contained static PS4 host. Upload the contents of this directory to the
root of your GitHub Pages repository (main branch). Pages: main / root.
Launch stays in the portal through a same-origin visible iframe. Loader navigation stays inside it. No external loader redirects.
The package includes the selected upstream scripts, patch files, and payload.

## GitHub Pages deployment

Upload the site files to the repository root, then set GitHub Pages to deploy
from the `main` branch and `/` (root). The optional package installer workflow
only runs automatically when `site-package.zip` changes; manually starting it
also requires that archive. Direct site uploads do not need it.

Upstream: https://github.com/GamerHack/GamerHack.github.io
Pinned source: d290adc45e15d2ce06bd6d0fa5388b5de868c4d2
Payload: goldhen_2.4b18.12.bin
Firmware allowlist: 13.00, 13.02, 13.04, 13.50, 13.52, 14.00, 14.02, 14.04, 14.05

Changes: shop branding, exact firmware gates, local paths, cache UI and manifests,
disabled unsupported telemetry POSTs. Exploit primitives and binary bytes were
not changed. Upstream copyright notices retained; PSFree is AGPL-3.0-or-later.
Other upstream components retain their respective terms; no new blanket license.
Full source is provided in this package and intended public repository.

Validation: static dependency and manifest resolution, firmware routing with
stubbed DOM (no exploit execution), ZIP integrity. Not tested on actual PS4.
Hardware operation and offline-cache behavior still require a console test.
Do not update console firmware to match this site.

## Firmware 14.04 and 14.05 (2026-12-18)

The portal recognizes PS4 and reads its firmware from the browser user-agent;
it does not inspect the console through a separate system API. Firmware 14.04
is included in the supported-version range and routes to the local
`host/1404/index.html` host. Firmware 14.05 routes to the local
`host/1405/index.html` host. Both routes' loaders, scripts, payloads, and
firmware files are listed in `offline.appcache` for offline use after the cache
is downloaded.

The 14.04 and 14.05 routes were statically checked, but were not tested on a PS4. The
`tests/ps4-routing-cache.cjs` routing/cache test could not be run in the current
environment because Node.js is unavailable. Successful launch and offline
behavior on console hardware are not confirmed.

## 2026-11-03 integration

14.00 uses host/ps4-14 from well0nez/afterglow-web at b16964133d47f838817980b7c0c5f35e1f1b6208.
At integration time, older firmware routes were preserved; the current package
supports only 13.00 and newer.
The landing page is localized and waits for AppCache, then launches GoldHEN in the embedded frame.
Kernel scripts, firmware offsets and binary payloads remain byte-identical to upstream.
UPSTREAM.json records provenance and original SHA256 values.
GitHub Pages controls HTTP headers; the versioned manifest must be bumped when files change.
Hardware launch, stability, and offline browser behavior require a real PS4 test.

## Unified PS4 offline cache (2026-11-04)
The portal and all PS4 runner HTML pages share /offline.appcache. The cache includes
the root URL, index.html, artwork, local modules, workers, exact query variants and
payloads. No PS5 files are included. A complete initial online download is required.
The portal reports actual AppCache progress and blocks launch during cache checks,
downloads and pending updates. New cached versions require reloading before launch.
Bump offline.appcache when any cached file changes. Console testing remains required.

## Current PS4 integration — 2026-11-16
Afterglow is pinned to 587c00a564c4765b78ab413e400a392efdd9a780. Exact
14.00 and 14.02 use it by default. Optional Afterglow routes are available
for 13.00, 13.02, 13.04, 13.50 and 13.52. Firmware below 13.00 and its
dedicated payloads are no longer included.
