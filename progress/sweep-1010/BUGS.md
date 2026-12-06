# Visitor sweep 1010 of LIVE site (release d0789b87)

Evidence: visit script from sweep-0845 (1280x800 and 390x844, swiftshader, ?test=1) and tools/tour.py --only lm-mesa,lm-maze-hill. Raw: _runs/sweep-1010-visit, _runs/sweep-1010-tour.
Console errors: none. Failed or 4xx requests: none. Failed script steps: none (both sizes).
Looked at (10 image reads): mob dry-well prompt, mob town map, mob region badge sheet, mob maze-hill, desk Ford, desk Mesa, desk maze-hill, desk dry-well, tour Mesa S, tour maze E.
NOT done: Mesa exterior from ~20 m and a dedicated Ford's-office wall/ceiling pass. tour.py camera stands 8 m from the target, which for Mesa is inside the hall, so no exterior shot exists. Mesa verdicts below are interior only.

## Ranked bugs

1. Phone, toy maze hill: the "Back to town" button (bottom left) overlaps the "E . Look at the toy maze" prompt. Button covers the prompt's left edge and the text "the toy maze" starts right at the button edge. Same family as the dry-well prompt fix, but this button sits higher than Locations.
   - Shot: 2-mob-maze-back-to-town-overlap.png. Likely js/interact/prompt.js bottom offset, or the Back-to-town button position in js/ui (hud/landmarks).
2. Maze hill props are not readable at visitor distance. From the stop the "toy maze" is one pale lavender block with a dark lid (about 60 px wide on desktop, 245 px on a 2x phone at 8 m); no walls, corridors or tiny figures show. On desktop it looks like a plinth. Also bright pale-lavender against a dark maroon ground (the brightest object in frame).
   - Shots: 6-maze-hill.png, 2-mob-maze-back-to-town-overlap.png. Likely the maze-hill builder under js/world (landmarks) - scale the props up or add a visible maze pattern on the lid; tone down the block colour.
3. Mesa interior: the structure frame (pillars, beams, wall bands) is pale lavender and still the brightest thing around, with a hard pale roof edge against the dark sky (desk-30 glaring beams, tour S frame). Floor and walls are mid blue and calmer than in 0845, ceiling dark. Not blown out, but the big pale-blue wall panels (teal-blue glass, about #5a90b0) read as flat saturated blue slabs; not glaring now, but still the dominant colour in the view.
   - Shots: 5-mesa-interior.png, desk-30 in _runs/sweep-1010-visit. Likely the Mesa material set in js/world (mesa/lab builders): frame colour/emissive, beam material.
4. Phone region map, people badge sheet: sheet is below the map and ends above Mute (fixed), rows are readable. But the sheet clips its third row at the bottom (row 4 peeks, cut mid-border) and the help text ("Click a place you have found to travel...") is squeezed between the sheet and Mute at the very bottom with no gap. List needs scroll to reach all 14 names; no visible scroll cue.
   - Shot: 4-mob-region-sheet.png. Likely js/map/region.js (sheet max-height, bottom padding).
5. Phone town map: markers 1-6, 7/8 faded (locked) and A-N letters readable; person badges J, N, A, N, K, L no longer stack. Minor: the town fills only about 70% of the view; the Places panel (Show list, Region, Back to the town) takes the lower 25%. Faded 7 and 8 are pale on dark roofs and hard to read (intended locked look).
   - Shot: 3-mob-town-map.png.

## Status of 0845 bugs

| 0845 bug | Status now | Evidence |
|---|---|---|
| 1 "Back at the gate" button lingers after Back to town | NOT RECHECKED in image (script steps ran, no errors). A "Back to town" button is visible bottom left during walking; not seen at the gate | 2-mob... (not the gate shot) |
| 2 Mobile dry-well prompt overlaps Locations | FIXED. Prompt box sits clear above Locations and Mute with a gap of about 30 px (780 px-wide frame) | 1-mob-prompt-dry-well.png |
| 3 Mobile region badge popup covers map, cramped | MOSTLY FIXED. Now a sheet below the map, labels all visible, 2-column rows readable, ends above Mute. Remaining: clipped third row, help text tight (bug 4 above). Row-tap travel not exercised | 4-mob-region-sheet.png |
| 4 Mobile town map badges stack | FIXED. Numbered and letter badges are separate and readable; YOU ARE HERE on the right, clear of markers (touches the building edge only) | 3-mob-town-map.png |
| 5 Ford panel faint ghost | NOT RECHECKED |  |
| 0700-7 Mesa very bright | IMPROVED, not gone: pale frame and blue panels remain (bug 3); big glass wall no longer glaring white | 5-mesa-interior.png |

## Update 3 changes seen
- E prompt placement on phone (dry well): fixed.
- Town map markers: fixed. Region sheet: fixed layout.
- Mesa: colours calmer inside. Exterior unchecked.
