# Escalante / the buried white church (S1E10)

Shots: 4 directions at 8 m, 2 at 25 m (S, E), the Locations arrival view, and a 4.6 m door close-up, 1280x800.
Contact sheets: before-sheet.png, after-sheet.png (order: 8 m N E S W, then 25 m S, 25 m E, arrival, door close-up).

## Defects found -> fixed
- Tower base reads as a floating white slab with a hard edge on the ground (all directions) -> two sand drifts in the chunk ground colour banked against the tower (same colours as the mound).
- Door was a flat black hole with a bare frame, no sill, no detail -> plank seams, two strap hinges, a worn stone sill slab.
- Scene had only 5 pieces and nothing to read at 8 m beside the door -> pews added (below).
- Checked and fine: card text and E prompt present from every side, Wyatt (12 m east) is not inside a prop, no glare, no sunk or floating pieces, no console errors, no new colliders.
- Not changed (judged acceptable): the tilted roof-ridge beam in the sand still reads as a fallen beam from 8 m.

## Scene details added (all in scene-escalante, merged in the existing mesh, +0 draw calls)
- Two wooden pews tipped out and half sunk in front of the door (S1E10: the church interior is rows of plain wooden pews).
- Door plank seams, strap hinges and sill (S1E10 church door; the door itself was already there).
- Sand drifts against the tower (S1E10: the church is swallowed by the desert).
Triangles for the scene prop: 50 -> 206 (+156). Place mesh (buildEscalante) unchanged at 342 of 600.

## Unsure, skipped (not built)
Bell in the tower, candles or lamps, a pulpit or altar, stairs or lab under the church (a unit test also forbids these), exact pew count, whether the pews stood outdoors in the shot. The pews are a simplified stand-in for the interior set.

## Tests
npm test --silent: pass. audit_release.py: 7/7 pass. No unit test pin changed.
