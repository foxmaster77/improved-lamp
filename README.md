# Apex Rush • North Bengal

**Back to Basics · Day 02**

Take a Bengal taxi, hill utility or compact hatchback through Rangeet Valley, Tiger Hill and Dow Hill. Explore loops across all three roads with two-way traffic, walking pedestrians and 13 discoverable stops. Race solo or challenge a second player on the same screen.

## Play locally

From the repository root, run

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On Windows you can use `py` in place of `python`. Open [localhost:8000](http://localhost:8000/) in a modern browser. Select **Start Drive** and use **W** to accelerate or **T** to start Auto Tour.

For a standalone offline copy, run `python src/offline.py` from the repository root and open the resulting `PLAY.html`. For static hosting, publish the contents of `dist/` without a build step.

## Controls

| Action | Keys |
| --- | --- |
| Accelerate, steer and brake | W, A/D, S or arrow keys |
| Change car on the menu / change paint | G / V |
| Explore map / U-turn | M / U |
| Auto Tour | T, then steer, accelerate or brake to take over |
| Camera / hide HUD | C / H |
| Lighting / foggy night / high beams | L / F / B |
| Replay / pause | R / Esc |
| Split-screen racing | WASD and Space for P1, arrows and / for P2 |

## Project files

- [dist](dist/) contains the browser game, WebAssembly renderer, JavaScript fallback, assets and font licenses.
- [src](src/) contains the renderer source, Blender scripts, terrain sampler, offline packer and tests.
- [geo](geo/) contains the route and terrain inputs. To regenerate the routes, run `python ../src/routes.py` from that directory with NumPy, SciPy and Pillow installed.

See the [build and testing notes](src/README.md) for details. Road geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licensed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) and routed via OSRM. Heights come from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Scenery and vehicles are artistic interpretations. Roads are adapted for gameplay.
