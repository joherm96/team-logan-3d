# P3-12 handoff (train at Sweetwater)

Status: done and committed on p3-12-train (not pushed, not merged). npm test, t51, T32, T40 pass.

Built: js/train/controller.js (pure logic, state machine idle/approach/dwell/depart/pass/fade, yield rule, far pass),
train.js (merged toon mesh + glow mesh, cars posed in the vertex shader, 1,736 tris, 2 calls, 1 on Low),
index.js (prompt provider kind "board", world.register WALK+RIDE, bus cues + caption toasts, help row via hook, hooks
train.state, test-only train.at and train.ghost), data/train.json, unit tests train-call and train-mesh, e2e t51_train.py.

Known differences from SPEC:
- Spawn is tier fog far + 20 m (about 360 m on High), so run-in is about 9-10 s with cruise up to 55 m/s.
- The player cannot stand on the rails (walkable area ends at x 59.6), so t51 uses the train.ghost hook for the yield rule.
- Help row added through the help.addRow hook; js/ui/help.js untouched.
- Not built: wheel spin (static wheels), smoke puffs, repeating clatter, reduced-motion check, day-rig screenshot.

Next: riding and other stops hook onto the train:board event and ctl.state().
