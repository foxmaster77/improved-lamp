#!/bin/sh
set -eu
mkdir -p dist/gt
for f in "$1"/*.png; do
 convert "$f" -quality 90 "dist/gt/$(basename "$f" .png).webp"
done
