# End of the Line overlook, second pass

Captures at 1280x800 (arrival via Locations, E card, 8 m N/E/S/W, 25 m N/S), before and after; contact sheet order: arrival, card, N, E, S, W, far N, far S. All viewed.

## Defects found -> fixed
- Masks were small dark squares, unreadable at 8 m -> new large masks (about 0.7 x 0.85 m faces on 3.3-3.7 m poles): pale hide face, dark eye holes, nose and mouth slits, dark and red paint stripes, brow band, three feathers, two hide strips. Readable at 8 m and still visible at 25 m.
- Masks scattered along the tracks with no structure -> two rows of four masks flanking a path a visitor walks between toward the rail, faces turned inward and toward the approach.
- Overlook was only a fence on a slope -> worn ground along the path and a wider trodden standing place at the rail, four small rocks beside the rail, and a buffer stop (timber posts, beam, red band, sleeper) at the end of the line at the foot of the rock (rails extended 1 m to meet it).
- Train-halt mask display used the same tiny masks -> uses the large mask (5 poles, unchanged positions).
- Not observed: floating or sunk bases (unit base test passes), people inside props, wrong labels or missing E prompt (prompt "Look at End of the Line overlook", card opens). Pale ground glow patch near the rail is the landmark beacon, outside this job's owned files, left as is. On arrival the visitor stands beside the first mask pole; it frames the view, left unchanged.

## Scene details (all S1E7 Trompe L'Oeil, existing card attribution)
- Ghost Nation masks on poles by the line.
## Unsure, treated as stylised (owner brief), not claimed as reconstruction
- Exact mask shape, feathers, paint stripes, hide strips, pole heights, row layout, buffer stop, rocks and worn ground are stylised interpretation, not sourced from the episode. Skipped: bodies, camp furniture, signs, dialogue. Card text unchanged.

## Budget
- Scene prop mesh 270 -> 1258 triangles (+988); line piece 608 -> 628 base (+20). Total about +1008 (limit +2500). +0 draw calls: all geometry appended to the existing merged meshes. Scene piece is 2 triangles under the existing SCENE_BUDGET x 3 test cap (1260); no test changed.
- No new colliders (poles thin, no blocking on the approach); rail and rock colliders unchanged.

## Checks
- `npm test --silent` exit 0. `tests/audit_release.py` see below run in this job.
- Raw shots and logs: /Users/jonahherman/Projects/logan-3d-wt/_runs/loc-endline2-1206/.

![Before](before.png)
![After](after.png)
