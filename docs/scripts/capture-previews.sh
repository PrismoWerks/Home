#!/usr/bin/env bash
# Render only the standalone fictional product demo. Never point this at a live service.
set -euo pipefail
: "${CHROME_BIN:?Set CHROME_BIN to a Chromium-compatible headless executable}"
root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work/screenshots"
for view in home together kuche kids prismocade dollar-bills; do
  HOME="$work" XDG_CONFIG_HOME="$work/config" XDG_CACHE_HOME="$work/cache" \
    XDG_DATA_HOME="$work/data" "$CHROME_BIN" --headless --no-first-run \
    --disable-background-networking --disable-component-update --disable-sync \
    --disable-extensions --disable-gpu --disable-dev-shm-usage \
    --user-data-dir="$work/profile-$view" --hide-scrollbars --window-size=1200,780 \
    --virtual-time-budget=1000 ${CHROME_EXTRA_FLAGS:-} \
    --screenshot="$work/screenshots/$view.png" "file://$root/demo/index.html?view=$view"
  test -s "$work/screenshots/$view.png"
done
mkdir -p "$root/screenshots"
cp "$work/screenshots/"*.png "$root/screenshots/"
