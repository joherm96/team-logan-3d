# egg-return

Cause (confirmed): places.js emitted threshold.opened(id) for every place:open regardless of via; threshold.modeEnter on READER->WALK always returned the place approach pose and places.js setPose()d it. A dialogue reply `open` (via "dialogue") therefore teleported the player to the building.

Fix: threshold.opened(id, {via, pose}) stores the pre-open pose when via is "dialogue"; modeEnter returns that pose instead of the approach. places.js passes e.via and controls.pose() on place:open. Door / E / click routes unchanged.

Fail-before: progress/egg-return/failbefore.txt (unit test fails on main; T70 on main: player ended 29.92 m from Arnold, 0.0 m from the host-jonah approach).
Tests: tests/unit/threshold.test.mjs (new case), tests/e2e/t70_egg_return.py (registered in tests/run.py as T70). T70, T46 pass; npm test 775/775; audit_release ok (7/7).
Screenshots: before-fix.png (teleported to the building), after-fix.png (still next to Arnold, "Talk to Arnold" prompt).
