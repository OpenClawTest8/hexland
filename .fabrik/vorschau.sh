#!/bin/sh
# Baut den Ordner für die Vorschau: Die App erwartet die Adresse /hexland/, genau wie auf GitHub Pages.
set -e
rm -rf .vorschau && mkdir -p .vorschau/hexland
for f in _expo assets icons index.html 404.html datenschutz.html impressum.html sw.js manifest.webmanifest favicon.ico metadata.json; do [ -e "$f" ] && cp -r "$f" .vorschau/hexland/; done
printf '<!doctype html><meta charset="utf-8"><title>Hexland Vorschau</title><meta http-equiv="refresh" content="0;url=/hexland/">' > .vorschau/index.html
