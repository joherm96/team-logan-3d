# Team Logan: the town (Logan-3D)
Walkable night-time frontier town portfolio (three.js, static, GitHub Pages). Plans: `../plans/00-MASTER-PLAN.md`. State: `../STATE.md`.

## WP1 foundation (what is here)
- `index.html` static title + always-visible `a#skip` (Skip to the archive), noscript link, CSS progress bar, import map (`three`, `three/addons/`).
- `js/perf/gate.js` (classic script): `window.LOGAN_CAPS`, routes phones / no WebGL2 / software GL / low memory / `?archive=1` to `archive/index.html?why=<reason>`; `?force3d=1` skips every check.
- `js/main.js` skeleton, `js/app.js` (the master 3.2 init order), `js/mode.js` (mode machine skeleton), `js/bus.js`, `js/store.js`, `js/hooks.js` (`?obs=1`, `?test=1`).
- Stub modules with the pinned `init*(app)` signatures (replace, do not move): `js/world/town.js` (initWorld, draws gray boxes), `js/controls/index.js`, `js/interact/places.js`, `js/map/diorama.js`, `js/ui/{sound,entry,hud}.js`.
- `data/town.json` + `js/world/layout.js` (the only adapter) + `tools/validate_town.py`.
- `vendor/three/` three.js r187 unminified (+ `addons/utils/BufferGeometryUtils.js`), `assets/audio/main-title.mp3`.

Checks: `npm test` (contract + unit, node), `python3 tools/validate_town.py`, `python3 -P tests/contract/t11_boot.py` (Playwright: boot, hooks, T11 routing; uses a throwaway archive placeholder).
Test URLs always add `force3d=1` (SwiftShader is otherwise routed to the archive).
