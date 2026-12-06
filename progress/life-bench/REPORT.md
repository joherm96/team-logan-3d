# Rail bench (arrival bench by the track): more-life pass

Scene: S1E1 The Original, Teddy steps off the train at Sweetwater. Shots: before-sheet.png / after-sheet.png (arrival from Locations travel, 8 m N/E/S/W, 25 m S/W).

## Defects found -> fixed
- Arrival view was the back of the bench with the bag and hat hidden, empty ground all round -> deck, railing, lamps, planks and scrub now fill the view; the bench and the clear path to the E prompt are kept.
- Deck was a bare slab with nothing at its edges and no light -> lit lantern posts, back railing, barrel, boxes.
- Open dust between the platform and the line (18 m) -> boarding planks to the rails, wagon ruts from the west, scrub clumps and stones.
- From 25 m the place was a dot -> lantern posts at the deck and at the line read as beacons.
- No facing, label, prompt or collider defects found (bench still faces the line, E card still opens; nothing new is solid).

## Scene details added
- S1E1 (Teddy arrives with luggage): second standing case, carpet bag beside the existing trunk, bag and hat on the bench.
- Generic station dressing, not episode-specific: lantern posts (deck, approach side, rails), water barrel with bucket, crates and mail sack, blank timetable board (no text), back railing, bench armrests, luggage handcart, rope coil, spare ties pile, plank walk, ruts, scrub and stones.

## Unsure, skipped
Horses, a dog, any specific passengers or other train cars at the platform, and the exact platform layout in the show: not sure of them, so not built. No smoke added (no existing helper in this mesh; no new per-frame system).

## Numbers
- Triangles for scene-rail-bench: 262 -> 2269 (+2007). Draw calls +0 (all geometry merged into the existing scene mesh, flat vertex colours; lantern heads use a bright vertex colour).
- Unit test: scene cap for rail-bench set to 2300 in SCENE_CAPS (js/world/landmarks/scenes.js), by the measured delta.
- `npm test --silent` exit 0; `python3 -I tests/audit_release.py` ok (7/7).
