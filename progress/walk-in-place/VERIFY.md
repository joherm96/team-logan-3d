# VERIFY: walk-in-place

PASS

Harness: /tmp/wipx/shot.py (Playwright, swiftshader, ?test=1&force3d=1&quality=high), 6 frames 0.3 s apart, main (git archive copy) vs branch 4a3bde5.
Files: before-{0..5}.png, after-{0..5}.png (front view from (-3.5,37), yaw 1.57), before-strip.png / after-strip.png (3x2 tiles, not a single row),
before-side-strip.png / after-side-strip.png and side-compare.png (side view from (-8,33.5), yaw pi, cropped on her; top row main, bottom row branch).

## Front view (folk-16 faces the camera)
- before: no broom; body still, arms hang at sides, nothing reads as sweeping.
- after: a straw broom is visible at her right hand, handle running down to bristles at floor level, bristle head moves a little between frames. Arms stay together. Legs/skirt still in both.
  The front view hides the fore-aft stroke (shader only rotates about x), so it is weak evidence; the side view settles it.

## Side view
- before: both arms hang and the arm angle shifts between frames (opposite-phase swing), no broom.
- after: broom clearly in her hand, handle from the hand to the floor, bristles on the ground. Across the 6 frames the broom swings toward and away from her body (bristles forward of the skirt in frames 3-4, behind/under in 1,2,5,6), the forearm moves with it, so hand and broom stay attached. Legs and skirt do not move. No floating or visible clipping beyond the bristles brushing the skirt hem at the back of the stroke.

## Defects / notes
- Minor: at the back of the stroke the bristles pass through the skirt hem (small overlap, barely visible).
- The stroke is fore-aft (toward/away from body), not side to side; a known limit from REPORT.md.
- Broom on non-sweepers: not exhaustively checked. In the side frames the other figures in the background show no brooms, but they are tiny/distant. Unit tests in REPORT.md cover the flag.
- Both arms moving "together": in the side view only the near arm is visible, so the in-phase claim is judged from the front view (arms level) and the unit test.
