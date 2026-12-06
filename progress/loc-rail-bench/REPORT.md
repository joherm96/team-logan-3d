# Rail bench (landmark rail-bench) location pass

Shots: 1280x800, swiftshader, 4 directions from 8 m, 2 from 25 m (N, E), plus the Locations-travel arrival pose (landmarkApproach, 3.2 m SW of the bench).
Contact sheets: before-sheet.png and after-sheet.png (row 1: 8 m N/E/S, row 2: 8 m W, 25 m N, 25 m E, row 3: arrival).

## Defects found -> fixed
- Bench faced south, away from the Sweetwater line (the line runs north-south at x = 63.5, 18 m east): now faces east, toward the rails.
- Bench read as a small grey box at 8 m (1.7 m long, same grey as the ground haze): longer (2.1 m), paler plank colour, dark legs, two backrest slats.
- Hat read as a white blob and the bag as a dark block with no detail: dark hat, bag with a strap and a clasp, both on the seat facing the line.
- Bench stood directly on bare ground with nothing to say "station" (empty scene): now stands on a plank deck.
- Arrival view (Locations travel) looked at a lone box on bare dirt: now looks at the back of the bench on its deck with the line behind it. Deck was trimmed so the arrival pose is not on top of it.
- Not defects: no clipping, floating or sunk pieces seen (deck and step are seated on heightAt; unit base check passes). No invisible colliders: scene props have none, the approach path is open. The E prompt does not show in the test shots because the bench requires the dry-well to be found first (landmarks.json "requires"); that is tested by tests/e2e/t50_landmarks.py and unchanged.

## Scene details added
- Plank platform deck with a pale edge board toward the line, a dark back board, plank seams, and one step down toward the rails: S1E1 The Original (Teddy arrives by train at the station and steps onto the platform).
- Trunk with a lid and two iron straps on the deck: S1E1 The Original (guests and hosts arrive by train with luggage). Moderate confidence on the exact shape; kept generic.
- Existing bag and hat reworked (S1E1, Teddy's arrival).

## Unsure, skipped (not built)
- Lantern posts, a station sign or timetable at this spot, a holster or revolver on the bench, any specific bag or hat design Teddy carried: not sure of the episode or detail.
- Card text unchanged (no sourced factual error).

## Budget
- Scene mesh: 262 triangles after (about +170 over before), same single merged scene mesh, +0 draw calls. No unit test pins this place's count (scene-props only checks <= SCENE_BUDGET * 3 = 1260), so no test changed.

## Tests
- `npm test --silent`: all pass except two timing tests (chunks, crowd build time) when run alongside a browser run; both pass alone (chunks 8/8, crowd-data 14/14).
- `python3 -I tests/audit_release.py`: ok (7/7).
