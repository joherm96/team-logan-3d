# Ghost Nation camp — more life pass

Final geometry: 509 → 2,937 triangles (+2,428), zero additional draw calls. The existing scene-prop budget assertion now permits exactly 2,937 triangles for Ghost Nation; other places retain their prior limits.

Scene grounding uses Season 1–2 episode knowledge, not newly retrieved reference images. S2E8 *Kiksuya* establishes the hide-shelter camp, domestic life and hearths; S1E2 *Chestnut* and S2E3 *Virtù e Fortuna* establish Ghost Nation riders and their horses. Placement and low-poly proportions are interpretive, not a frame-exact reconstruction.

Details: household ground hides, rolled bedding, woven baskets, tied hide bundles, ember beds and flame tongues, hearth sitting hides, seated dark figures, and two horses with riding blankets/saddles. All added through the existing vertex-coloured scene mesh. No dialogue, card text, signs or new materials.

Unsure items skipped: dogs, chickens, written signs, specific ceremonial designs, and a hitching rail. No smoke helper exists in this checkout; no new per-frame smoke system was introduced.

## Defects found → fixed

- Empty ground between six shelters → six household clusters, four seated silhouettes, and a central pair of hide-working stations with four water jars (S2E8).
- Fire bases read as cold dark rocks with pinprick glow → three visible orange ember beds and bright yellow/orange flame groups, plus sitting hides (S2E8).
- Cooking tripod poles lean outward → reversed their lean toward the kettle, without moving the hearth (S2E8).
- Rider context absent from the camp → two static horses with riding equipment, placed east of the interior; matching physical colliders leave the plaque approach and Akecheta clear (S1E2, S2E3).
- No floating/sunk figures, people intersecting props, incorrect tags, missing prompts or glare were evident in the inspected views. Existing card text and labels remain unchanged.

## Visual evidence

All 1280×800 before/after poses match: Locations arrival, N/E/S/W at 8 m around the plaque, S/E at 25 m around the camp, an interior pose 8 m from camp center, and an E-card shot. Every tile of the first after revision (+2,112 triangles) was inspected, with arrival and interior also inspected at full resolution. The final center work-area addition (+316 triangles) has not been captured; its run was cancelled while queued at the delegation limit. The saved after contact sheet depicts the inspected first revision. Browser error collection is empty; arrival exposes the Ghost Nation E prompt and E opens the correct card.

- [Before contact sheet](before-contact.png)
- [After contact sheet](after-contact.png)
- Raw before shots: `/Users/jonahherman/Projects/logan-3d-wt/_runs/life-ghost-1206/before/`
- Final after shots (unfinished; queued run cancelled at delegation limit): `/Users/jonahherman/Projects/logan-3d-wt/_runs/life-ghost-1206/after-final/`

## Validation

- Scene geometry, terrain seating and budget: 5/5 tests passed.
- Release audit: 7/7 passed; own JS gzip 214,197 B.
- Full suite: NOT PASSED. Earlier runs: 774/778, with the known chunk timing flake and three minifier failures because system Python lacks `-P`. The corrected run (Homebrew Python shim, serial test execution) was cancelled while queued at the delegation limit. Shared lock holder: pid 37351, main-worktree `tests/run.py quick`. Rerun full suite and final shots before claiming acceptance.

The final additions passed the scene tests and release audit. The completed before/after raw shots are in `before/` and `after/`; the final unrendered code revision adds two central hide racks, work hides and four jars. No tasks remain running from this job.
