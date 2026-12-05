# P3-06 handoff (talk loop): DONE, commit 2e801e5 on p3-06-talk

Status: npm test 485 pass; t46 all pass; t40, t42, t45 pass. Not pushed or merged.

Decisions
- No world.pause() in TALK: sim, train and weather already stop outside WALK. A world module (runIn TALK) in js/dialogue/index.js eases the camera, types text and turns the held figure.
- One panel state per node (narration and spoken lines typed together), not separate beats.
- Farewell stays 1.5 s then closes; any key or Goodbye skips.
- Help row "E · Talk" is added only once a talkable exists (t45 checks the exact key set).
- Prompt string lives in talkable.js, not strings.js (ui_strings.py parity).
- No history entry or Back handler for TALK (risk to reader history).

Changed files
js/dialogue/{talkable,panel,index}.js (new), js/world/crowd.js (setTalkable, talkables, hold, release, held, holdTick), js/ui/hud.js, js/main.js:133, tests/unit/talkable.test.mjs, tests/e2e/t46_dialogue.py

Failing tests: none.
Next step: P3-07 places named figures and calls crowd.setTalkable(id, {name, char}). Click-on-figure path has no e2e yet.
