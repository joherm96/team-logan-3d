# Visitor sweep of LIVE site, release 2233b7cb (branch sweep-0700)

Evidence: visit script (copy of sweep-0415 visit.py, live URL, ?test=1, swiftshader) at 1280x800 and 390x844; tools/tour.py on the live URL (72 stops, 0 errors, 466 s).
Raw: _runs/sweep-0700-visit (100 shots + visit.json), _runs/sweep-0700-tour, _runs/sweep-0700-sheets.
Console errors: none on either size. Failed/4xx requests: none. One script step failed on desktop (travel "host": Locator.fill timeout 30 s, see bug 3).
Caveat: stills only; test mode does not advance real time; the M map I opened is the town map (Region toggle not clicked), so the
new region-plate person-pin clustering on narrow plates is NOT verified. Town-map pin cluster seen on mobile is reported as bug 4.

## Ranked bugs

1. Desktop page reader opens blank cream body (header only) after E at Build 1 and at host Ian. Same on mobile loads content fine. Same as 0415 #5, still present on live.
   - Where: desk-09 (Build 1 reader), desk-11 (Ian Schwartz). Shot: 1-desktop-reader-blank.png. Likely js/interact/reader.js (iframe load / test mode time). Needs one real-time check on a normal browser.
2. Desktop "Locations" search step for "host" failed (input fill timed out) right after the blank reader, so the reader may have kept focus/overlay and blocked the search box, or the Escape did not close it.
   - Where: desktop, after E at Build 1 then Escape, then F. Likely js/interact/reader.js close handling or js/ui/locations.js focus. Related to 1.
3. Mobile world nametag clipped at screen edge: "Peter Aberna" cut off; also Peter Abernathy tag is still visible from the dry well/rail bench region (0415 #1 tags-from-distance, softened but present; "Peter Abernathy - S1E1" legible at ~85 m on desktop desk-19/20).
   - Where: lm-dry-well, lm-rail-bench. Shot: 2-mobile-peter-tag-clipped.png. Likely js/ui/nametags.js (edge clamp, distance cull).
4. Mobile map: the Places list covers the lower half, and the town person-pin badge cluster sits directly under the "YOU ARE HERE" label so the label overlaps the badges and they are hard to read.
   - Where: M on 390x844 (mob-42). Shot: 3-mobile-map-cluster-under-list.png. Likely js/ui/map.js (list height / label placement).
5. Mobile talk panel: Ford's dialog is semi-transparent over the 3D scene and the "Leave" row / footer run into the "Talk to Ford" prompt and Mute (0415 #4 partly present); landmark cards (dry well, stockade) are see-through with the name tag drawn through the text.
   - Where: mob-30 (Ford), mob-32 (dry well card), mob-34 (stockade card). Shot: 4-mobile-controls-talk-map-back.png (panel 2). Likely js/dialogue panel CSS, js/ui/card.js, nametags hidden while a card is open.
6. "Back at the gate" button remains on screen after Back to town finishes (desk-45, mob-46). 0415 #7, still present. Shot: 4 (panel 4). Likely js/interact/landmarks.js.
7. Mesa interior is still very bright (pale blue-white floor, ceiling) against the night world. 0415 #8, still present though somewhat less blown out. Shot: 5-desktop-mesa-bright.png.
8. Desktop town view at entry: Ian's quote card, nametags and "Press F..." hint stack in the same upper-centre area (desk-03/04); readable but busy.
9. Train: halts, call, board and arrival work; "Board" was reached on both sizes (mob-38/39, desk-38/39 train visible), ride views are mostly empty dark desert (expected at night).

## 0415 bugs: status
1. Nametags through walls / from afar: mostly improved (Mesa interior and cast stops show few through-wall tags); distant Peter tag still readable (bug 3). Partly fixed.
2. Mobile top bar "Skip to the archive" clipped under Controls and compass over logo: FIXED (mob shots 4-50 show Skip fully visible, compass strip below the bar).
3. Mobile Controls card see-through / overlapping HUD: FIXED (mob-06 shows opaque Controls with no hint bleed; Controls label itself is only the toggle button).
4. Mobile cards under nametags / Mute: PARTLY present (bug 5).
5. Blank desktop reader: STILL PRESENT (bug 1).
6. Train ride unreached: now reached (board prompt seen).
7. Back at the gate stays: STILL PRESENT.
8. Mesa too bright: STILL PRESENT (reduced).
9. Tour artifacts: not rechecked.

## Looked fine
Landing and entry card both sizes, Locations list and search, travel to town build, host, 6 train stops, landmarks (dry well, rail bench, maze hill, cemetery, ghost nation), Mesa, 3 people; E prompts and episode tags; archive and Skip to archive and return; desktop map with you-are-here, route and visited markers; tour: 72 stops, 0 errors.
