# Fort Forlorn Hope / the stockade (S2E2 Reunion)

Shots (1280x800): 4 directions at 8 m (N E S W, all inside the palisade, the fort is 24 m wide), 2 at 25 m (S, E), the Locations arrival view, the view from the card spot looking in through the gate, three views from inside near the gallows looking N / NE, and one of the barracks front.
Contact sheets: before-sheet.png, after-sheet.png (order: 8 m N E S W, 25 m S, 25 m E, arrival, gate view, owner-N, owner-NE, owner-NE2, barracks front).
Owner pose (inside, by the gallows, looking NE): owner-before.png / owner-after.png, and owner2-before.png / owner2-after.png (a second angle).

## Defects found -> fixed
- Owner report, reproduced: the barracks roof did not sit on the walls. The roof was built with its ridge along the wrong axis (8.4 m long across the 4 m side, 3.8 m span over the 8 m side), so it hung off the ends, left the long walls bare and read as a roof floating over a plain brown slab -> barracks rebuilt in buildFort with the ridge along the long side, eaves on the wall tops, 0.35 m overhang. (house() itself is shared with Pariah and was left alone.)
- Owner report, reproduced: the watchtower was a pyramid roof on four thin 2.1 m posts, 2.3 m above its deck, so from inside it looked like a roof floating over the barracks with stray posts -> tower now has thicker legs, cross girts, a plank cab (2 m) with a top plate and look-out slits, and the pyramid roof sits on the cab with a 0.5 m overhang; the stray posts and the two deck rails are gone.
- Barracks walls were a bare flat box with no door or windows -> plank door with lintel and step, two windows with sills and lintels, wall battens front and back.
- Courtyard was empty apart from gallows, well and crates -> dressing below.
- Checked every other roof at the fort: the gate has a crossbeam only (no roof), the pennant has none. Only the barracks and the tower had roofs.
- Checked and fine: E prompt ("Look at the stockade") and card present at the gate and inside, Major Craddock stands outside the gate facing it (not inside a prop), no glare, no console errors, gate lane stays open (nothing placed within 3 m of the gate line), no new colliders.
- Not changed: the grey pennant renders pale blue-grey at night (it is the scene lighting, same for every grey prop).

## Scene details added (scene-fort-forlorn-hope, merged in the existing mesh, +0 draw calls)
- Plank rack with five long guns leaning on the barracks front (S2E2: Craddock's Confederados are armed soldiers).
- Water barrels (2) by the courtyard well, a cook fire (stone ring, ash, two logs) with two sitting logs, a hitching rail and water trough inside the west wall (camp dressing for the garrison, S2E2; no specific shot of these is claimed), a ladder up the watchtower (the tower is the lookout the card describes).
- Barracks door, windows, battens; tower cab with slits (the card: "one long low barracks", a watch place).
Triangles: scene prop 180 -> 656 (+476); place mesh (buildFort) 2108 -> 2198 net (+90, incl. the new tower cab and barracks roof) of 2800; total +566, well under +2500. Draw calls unchanged (all merged into existing pieces).

## Unsure, skipped (not built)
Any specific flag design (the card only says a grey pennant, already there), uniforms or soldiers inside the fort, what the interior of the barracks held, exact gate state in the episode, cannons or tents, exact count of guns. Whether the fire, trough and barrels appear in the episode itself is unsure: they are generic garrison dressing, kept low and unobtrusive.

## Tests
npm test --silent: 755 pass, 0 fail. audit_release.py: 7/7 pass (own JS gzip 206,929 B <= 215,000). No unit test pin changed; data files untouched.
