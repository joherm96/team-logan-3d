# Visitor sweep, release candidate 1140d08 (branch sweep-0415)

Built with tools/preview.py (minified release build), swiftshader, quality=high, test mode (time via __logan.step).
Evidence: visit.py (desktop 1280x800 and mobile 390x844, 50 shots each), tools/tour.py (72 stops x 4 views).
Raw runs in ~/Projects/logan-3d-wt/_runs/sweep-0415-{visit,tour,sheets}.
Console errors in both walks: none. Failed or 4xx requests: none. All scripted steps ran (travel to town build, host, 6 train stops,
dry-well/rail-bench/maze-hill/cemetery/ghost-nation, Mesa, Clementine, Ford, Peter Abernathy, Major Craddock; E at places and people; talk panel; M map;
Back to town; Skip to archive and back). Tour: 72 stops, 1 error (screenshot timeout at place-dreams S, slow frame, not reproduced as a visual bug).

## Ranked bugs

1. Townsfolk and host nametags show from hundreds of metres and through walls (the "tags from 200 m" case is still there).
   - Sees: standing at the Mesa wall, faint "Man in Black", "Pickett", "Walter - S1E1" tags float on the wall; the same view shows
     "Arnold", "Ford", "Bernard", "Elsie", "Juliet" through the wall from outside the room. Out in the desert (cemetery, maze hill, rail bench)
     "Kaylee Schmid / Ian Schwartz" (town hosts, 100+ m away) and "Peter Abernathy - S1E1" (85 m away) tags are readable.
   - Where: cast-* tour stops near the Mesa (-229,-171); lm-cemetery, lm-maze-hill, lm-rail-bench (tour sheet-lm, desk-22/24 shots).
   - Shots: 1-mesa-far-nametags-through-walls.png (tour sheet-cast3, row 4), 2-peter-tag-85m-from-railbench.png
   - Likely file: js/ui/nametags.js (distance fade/cull and occlusion; T62 declutter only covers the street).

2. Mobile top bar collides: "Skip to the archive" is clipped under the "Controls" button, and the compass strip (W / N / Town) is drawn on top of the LOGAN logo.
   - Sees: at 390 px "Skip to the a" cut off by Controls in every walking shot; compass letters over the logo when away from town.
   - Where: any WALK pose on 390x844; worst at train halts and far landmarks (mob-27 .. mob-40).
   - Shot: 3-mobile-skip-controls-overlap.png
   - Likely file: js/ui/compass.js, js/ui/hud.js, js/style (top bar layout at max-width 480).

3. Mobile Controls card is see-through and overlaps the HUD.
   - Sees: the Controls panel shows the "Press F or click Locations" hint and the "E Talk to Dolores" prompt through and on top of its rows ("Walk" / "Open a building" lines garbled).
   - Where: H / Controls on 390x844 in town. Shot: 4-mobile-controls-panel-bleed.png
   - Likely file: js/ui/help.js and its CSS (background opacity, z-index vs hint and prompt).

4. Mobile landmark / talk cards sit under world nametags and the Mute button.
   - Sees: the dry-well card text is crossed by the "Peter Abernathy - S1E1" nametag; the talk panel's last option ("Leave") and footer run under the prompt and Mute button on 390x844.
   - Where: E at the dry well (mob-21), talk panel at Clementine (mob-28, mob-36).
   - Shot: 6-mobile-landmark-card-under-nametag.png
   - Likely file: js/ui/nametags.js (hide tags while a card is open), js/dialogue panel CSS, js/ui/card.js.

5. UNCONFIRMED: desktop page reader showed a blank cream body after pressing E at Build 1 and at host Ian (header "BUILD 1 - The Saloon" only). The same step on mobile loaded the content. Test mode does not advance real time, so this may be iframe load lag under swiftshader; worth one real-time check.
   - Shot: 5-desktop-reader-blank.png. Likely file: js/interact/reader.js.

6. Minor: train ride was not reached by my script (second E pressed while the train was still arriving, so "Board" never took); the call and arrival work, prompts read correctly. Not a site bug; ride not verified.
7. Minor: the "Back at the gate" button stays on screen right after Back to town finishes (desktop 46, mobile 49 shots); small and reads as odd. Likely js/interact/landmarks.js.
8. Minor: Mesa interior floor and walls are very bright (near white-blue) against the dark night outside; large flat areas look blown out (cast sheets, Mesa stops).
9. Tour artifacts, not visitor bugs: place-* and street z26/z42 tour shots look into a wall because tour.py stands 8 m from the building centre, inside large facades.

## Looked fine
Landing and entry card (both sizes), Locations search "fort" (results and episode tags), travel to all stops, halts have signs and platforms, Sweetwater station with people,
cemetery/dry well/rail bench/maze hill props sit on the ground, map (M) with you-are-here and place list, archive and Skip to the archive pages, no walking-in-place or in-wall people seen in stills (motion not verifiable from stills).
