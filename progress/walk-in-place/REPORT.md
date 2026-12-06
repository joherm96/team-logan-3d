# walk-in-place report

## What folk-16 is
Townsperson in data/town.json crowd.figures, post [-8,37,90,"sweep"], look rancher-1 (navy gown). State "post", action "sweep".

## Root cause
crowd-sim.js pose(): a sweeping figure got armAmp 1.25*swing with sweepPhase at 0.8 Hz. The shader (crowd-shader.js) swings the two arms in opposite directions (part 4 = +sin, part 5 = -sin), which is a walk arm cycle. No broom was drawn, so a still body with legs planted (legAmp was already 0, skirt does not move: only legs and bob read legAmp) looked like walking in place.

## Other figures with the same problem (found by the new test, 60 s sim)
- folk-17 / folk-18 (lean posts): not affected (armAmp 0, legAmp 0).
- 10 walkers (folk-01,02,05,06,07,10,12,13,14,15): pose() used the commanded speed f.sp, so a walker held still by a wall, queue or the player kept legAmp 0.35 and swung arms with no displacement. Now gait needs the speed actually achieved (smoothed moved/h, f.act > 0.1).
- folk-03, folk-04 (dwell): legAmp decayed from the last stride at only 0.25/s, so legs still showed motion amplitude for seconds after stopping. Decay is now 2.5/s when not walking.

## Fix
- Sweeping: armSync = 1 so both arms swing together (shader row 3 x, new); f.broom flag; broom drawn as an instanced mesh (crowd:brooms) rigid with the right arm, swept with sweepPhase. Broom hidden when not sweeping; a held (talking) figure stops sweeping.
- Gait gated on real displacement; legs settle quickly.
- Note: both arms swing fore-aft (the shader only rotates about x), so the stroke is toward and away from the body, not sideways.

## Files changed
js/world/crowd-sim.js, js/world/crowd.js, js/style/crowd-shader.js (added to .owned-files; needed for the arm sync channel), tests/unit/walk-in-place.test.mjs (new), progress/walk-in-place/*.
crowd-looks-named.js not touched.

## Evidence
failbefore.txt: new test fails on main (2 of 2 sim tests fail). After: 592/592 unit tests pass (/tmp/wip-unit.log).
Not checked: visual look of the broom in a browser.
