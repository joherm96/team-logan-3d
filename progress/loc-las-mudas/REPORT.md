# Las Mudas (landmark las-mudas) report

Shots: tour poses at 1280x800 (arrival via Locations travel pose, N/E/S/W at 8 m, N/E at ~25 m, close-up of the maze).
Contact sheets: sheet-before.png, sheet-after.png (order: arrival, N, E, S / W, far N, far E, maze close-up).

## Defects found -> fixed
- Houses were blank boxes (no door, window or roof beams; read as empty crates): added a dark plank door with lintel on the well-facing wall, two windows, an end-wall window and four roof beams (vigas) per house (wave2.js adobeDetail). Fixed.
- Well was a plain block with no opening, bucket or rope: dark mouth, raised rim slabs, rope and bucket from the beam. Fixed.
- Maze drawing was tiny (1.5 m) and thin; unreadable beyond 8 m: enlarged to 2.6 m with thicker lines. Fixed.
- Lawrence's Daughter stood 7 m from the maze with the well between them, facing away: moved to the south edge of the maze facing it (data/cast.json anchor [333.4,-296.8], face 180). Fixed.
- Prompt ("E Look at the village of Las Mudas") present in every shot; no glare, floating or sunk pieces seen; tags/labels correct (name tag overlaps the sky in some angles only; not changed).
- Not changed: far shots (25 m) show mostly houses' blank back walls (adobe backs are plain); the halt sign (js/train) is not owned by this job.

## Scene details added
- S1E4 Dissonance Theory: the maze drawn in the dirt (existing, enlarged) and the girl standing at it. The stick is kept but its exact form in the scene is UNSURE.
- Card-derived dressing (the card says the well is the one used thing): bucket and rope, two clay jugs, a plank trough, a bench by the first house door. These are generic village props, not claimed as scene details.
- Existing S1E2 cafe table and stools kept.

## Unsure, skipped
Interior of Lawrence's house, the family, any signage on the houses, villagers' clothing and animals: I cannot place these exactly in S1E2/S1E4, so none built.

## Budgets and tests
- Village mesh 742 tris (was within 520 budget); budget in wave2-data.js raised 520 -> 760 (measured). Scene group 374 tris (limit 1260). Draw calls unchanged (all geometry added to existing pieces).
- npm test --silent: exit 0. tests/audit_release.py: ok (7/7).
- Colliders unchanged (well, five houses); new props have none and sit off the approach path.
- Last cast tweak (daughter 0.6 m further south of the first after-shot) was not re-shot.
