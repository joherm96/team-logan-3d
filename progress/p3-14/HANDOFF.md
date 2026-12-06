# P3-14 handoff

Status: done and committed (e6ffa93 on p3-14-landmarks). Not pushed or merged.

Built: js/interact/landmarks.js, js/ui/card.js, js/ui/compass.js, data/landmarks.json, store `found`, HUD "Back to town" (B), main.js import.
Tests: npm test 511 pass; t50, t45, t46 exit 0. Screenshots in /tmp/p314/t50-*.png.

Notes for the lead:
- Test landmarks sit inside the walkable box (r ~73-80 from ORIGIN) because the radial limit flag is off; r 120-140 is unreachable until P3-10 flips it. t50 lowers the far radius via the test-only hook landmarks.fixture({farR}).
- The B help row is added through the help.addRow hook on first far visit (static rows would break t45).
- Test entries (test:true) load only with ?test=1.
- tests/unit/store-bus.test.mjs key list updated for logan3d.found.
- Not done: string lint run, real places, ui_strings.py entries.
