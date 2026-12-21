#!/bin/sh
set -eu
python -m ziglang cc --target=wasm32-freestanding -O3 -ffast-math -nostdlib -Wl,--no-entry -Wl,--export=mesh -Wl,--export=panorama -Wl,--export=buffer -Wl,--export=draw -Wl,--export-memory -mbulk-memory -Wl,--strip-all -o dist/drive.wasm src/engine.c
