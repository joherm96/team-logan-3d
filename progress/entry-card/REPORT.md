# entry-card report

- Click anywhere on the landing scene (not on buttons, links, Skip, Mute dock) or press Enter/Space enters the town like the button. Other keys do nothing. Note now reads "Sound on · click anywhere or press Enter" ("Sound off" when muted).
- Phones (max-width 700px, or coarse pointer with no fine pointer): card shows "Built for computers. Please visit on a laptop or desktop.", the main button and note are hidden, a small "Enter anyway" link enters; click-anywhere/keys are off there so a stray tap does not skip the notice. Skip to the archive stays.
- Test: tests/e2e/t68_entry.py. failbefore.txt (original code): FAIL on note, click, Space, Enter, phone notice, then crash on missing Enter anyway. pass.txt: all PASS.
- Unit test entry.test.mjs updated. npm test exits 0 (the chunks build-time test is load-sensitive and failed twice on the busy machine, passed on rerun).
- Shots: desktop-card.png, phone-notice.png.
