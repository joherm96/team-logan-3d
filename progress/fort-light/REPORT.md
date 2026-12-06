# Fort Forlorn Hope: yard light

The camp fire was grey logs and a dark pit, and the yard had no light at night. Added, all in the existing merged fort mesh (bright vertex colours, no new material):

- Cook fire: ember bed, three layered flame cones (orange, amber, pale core) and three drifting spark cubes, at the existing fire ring (x+3.5, z+2.5).
- Six lit lanterns: two on brackets flanking the barracks door, one on the inner face of each gate post, one on a new hook post by each of two tents.
- Two lit window panes on the barracks front (amber, over the dark shutters).

Code: one block at the end of `buildFort` in `js/world/landmarks/wave2.js`, a data-driven loop plus a small `lit()` helper.

Triangles (buildFort, `pieceTris`): 4,484 -> 4,822, delta **+338** (limit +600). FORT budget raised 4,484 -> 4,822 (the measured value). **+0 draw calls** (same mesh, same material).

Shots (same pose, just inside the gate looking at the barracks, 1280x800): `before-gate.png`, `after-gate.png`; close-up of the fire: `before-fire.png`, `after-fire.png`. Both views were checked; the flame, lanterns and window panes read clearly. The tent-pole lanterns are out of frame in these two views. Lanterns are small; the lit panes and flame carry most of the effect, since the material is not emissive and there is no real light.

Checks: `npm test --silent` exit 0 (789/789); `python3 -I tests/audit_release.py` exit 0 (7/7); no page errors in the capture. Raw output: `/Users/jonahherman/Projects/logan-3d-wt/_runs/fort-light-1206/`.
