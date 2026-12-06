# station-call

## Station building
- Walking into the station's front door (west face, x 48.5) or pressing E near/facing it calls the train and hops the player onto the platform: (57.1, 60), facing north up the line (the way the train arrives). Prompt: "E · Call the train" (STR.keyCallTrain in js/interact/strings.js).
- Door zone: threshold.js now makes a zone for kind "station" too (same inward speed, cooldown, no firing on teleports; it never toasts). The station is not in the place registry (it is a layout prop): `buildStation(layout)` and `stationProvider` in js/interact/places.js; PRIORITY.station = 0 in pick.js. `interact.onStation(fn)` / `enterStation(via)` are the seam; js/train/index.js registers the handler (js/train/station.js, pure logic + DOM fade).
- Train already approaching, waiting or leaving: no second call (and E never boards from the building); the player only hops. Already on the platform: no move. The platform call post/prompt ("E · Call the train" on the platform, then "Board") is untouched.
- Hop: 0.3 s fade (pose changes at the midpoint), instant under prefers-reduced-motion.
- Tests: tests/unit/station-call.test.mjs (8), failing output on the original code in failbefore.txt, passing after. tests/e2e/t67_station.py: e2e-before.txt (8 FAIL) vs e2e-after.txt (ALL PASS). Screenshot after the hop: t67-after-hop-1280x800.png (player on the platform, train on the line in the distance).

## Halt facing (added item)
- Getting off at a halt now faces the halt's landmark (halts.js HALT_LANDMARK: forlorn -> fort-forlorn-hope, mudas -> las-mudas, pariah, endline -> end-of-the-line, escalante); a halt without one still faces the track. Positions come from data/landmarks.json, loaded in train/index.js. Region map and Locations fast-travel use `layoutHalts().stand`, so they get it too.
- Sweetwater's alight stand now faces west (the station and town) instead of east (the rails).
- Test: tests/unit/halt-facing.test.mjs (every halt stand within 30 degrees of its landmark); failbefore-facing.txt on the original code (forlorn 167 degrees off). Screenshot t67-alight-forlorn-1280x800.png: stockade ahead after alighting at Fort Forlorn Hope.

## Not done (outside .owned-files)
- js/map/region.js haltStand(): the Sweetwater branch (no halt layout) still faces the track, so Locations / map arrival at Sweetwater faces east. tests/unit/region.test.mjs asserts that (sin yaw < -0.99), so both need a change together.
- tools/ui_strings.py has no entry for the new "E · Call the train" string (audit_release passes without it).
