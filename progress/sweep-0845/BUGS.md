# Visitor sweep 0845 of LIVE site (release f559069f)

Evidence: 0700 visit script plus reader-state probes and a Region/badge sequence; ?test=1, swiftshader, 1280x800 and 390x844. Raw: _runs/sweep-0845-visit (118 files, visit.json, run.log). tools/tour.py skipped as asked.
Console errors: none on either size. Failed or 4xx requests: none. Script steps that failed: none.
Looked at (image reads): desk reader t0 and t3, mob town map, mob region map, mob badge tapped, mob Ford panel, mob dry well card and approach, mob back-to-town. Not looked at: stockade card, other stops.

## Ranked bugs

1. "Back at the gate" button stays on screen after Back to town finishes (mobile, upper centre, under the top bar, over the sky). Same as 0415 #7 and 0700 #6; still present.
   - Shot: 6-back-at-gate-lingers.png (mob-54, also checked desk-53 step ran same path). Likely js/interact/landmarks.js or js/interact/threshold.js (button not hidden after returning).
2. Mobile approach to the dry well: the "E . Look at the dry well" prompt box is drawn behind/overlapping the Locations button (prompt bottom edge runs under the button's top edge, prompt and button visibly collide).
   - Shot: 5-dry-well-prompt-over-locations.png (mob-24). Likely js/interact/prompt.js (bottom offset on narrow screens vs the Locations button in js/ui/hud.js or locations.js).
3. Mobile region map, tapped badge ("Sweetwater . 14"): the popup sits on top of the map and hides place labels (Mesa, Dry well partly, Las Mudas/Pariah, Rail bench); it is clipped at the bottom of the plate, so the list shows only 3 rows (Dolores, Teddy, part of Man in Black) and needs scrolling; the Close link floats at the right with a large empty gap below the heading. Readable, nothing overlapping the buttons, but cramped.
   - Shot: 4-region-badge-list.png (mob-49). Likely js/map/region.js (popup size/position, max-height).
4. Mobile town map: the person-pin badges (numbers 1-8, letters) are still a tight overlapping stack in the middle of the map; each badge partly hides the next, so most labels are unreadable. YOU ARE HERE is no longer on top of them (it sits to the right), so that part is fixed.
   - Shot: 3-mobile-town-map.png (mob-46). Likely js/map/markers.js (pin spread) or js/map/people.js.
5. Mobile Ford talk panel: opaque dark card, ordered fine, no E prompt, nametags or Mute drawn on it. A faint silhouette of Ford's figure and the room still shows through the card background (very low contrast, text legible). Not a real overlap; cosmetic.
   - Shot: mob-34-E-p-ford.png in _runs/sweep-0845-visit.

## Status of 0700 bugs

| 0700 bug | Status now | Evidence |
|---|---|---|
| 1 Desktop reader blank cream body | FIXED. Shows "Opening the page..." (centered text on cream, header bar present), then the full Build 1 page at 0.3 s and 1 s and 3 s probes; iframe present, text only had the header at probe, but the page renders in the screenshot. | 1-reader-opening.png, 2-reader-page.png |
| 2 Desktop Locations "host" search timing out | FIXED. No failed steps; "host" travel and Ian reader ran. | visit.json, run.log |
| 3 Mobile nametag clipped at edge / Peter tag far away | FIXED for clipping: "Peter Abernathy . S1E1" is clamped inside the screen (right edge about 763 of 780 px). Tag still visible from the dry well at close range (expected). | 5-dry-well-prompt-over-locations.png |
| 4 Mobile map: Places list covers lower half, YOU ARE HERE over badges | FIXED. Places list collapsed to a header with "Show list", Region and Back buttons; YOU ARE HERE is clear of the markers. Remaining badge stack is bug 4 above. | 3-mobile-town-map.png |
| 5 Mobile talk panel / landmark cards see-through, overlaps | MOSTLY FIXED. Ford panel and dry well card are opaque, with no nametag, E prompt or Mute over them (Mute is not shown over the dry well card; Locations sits below it). Faint figure ghost on Ford panel (bug 5). Stockade card not rechecked. | mob-34, mob-25 |
| 6 Back at the gate stays | STILL PRESENT (bug 1) | 6-back-at-gate-lingers.png |
| 7 Mesa interior very bright | NOT RECHECKED in detail; Ford panel scene behind (mob-34) is pale blue/grey interior, still much lighter than the night outdoors. | mob-34 |
| 8 Busy town entry stack | NOT RECHECKED | |
| 9 Train | NOT RECHECKED beyond script steps (called, board, ride shots taken, no errors) | mob-42..45 |

## Update 2 checks
- Phone Region map: person pins grouped into badges ("Mesa staff . 11", "Sweetwater . 14", "2 people"), 8 clusters found at 390 px, 0 on desktop (wide plate, expected). Buttons "Back to the town map" and "People: on" are readable with no overlap. Tapping a badge opens a list (bug 3). Back to the town map works.
- Back to town from the far stop works (mode returns to WALK at x 0 z 84).
- Archive page and Skip to the archive: loaded, no errors.
