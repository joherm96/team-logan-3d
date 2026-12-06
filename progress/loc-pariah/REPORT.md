# Pariah (landmark) location pass

Shots: 1280x800, swiftshader, same poses before and after (arrival via Locations, 4 directions from 8 m, 2 from 25 m, plus close-ups).
Contact sheets: `contact-before.png`, `contact-after.png` (order: arrival, 8 m N/E/S/W, 25 m S/W, cannon close-up (after only) / street, halt from north). Halt shots: `halt-north-after.png`, `halt-south-after.png`.

## Defects found -> fixed
| Defect (seen in before shots) | Fix |
|---|---|
| Shelter read as one blank grey block, no depth | Floorboards, dark battens inside the back wall and outside both side walls, two front posts, a bench (wave2.js) |
| Hut was a bare grey box, no door or window | Plank door in the street-facing end wall with lintel and step, one window, stove pipe (wave2.js) |
| Union flag was a plain dark blue rectangle, lost against the night sky | Five red/white stripes, blue canton with stars, finial-free pole |
| Cannon was two tiny slabs, unreadable at 8 m, hidden at the frame edge | Plank cheeks, axle, two spoked wheels, iron barrel pointing at the gate, shot |
| Props sparse and tiny (scene was 126 tris) | Dressing below |
| Freight car at the halt (from the halt job): one blank flat red wall from the south | Plank battens, sliding door with rail and handle, corner posts on both long sides (scenes.js, buildHaltScene) |
| El Lazo stood in front of the halt sign board from the north (halt job) | data/cast.json anchor [409,305] -> [415.5,302.6] (3.5 m from the halt, as tests/unit/show-people requires 3 to 5 m); sign now clear in `halt-north-after.png` |

Checked, no defect: Slim Miller stands at the arch, not inside any prop; E prompt "Look at the arch at Pariah" shows at the arch and its card works; no glare; arch gap stays open (collider test), no new colliders added so nothing blocks the approach.

## Scene details added (S1E5 Contrapasso, Union soldiers at the gates)
Existing from the data: Union flag, cannon, nitroglycerin crates (S1E5). The new pieces below are set dressing that fits a Union soldiers' gate post; I am not certain each exact prop was on screen, so they are generic and carry no card text:
1. Union flag with stripes and canton (S1E5, soldiers at the gates).
2. Field cannon with wheels (S1E5).
3. Sandbag wall behind the cannon (gate-post dressing, generic).
4. Stacked rifles by the east post (soldiers, generic).
5. Canvas tent behind the east post (soldiers' camp, generic).
6. Bedroll by the sandbags (generic).
7. Two barrels by the crates (generic).

## Unsure, skipped (not built)
- A "Pariah" gate sign or lettering on the arch; exact bunting colours; soldiers' uniforms or horses as props; any town street buildings beyond the shelter and hut; set details of the town interior from later scenes. I could not source these with confidence.
- Card text unchanged (no factual error I can source).

## Budget and tests
- Pariah triangles: scene 126 -> 724, places 250 -> 532 (arch 124, shelter 340, hut 68): +880 total, under +2500. Plus the halt freight-car planks (halt group, not budget-pinned). Draw calls +0 (all merged into existing pieces).
- `PARIAH.budget` in wave2-data.js raised 520 -> 600 (the measured delta, pinned by tests/unit/places-wave2). Scene limit (SCENE_BUDGET*3 = 1260) untouched.
- Minified JS gzip is near the K20 cap (204,993 of 205,000 B; main was 203,498), so props were trimmed to fit (no second bedroll, no cannon trail or shot pile).
- `npm test --silent` exit 0; `python3 -I tests/audit_release.py` ok (7/7).
