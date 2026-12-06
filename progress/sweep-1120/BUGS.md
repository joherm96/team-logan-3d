# Visitor sweep 1120 of LIVE site (release 764e17c9)

Evidence: one run of a trimmed 0845 visit script (swiftshader, ?test=1) at 1280x800 and 390x844 (2x touch). Script/log/all shots: _runs/sweep-1120-visit/ (visit.py, out/*.png, out/visit.json) and _runs/sweep-1120-visit.log.
Console errors: none (both sizes). Failed or 4xx requests: none. Failed script steps: none.
Looked at (8 image reads): mob maze prompt, mob maze after walking back, desk maze prompt, mob E card, mob region sheet, mob back-after-4s, mob dry-well prompt (plus this list's copies).
NOT done: tapping a NAME in the region sheet (the script's first sheet button was "Close", so it only closed the sheet; travel from a name is unverified). Desktop region badge sheet (script found 0 [data-cluster] on desktop; not investigated). Desk shots other than the maze prompt were not opened.

## Ranked bugs

1. Phone region sheet (minor): the sheet shows 3 whole rows now, but the third row sits flush on the sheet's bottom border (about 2 px of gap) and there is no scroll cue for the other 12 names (scrollHeight 342 vs clientHeight 170). A visitor can think Sweetwater has only 6 people.
   - Shot: 4-mob-region-sheet.png. Likely js/map/region.js (sheet max-height / padding-bottom at line ~242, add a fade or "more" cue).
2. Phone region view (cosmetic): with the sheet open there is a dead dark band (about 250 px of 844 on a 2x shot, y 250-500) between the People button and the map plate.
   - Shot: 4-mob-region-sheet.png. Likely the plate vertical placement in js/map/region.js.
3. Phone maze hill (cosmetic): after walking back 4-5 m the toy maze shrinks to a ~80 px sliver on the horizon (mob-08 in _runs/sweep-1120-visit/out). Fine at the stop, so low priority.

Nothing else found. No new regressions.

## Update 5 checks

| Check | Result | Evidence |
|---|---|---|
| Toy maze reads as a maze toy (table + raised pattern), desktop | PASS. Wood table, dark band, pale slab with a raised spiral maze pattern | 2-desk-maze-prompt.png |
| Same on phone, framing | PASS. Fills the frame at the stop, pattern clear, nothing cropped | 1-mob-maze-prompt.png |
| "E . Look at the toy maze" opens the card | PASS (phone shown; desktop step ran with no error). Card "The Maze Hill: Dolores digs up the maze box", Esc/Close | 3-mob-maze-card.png |
| Phone prompt clear of Back to town / Locations / Mute at maze hill | PASS. Prompt sits above Back to town with a gap of about 30 px | 1-mob-maze-prompt.png |
| Same at dry well | PASS. Clear above Locations and Mute (Back to town not shown there, near town) | out/mob-03-prompt-lm-dry-well.png |
| Region sheet ends on whole rows, help text hidden | PASS. 3 whole rows, hint display none (queried), sheet ends above Mute | 4-mob-region-sheet.png |
| Tap a name travels | NOT TESTED (see above) | |
| "Back at the gate" gone after 4 s real time | PASS. No Back to town button and no toast text anywhere in the DOM (visible-text query empty), both sizes | 5-mob-back-after-4s.png |

## Status of 1010 bugs

| 1010 bug | Status now | Evidence |
|---|---|---|
| 1 Phone: Back to town overlaps maze prompt | FIXED | 1-mob-maze-prompt.png |
| 2 Maze props unreadable, one pale block | FIXED (table + visible maze pattern, calmer beige). Shrinks to a sliver when walking away (bug 3 above) | 1-, 2-mob/desk |
| 3 Mesa interior pale frame, blue panels | NOT RECHECKED this sweep | |
| 4 Region sheet clips third row, help text squeezed | MOSTLY FIXED: whole rows, hint hidden. Remaining: no scroll cue, tight bottom (bug 1 above) | 4-mob-region-sheet.png |
| 5 Phone town map 70% fill / faint locked 7 and 8 | NOT RECHECKED (intended look) | |
| 0845 "Back at the gate" lingers | FIXED, confirmed at 4 s real time | 5-mob-back-after-4s.png |
