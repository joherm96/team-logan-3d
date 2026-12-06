# fix-cast-e handoff

Status: done. Commit on branch fix-cast-e (from main 7f24a8c). Not pushed or merged.

Root cause (T30 and T45 share it, T45 has a second one):
- A ground click aimed at the Man in Black's lane (street centre x 0, z 60..16) resolves to him in clickedFigure (js/dialogue/index.js:171), click resolver at :139 opens TALK. T30 clicked (0,60) from (0,90); T45 stood on his anchor and clicked the screen centre. TALK hides #help-btn and blocks the door half.
- T45 also: the cast adds a legitimate Talk/E help row (offerRow, js/dialogue/index.js:148); EXPECT lacked it, and the help.addRow check reused id talk.
- Door E/click and the place-over-person tie rule were not at fault.

Fix (tests only): T30 steps ~25 s so he walks past the target; T45 faces the gate, EXPECT has talk, hook test uses id wave (13 rows). New tests/unit/dialogue-street-click.test.mjs pins the click rule and door clearance (it also passes on 7f24a8c: no product bug).

Results: quick 27 PASS, 0 FAIL, 5 MISSING (known); npm test 531/531.
