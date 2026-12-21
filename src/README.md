# Apex Rush • North Bengal

The static entry point is dist/index.html. The game runs locally with no additional API calls. sim.js handles fixed substeps, world.js projects a sampled road into screen space and shades the asphalt in a pixel buffer, and game.js runs input, the map picker, HUD controls and Web Audio. A C renderer compiled to WebAssembly draws the near cars from indexed 3D meshes. A rotating Blender-rendered wheel and gloves overlay the cockpit. Distant vehicles reuse cached mesh renders. A JavaScript fallback handles the same meshes without WebAssembly. The roads and buildings use perspective projection with layered scenery.

## Geographic data

The default drives use sampled OpenStreetMap road coordinates via the OSRM car routing service. The road database in dist/routes.js is © OpenStreetMap contributors, available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ([attribution](https://www.openstreetmap.org/copyright)). The embedded road arrays retain the routed coordinates. The map uses Mapzen terrain data via [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), including SRTM. Elevation is interpolated and smoothed. In driving view the vertical scale is reduced to 55%. Roads are widened, sign locations and scenery are artistic and the courses are unsuitable for navigation.

To resample, run src/routes.py from the included geo directory with NumPy, SciPy and Pillow. It expects 256px Mapzen terrarium PNG tiles z12/x3052/y1727–1730 named by their y value, and full OSRM GeoJSON route responses named lebong.json, tiger.json and dow.json. The endpoint pairs in lon,lat order are

- 88.251772,27.057299 to 88.2778388,27.0515841
- 88.2535736,27.0083631 to 88.2853306,26.9949014
- 88.2772471,26.8775885 to 88.2882099,26.8905084

## Explore

Start Drive opens a continuous trip across Rangeet Valley, Tiger Hill and Dow Hill. T toggles auto tour, which keeps left and follows traffic until a driving input. The M map provides route jumps, saved discoveries and a touch control for the tour. U reverses direction. The roads are independent segments linked with short fades. The four pedestrian variants are animated on pavements with a 16-frame walk cycle. G cycles the three original cars on the menu.

## Real-time build

The supplied dist folder is ready for static hosting. The mesh exporter uses Blender 4.3. Compile the renderer with Python ziglang 0.13. Run from the project root.

```sh
for model in cab hill hatch; do blender -b -P src/export.py -- "$model"; done
blender -b -P src/walk.py
convert ../walk.png -quality 91 dist/walk.webp
blender -b -P src/cockpit.py
convert ../wheel.png -quality 94 dist/wheel.webp
sh src/build.sh
cat dist/routes.js dist/sim.js src/impact.cjs | node
cat dist/routes.js dist/sim.js src/races.cjs | node
cat dist/routes.js dist/sim.js dist/explore.js src/tour.cjs | node
python src/offline.py
```

## Camera and replay

W or Up launches a race on desktop. Use A/D or Left/Right for steering, S or Down to brake, Space for boost, C for camera, V for paint, L for lighting and Esc to pause. Touch races accelerate automatically. Explore uses the GAS button. Multiplayer is local split screen.

During a race, press R to inspect the last eight seconds. The pause menu also keeps a separate crash replay. Replays interpolate recorded vehicle poses in memory on this device. Use the slider to inspect the action, Space to toggle playback and H to hide or reveal the controls. A new session clears the recording.

The JavaScript compatibility renderer in dist/compatible.js was generated with Binaryen 125 wasm2js -O3 --enable-bulk-memory from dist/drive.wasm. It wraps the generated asmFunc in fallbackEngine and returns asmFunc({}) instead of exporting named functions.

## Foggy Night

The first visit starts in Foggy Night. L cycles the three lighting modes, F selects Foggy Night and B changes beam range during a night race or replay. The lighting selection is saved on the device. The two players share lighting and beam settings. Sharp-bend cues use the sampled course heading and the speed of each driver. The fog effect combines depth fading, animated noise bands and projected lighting. It is a visual effect with no change to tyre grip.

## Loading and recovery

Start becomes available after the first menu frame renders. A missing font uses a system fallback. If the WebAssembly download fails or takes over five seconds the bundled JavaScript renderer takes over. Slow connections show recovery options after 15 seconds while downloads can continue.

The backup page embeds all required scripts, fonts, images, models and both renderers. After changing game code or assets, run `python src/offline.py` and copy `PLAY.html` to `dist/rescue.html` before publishing. Test in a separate copy with `night.js` missing. The loader should name the failed file, and **Play backup version** should load a working menu and drive without it.
