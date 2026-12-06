# loc-dry-well: Dry well (S1E1 The Original, Peter Abernathy finds the photograph)

Shots: 1280x800 swiftshader, 4 directions at 8 m, 2 at 25 m (N, E), a 3 m close-up. Raw output under `_runs/loc-dry-well-x/{before,after}`. Contact sheets: `sheet-before.png`, `sheet-after.png` (8 tiles: 8m N/E/S/W, 25m N/E, 3m S, last tile is a repeat of the 3 m view, see Unverified).

## Defects found -> fixed
- Well was a square 4-slab box, not the "stone ring" the card describes; flat grey, no capstones, no shaft depth -> round 8-block ring with pale capstones and a dark shaft. Fixed.
- At 25 m the ring read as a featureless grey lump -> pale capstone band and skirt of dirt make a readable silhouette. Fixed.
- Photograph (0.26 x 0.34 m, ground colour) invisible at 8 m -> 0.4 x 0.32 m pale card on a scuffed bare patch. Fixed.
- Bucket was right side up (wide end up) though the card says upside down; also tiny and dark -> narrow base up, bigger, lighter tin, bail lying beside it. Fixed.
- Tally marks on the top stone (in the card) were not modelled -> four bars and a strike on the east block's capstone. Fixed.
- Hat slightly enlarged (r 0.3) so it reads at 8 m.
- Not fixed (outside this job / not mine): the big windmill dominates the N and W views; the HUD toast ("Press F...") overlaps the nametag at 3 m (HUD code); the scene has no collider (the player can walk through the ring; chosen so there is no invisible wall on the approach).
- Peter (cast anchor -40,-44, face 0) stands 4 m north of the ring, not inside any prop. Prompt "E - Look at the dry well" shows and works at 3 m (unchanged, t50 covers it).

## Scene details added (episode)
All from the repo's own card text plus the pilot scene itself; no dialogue, no card text changed.
- Photograph lying face down in the dirt (S1E1, the scene itself).
- Scuffed bare patch of dirt where it lay (S1E1).
- Peter's hat dropped beside it (card text).
- Bucket upside down, rope gone (card text).
- Tally marks scratched into the top stone (card text).
- Stone ring half sunk in the dust, with two stones knocked loose (card text).

## Unsure, skipped (not built)
- Whether a well appears in the pilot scene at all: the card is the repo's own framing; I could not source it, so I did not change the card or add ranch props.
- Abernathy ranch fence, barn, windmill placement near the find (S1E1): unsure of layout.
- What the photograph shows (S1E1): unsure; kept face down per the card.
- Footprints or Peter's tools: unsure.

## Budget
Same single mesh/material approach (flat vertex colours, merged into `place-scene-dry-well`): +0 draw calls. Triangle count stays under the unit test cap (SCENE_BUDGET*3 = 1260); no test pins this place's exact count, so no test was edited.

## Acceptance
`npm test --silent`: 739 pass, 0 fail. `python3 -I tests/audit_release.py`: ok (7/7).

## Unverified
The Locations-menu travel API is not reachable from the test hook (app not exposed), so the arrival tile is the 3 m view; the real arrival pose (landmarkApproach, about 4 m toward town) was not shot separately.
