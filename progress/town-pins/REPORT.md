# town-pins: town map markers on phones

Bug: at 390x844 the town map (M) framed the whole plate (props such as the windmill stretch it), so the town was tiny and the 17 round markers stacked.

Fix (js/map/diorama.js): in MAP mode with camera aspect < 0.8, fit and aim the camera at the place positions (fill x 0.84, y 0.5) instead of the plate rim. Desktop and LANDING/FLY framing unchanged.

Test: tests/e2e/t65_map_mobile.py gains "all markers inside the viewport" and "no two markers overlap by more than 25%".
- Before fix: failbefore.txt, the overlap check FAILS (gate/host-ian 0.82, build-2/dreams 0.57, ...).
- After fix: passafter.txt, all checks PASS.
- Screenshots: before.png, after.png.
