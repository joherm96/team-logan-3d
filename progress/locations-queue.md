# Location detail queue (Jonah, Dec 6 11:58): every place outside the town, one item each

Each item = one agent, in its own worktree:
1. Explore: screenshots at the stop (4 directions, 8 m and 25 m), what is there, what is broken (floating, sunk, clipping, glare, empty, wrong facing, unreadable), what the scene in the show had there (S1/S2 only, sourced to episode; no invented quotes or dialogue).
2. Fix every bug found and add scene detail (props/set dressing from that scene, merged into the landmark's existing mesh; budget per place).
3. Before/after shots, unit or e2e check where possible; lead looks before merge.
Run 2 at a time. Order = where visitors go first.

| # | Item | Kind | Scene (from data) | Status |
|---|---|---|---|---|
| 1 | Rail bench | landmark | Teddy steps off the train (S1E1) | merged 12:47 |
| 2 | Dry well | landmark | Peter Abernathy finds the photograph (S1E1) | merged 12:16 |
| 3 | Sweetwater halt (town platform) | train stop | - | merged 12:48; included: region.js haltStand Sweetwater still faces the track on Locations/map arrival (+ region.test.mjs), ui_strings entry for "Call the train" |
| 4 | Old graveyard | landmark | field of crosses (S1E5) | merged 12:53 |
| 5 | Maze hill / toy maze | landmark | Dolores digs up the maze box (S1E10) | merged 12:58 (card reworded to wooden maze on a table) |
| 6 | The Mesa | landmark | Mesa lab | merged 13:15 (furniture bug was already fixed overnight 1f06440; new regression test) |
| 7 | Las Mudas | landmark | Lawrence's daughter draws the maze (S1E4) | merged 13:01 |
| 8 | Las Mudas halt | train stop | - | merged 13:07 |
| 9 | Pariah | landmark | Union soldiers at the gates (S1E5) | merged 13:20 (+ halt freight car, El Lazo off sign) |
| 10 | Pariah halt | train stop | - | merged 13:14 |
| 11 | Escalante / buried church | landmark | Dolores beneath the white church (S1E10) | merged 13:21 |
| 12 | Escalante halt | train stop | - | merged 13:43 |
| 13 | Fort Forlorn Hope | landmark | Craddock's Confederados (S2E2) | merged 14:01 (Jonah's floating roof fixed: barracks roof on walls, tower cab) |
| 14 | Fort Forlorn Hope halt | train stop | - | merged 13:57 |
| 15 | End of the Line | landmark | Ghost Nation masks on poles (S1E7) | merged 13:47, WEAK: masks still tiny dark squares, 2nd pass merged 14:23 (big readable masks) |
| 16 | End of the Line halt | train stop | - | merged 14:25 |
| 17 | Ghost Nation camp | landmark | Akecheta's maze stone (S2E8) | merged 13:44 |

## After the 17 places (Jonah, Dec 6 12:15)
| # | Item | Notes | Status |
|---|---|---|---|
| 18 | More detail on every character's face (running claude 54f0) | eyes, brows, mouth, hair/hat edges, facial hair where the show has it; must stay inside the crowd shader/draw budget | queued |
| 19 | Small places, more detail (running gemini 1077) | town nooks and in-between spots (alleys, porches, gate, corral, water tower, windmill, fence lines) | queued |

## Follow-ups found during place passes
- Maze hill: toy-maze table and dig scene have no collider (walk-through); add a 1.4 x 1.4 rect at MAZE_HILL.pedestal in js/world/solids.js.
- Maze hill: hill-top maze inlay and cairn ring are low contrast at 25 m at night (biome-kit). FIXED (maze-inlay, contrast 1.03 -> 4.84).
- Las Mudas: the red cantina-sign prop (scenes.js) shows a blank back from the E/W sides.
- Escalante: the buried-church landmark is at (-395, 398) but its halt is at (-380, -380), 780 m apart (looks like a z sign slip). Getting off at Escalante faces empty desert. Fix: move the church (landmarks.json, trails.js, ambient.js, solids) next to its halt, or move the halt + spur. FIXED 4268669 (moved to 35 m from halt).
- Fort Forlorn Hope (Jonah 13:42, live): big building's roof floats above its walls on posts, gap of sky. Sent to Fort agent 8489.

## Idle-time detail rounds (CANCELLED by Jonah Dec 6 19:30: after the current queue, do no more work)
When fixes and sweeps are done and a slot is free, run one detail pass per place, rotating (train stops, landmarks, Mesa, then small places; NOT town builds, host houses or Ghost Nation camp, removed by Jonah). Same brief as loc-brief.txt: before/after shots looked at by the lead, scene details tied to a S1-S2 episode (unsure = skip), no invented dialogue, <= +2500 tris and +0 draw calls per place. Every 4 merged passes: frame-time check on the low tier and the release size audit; stop adding if either is over budget.
Round 2 order: halts -> landmarks -> Mesa interior. (Jonah Dec 6 evening: NO more-life passes for town builds 1-8, The Dreams, The Cornerstone, host houses or the Ghost Nation camp; removed from queue.)

## Round 2 "more life" (Jonah 15:46: all sites look empty; brief _runs/life-brief.txt, +2-4k tris each)
Order: Fort (fort-detail2, running) -> Pariah (running) -> Las Mudas (running) -> Escalante -> Ghost Nation camp -> End of the Line -> Mesa -> graveyard -> dry well -> rail bench -> maze hill -> halts (Sweetwater, Las Mudas, Pariah, Escalante, Fort, End of the Line).
Keep 2-3 running at once; start the next the moment one merges.
- Mesa: name tags show through the glass walls from outside (seen in life-mesa 25 m shots). Backlog.
- Mesa: a dark green pyramid (biome scatter) stands just west of the lab. Backlog.

## Queue change (Jonah, Dec 6 evening)
Removed: town builds 1-8, The Dreams, The Cornerstone, host houses, Ghost Nation camp more-life passes. Remaining: Sweetwater halt (running), Las Mudas halt (running), then backlog bugs.
