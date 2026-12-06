# Item 18: more detail on every face

Before: a flat skin sphere with one black bar. After: low-poly features on every figure.

## What changed
- `crowd-looks-folk.js`: new `faceSpec()` (flat planes plus one nose box, on the head part so they turn with it) and a `pln` shape in `partGeometry`. Each face has eyes (white, iris, glint), brows, a nose and a mouth: 30 triangles, replacing the old 12-triangle bar. Features sit 4-12 mm proud of the 6x4 head sphere's front facets, below the hat and hair line, so they cannot show through hats or hair. Zero extra draw calls (same merged crowd mesh and shader).
- `crowd-looks-named.js`: named faces take options. Dolores has blue eyes and brows, Maeve very dark eyes, Man in Black a lowered angled hard brow and stubble block, Teddy stubble, Ford a white beard, Bernard dark-framed glasses. Show-people placeholders get the same default face.
- `hosts.js`: the six member hosts gain brows, a nose and a mouth beside their existing eyes.
- Test: `crowd-looks.test.mjs` accepts the `pln` shape and pins a face on every folk look.

## Triangle caps (not raised)
Folk: 192-216 before, 210-234 now, cap 240. Named and placeholder looks: max 336 before, 354 now (Major Craddock, Ellazo), cap 450. Delta is +18 per figure.

## Checks
- `npm test --silent`: 762 pass, exit 0. `python3 -I tests/audit_release.py`: ok (7/7).
- Shots (`?test=1&force3d=1`, swiftshader, camera 1.5 m and 3.3 m in front of the face): before-close/after-close and before-far/after-far, order Dolores, Maeve, Man in Black, Ford / Bernard, Teddy, townsfolk (folk-18). `after-low-close.png` is the low tier (no townsfolk there; last tile repeats Dolores). Walking and turning use the head part, so the face yaws with the head.
- Not verified visually: a walking or head-turning figure mid-motion, and the six hosts (code only).
