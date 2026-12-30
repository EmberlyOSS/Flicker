#!/usr/bin/env bash
set -euo pipefail

APP_NAME="Flicker.app"
BUNDLE_PATH="src-tauri/target/release/bundle/macos/${APP_NAME}"
DEST_PATH="/Applications/${APP_NAME}"

echo "Building ${APP_NAME}..."
# tauri build exits non-zero if updater signing key is missing, even after bundling succeeds.
bun run tauri:build -- --bundles app || true

if [ ! -d "${BUNDLE_PATH}" ]; then
  echo "Error: ${BUNDLE_PATH} was not created." >&2
  exit 1
fi

echo "Stopping any running Flicker instance..."
pkill -if "/Applications/Flicker.app" 2>/dev/null || true
killall Flicker flicker 2>/dev/null || true
sleep 0.5

echo "Installing to ${DEST_PATH}..."
rm -rf "${DEST_PATH}"
cp -R "${BUNDLE_PATH}" "${DEST_PATH}"
xattr -cr "${DEST_PATH}"

IDENTITY="${CODESIGN_IDENTITY:-}"
if [ -z "${IDENTITY}" ]; then
  IDENTITY="$(security find-identity -v -p codesigning | awk -F'"' '/Apple Development:/{print $2; exit}')"
fi

if [ -n "${IDENTITY}" ]; then
  echo "Signing with: ${IDENTITY}"
  codesign --force --deep --sign "${IDENTITY}" "${DEST_PATH}"
else
  echo "Warning: No Apple Development signing identity found; leaving ad-hoc signed." >&2
fi

echo "Launching ${APP_NAME}..."
open "${DEST_PATH}"
echo "Done!"
