# landing-night report

Landing overview is now night-themed; camera, framing and card are unchanged.

Shots (1280x800, swiftshader, high tier): before-landing-card.png / before-landing-nocard.png (original code),
after-landing-card.png / after-landing-nocard.png, after-walk-2s.png (2 s into WALK: normal night fog, moon, lit street).

## What changed
- js/style/lighting.js: new RIGS.landing = night rig + fog 0x844d58 near 90 / far 1700 (warm horizon band, whole view reads) + a
  warmer, slightly brighter hemi ground (lifts the flat navy plane; river, buttes, track, town all read). api.look = "landing" while
  api.rig stays "night", so lanterns, windows, stars and moon behave as night. applyTier only clamps fog far on the normal night look.
- js/mode.js: rigFor("LANDING") = "landing" (MAP still day, everything else night). The next setRig("night") (end of FLY_IN) restores fog 25 / tier far.
- js/world/town.js: setRig accepts "landing" (state.look, world.look getter); everything else keys off state.rig = night.
- js/map/diorama.js: isDay() still counts the landing as the diorama overview (table fallback and header view); test hook
  `__logan.ext("rig.look")()` -> {rig, look, fog}.
- Tests: t44_landing_far.py (rig/look/fog checks in LANDING and after entering WALK; "plain ground" metric retuned for a dark frame:
  tolerance 14, limit 0.8, because the old 40/0.6 would count the dark sky as ground), tests/unit/mode.test.mjs (rigFor LANDING = landing).

## FLY_IN
The fade to black is KEPT (0.7 s, unchanged). It is no longer needed for the day to night switch, but it also hides the camera cut
from the overview to first person at its midpoint; removing it would pop. The rig switch at the midpoint is now only fog and hemi.

## Numbers
- Own JS gzip 197,732 B (cap 205,000).
- Landing high tier: calls 80 -> 87, triangles 76,132 -> 78,152. This is NOT same-or-lower: it is the cost of the lit night town
  (window glow, lantern pools, stars/moon, shadow pass), which the owner asked for. Well under the test caps (high 120).
- WALK fog after entering: [25, 320] colour 1f2a4a (normal).
- Moon: night moon is not inside the landing frame (camera faces north from the south, unchanged), so it is not visible there; it is in WALK.

## Verification
- t44_landing_far.py: failed on original code (failbefore.txt, 6 new checks fail), passes after (t44-pass.txt, 63 PASS).
- npm test --silent exit 0; python3 -I tests/audit_release.py ok (7/7).
- Not checked: phones (untouched by design), real-GPU frame time.
