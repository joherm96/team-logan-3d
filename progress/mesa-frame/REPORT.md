# mesa-frame

Script: progress/mesa-frame/shots.py (4 shots at 1280x800, night default, SwiftShader). Shots: before-*.png, after-*.png; sheets before-sheet.png, after-sheet.png (2x2: inside main, inside office / outside south 20 m, outside east 40 m).

## Colour changes (js/world/landmarks/mesa.js)
- Piers and door header: WHITE 0xe9ecef / CONCRETE 0xc9ccd0 -> FRAME 0x8d939b (new constant).
- Roof slab, entrance canopy, sign band: WHITE -> ROOF 0xa4a9b0 (new constant).
- Roof-edge glow strip: COOL 0xdcefff -> STRIP 0xb4c4d4 (softer, no hard pale edge).
- GLASS 0x5d8fb0 -> 0x4a6a80 (less saturated, darker).
- Exterior wall concrete left at 0xc9ccd0 (as asked).

## Before / after
- Before: inside, the piers and header were the brightest thing in view and the glass bands were flat bright blue slabs; outside the whole building, roof and piers were one near-white lavender mass.
- After: inside, piers/header/roof edge sit back and the lit ceiling strips, screens and the wall-map are the brightest; the glass reads as muted teal-blue. Outside, the roof, sign band and piers are now distinctly darker than the walls, and the glass no longer glares, so the walls carry the only light surface.
- Exterior concrete at night: still the lightest large surface in the east-40 shot, but it reads as pale concrete against the dark mesa and not as a glare; I did not change it. I did not render a town building alongside for a direct comparison.
- Remaining: the wall panels directly above the glass band still look fairly light from inside in the office shot (INT_CONCRETE under night light); left alone.
