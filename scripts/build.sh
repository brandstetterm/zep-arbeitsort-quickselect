#!/usr/bin/env bash
# Baut die Release-Pakete nach dist/ (eine ZIP, die in Chrome und Firefox funktioniert).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./manifest.json').version")
NAME="zep-arbeitsort-quickselect-v${VERSION}"
rm -rf dist && mkdir -p "dist/${NAME}"
cp manifest.json content.js content.css LICENSE "dist/${NAME}/"
cp -R icons "dist/${NAME}/icons"
# Ordner-ZIP für Chrome (entpacken → "Entpackte Erweiterung laden")
(cd dist && zip -qr "${NAME}.zip" "${NAME}")
# Flache ZIP (manifest.json im Wurzelverzeichnis) für die Signierung auf addons.mozilla.org
(cd "dist/${NAME}" && zip -qr "../${NAME}-firefox.zip" .)
rm -rf "dist/${NAME}"
ls -1 dist
