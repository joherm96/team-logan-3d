# Maze hill / toy maze: location report

Shots at 1280x800 (swiftshader, quality high): 4 directions from 8 m around the table and around the dug-up-box scene, 2 from ~25 m, the arrival view via Locations (F, "toy maze"), and 2 close-ups of the scene. Before = HEAD, after = this branch. Contact sheet: `contact-sheet.png` (top row before, bottom row after: arrival, table E, table W, scene E, scene W / scene close, 25 m SW). Close-up: `after-scene-close.png`. Raw shots: `_runs/loc-maze-hill-before|after/`.

The toy maze (low wooden table with a raised concentric maze top) was redone this morning and is untouched.

## Defects found -> fixed
1. Spade detached: the blade box sat 0.2 m beside the shaft, so the shaft looked like a bare pole (scene E/W at 8 m). Rebuilt as one spade: shaft, blade shoulders on the shaft line, D-grip at the top. FIXED.
2. The scene says "digs up" but there was no hole: box sat on bare ground with a box-shaped dirt mound on the far side. Added an open pit beside the box (dark floor, raised earth lip), and moved the spoil heap to the pit's end. FIXED.
3. The scene read as bare slabs (box, lid, cross only). Added loose clods around the pit. FIXED (see below).

## Scene details added (all S1E10 The Bicameral Mind, Dolores digs up the maze box)
- Open pit with a dark floor beside the box (digging: certain).
- Raised earth lip round the pit (4 low boxes, seated on ground).
- Spoil heap at the pit's end (moved from the far side of the box).
- 5 loose clods scattered round the dig.
- Spade stuck in the heap, with D-grip and blade (replaces the detached one).
Cost: scene mesh 104 -> 194 triangles (+90), maze-hill extras unchanged at 280 of 520, 0 extra draw calls (the scene mesh stays one merged mesh). No unit test pins the maze-hill triangle count (scene cap 1260, extras cap 520), so no test numbers changed.

## Unsure, skipped (not built)
- Exact shape of the toy inside the box and any box hardware (hinges, straps): unsure.
- Whether other crosses or graves, a lantern, a pickaxe or footprints appear in the scene: unsure.
- Who else is present and exactly where the dig takes place: unsure.

## Found, not fixed (outside the owned files)
- No collider on the toy-maze table or the dig scene (`js/world/solids.js` only has the hill): the player can walk through the 1.4 m table. Needs a small rect collider at MAZE_HILL.pedestal (1.4 x 1.4).
- The card body says "a little stone maze sits on a post", while the mesh is a wooden table. The body is not a sourced factual error about the show, so it was left alone; the owner may want to reword it ("a little wooden table").
- The hill's top maze inlay and the cairn ring are very low contrast against the night sky and ground at 25 m and cannot be fixed in the owned files (the hill lives in biome-kit).
- Pressing E after arrival in my script did not show a card (state read WALK/readerOpen false; the card's own state is under the landmarks hook and I did not read it), so the E card is unverified in the shots; the prompt "E - Look at the toy maze" shows on arrival.

## Acceptance
- `npm test --silent`: exit 0.
- `python3 -I tests/audit_release.py`: ok (7/7).
