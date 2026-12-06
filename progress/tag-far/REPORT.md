# tag-far report

## Finding 1: far Peter tag (85 m) is NOT reproducible in code
js/ui/nametags.js:311 culls every cast/fig entry beyond CAST_RANGE (40 m) using the live figure position (e.fig.x/z, line 308)
and the camera pose. Peter (data/cast.json anchor [-40,-44]) is registered by syncCast (line 226-236) as e.cast = true with e.fig set.
No second tag path exists: "Peter Abernathy - S1E1" is only built by castLabel (line 193). tests/unit/tag-far.test.mjs test 1 puts Peter
at the dry well, viewer at the rail bench (45,-40), 85 m, 8 headings: no tag shown, on the original code too (passes before the fix).
Evidence from the sweep image progress/sweep-0700/2-mobile-peter-tag-clipped.png: Peter stands a few metres from the camera
(the "E Look at the dry well" prompt is up), so the tag there is in range, and the tag is fully visible (no clipping) in that image.
The raw desk-19/20 shots are not in the repo, so the 85 m claim could not be checked; likely a mis-measured distance. No range change made.

## Finding 2: no edge clamp (real)
Tags were centred on the projected head x with no viewport clamp (old js/ui/nametags.js ~line 338 `const x = Math.round(e.sx)`),
so a wide tag near the left/right edge on a 390 px phone is clipped. Test spans 222..510 on a 390 px view on the original code.

## Fix
js/ui/nametags.js: x is clamped to [w/2, viewW - w/2] (centred if wider than the view) using the already-measured card width;
overlap/declutter and placement use the clamped x. No allocation added.

## Tests
tests/unit/tag-far.test.mjs: 2 tests. On original code: 1 pass (range), 1 fail (clamp), saved in progress/tag-far/failbefore.txt.
After fix: 2 pass. npm test --silent exits 0 (see commit run: 692+ tests, 0 fail).
