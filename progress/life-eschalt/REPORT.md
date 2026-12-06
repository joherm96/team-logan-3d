# Escalante halt: more-life pass

Shots (1280x800, high, night): `../_runs/life-eschalt-1206/{before,after2}`; contact sheet `contact-before-after.png` (arrival from Locations travel, 8 m inside, 4 directions at 8 m, 2 at 25 m), plus `before-arrival.png`, `after-arrival.png`, `after-inside.png`.

## Defects found -> fixed
- Arrival and 8 m views read as bare sand beside a lone buried rail stub (and a distant church) -> `escalante-halt-life.js` is now wired into the halt scene (`buildHaltScene`, id escalante): two collapsed boardwalk ends with exposed joists and broken porch posts, fallen shutters, collapsed siding, broken masonry footings and rubble, a fallen paling section, timber fragments by the buried spur, sand tongues. The centre lane from the platform to the church stays clear; the E prompt (S2E3 Virtu e Fortuna) still shows.
- First wired version glared: the dressing read near-white under the moon light (stone rubble especially) -> colours darkened (WOOD 0x4a3f33, DARK 0x30291f, STONE 0x5c5446, second stone 0x4e473b); re-shot and checked.
- Low-tier budget: the halt-scene mesh is one merged, never-frustum-culled mesh for all halts, so the new dressing pushed T32 low gate/plaza/map over the 60,000 triangle cap (66,890 / 67,168 / 65,232). Fixed by culling it on low beyond 60 m of any halt (30 m hysteresis), as c89be19 did for landmark scenes; medium/high unchanged. T32 low now: gate 58 / 53,538, plaza 52 / 53,816, platform 43 / 38,878, map 41 / 51,880 (more margin than before). T33 low gate 58 / 53,538, all pass.
- The cull lives in `js/world/landmarks/index.js` (existing scene-prop update, low only, reads `userData.centers` set in `js/train/halts.js`); no files outside the ownership list were changed.

## Scene details
Environmental adaptation of the ruined timber town and encroaching sand (S1E10 The Bicameral Mind, per the file header; the halt card stays S2E3 Virtu e Fortuna and is unchanged). These are generic ruin dressing, not claimed as individually verified screen props.

## Unsure, skipped
Animals, campers, active work areas, extra signs, lettering, dialogue. Not confident the show placed them here.

## Budget
Dressing 2,084 triangles (cap 4000; SCENE_CAPS key "escalante-halt" added), +0 draw calls (merged into the existing halt-scene mesh). No unit test pins this place's counts; none changed.

## Verification
`npm test --silent` exit 0 (789 pass); `tests/audit_release.py` ok 7/7; T32 low and T33 low exit 0. Not re-shot after the culling change (high tier unaffected; 8 m views are inside the 60 m range).
