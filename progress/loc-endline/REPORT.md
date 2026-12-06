# End of the Line

Inspected 1280×800 Playwright captures at 8 m north/east/south/west, 25 m north/south, Locations arrival and the E card, before and after. Contact sheet order is arrival, card, N, E, S, W, far N, far S. All eight views on each sheet were inspected.

## Defects found → fixed

- Five small dark mask silhouettes were difficult to read from arrival and across the overlook → enlarged their silhouettes and pale stripe, extended the display with four additional mask poles.
- Lookout bars shared the lowest post height; uphill posts protruded above the top bar → individual spans follow their adjacent post heights.
- Generic prompt/location label “the lookout rail” obscured the destination name → “End of the Line overlook”. Card text is unchanged.
- No floating bases, buried masks, prop/people intersections, glare, missing prompt, or wrong arrival facing observed. No cast anchors here. The rail collider and rock colliders remain unchanged; the existing approach is open. Small decorative poles have no new approach-blocking colliders.

## Scene grounding

S1E7, *Trompe L'Oeil*: the trackside Ghost Nation mask-pole display seen from the train is the sole source of added dressing. Four additional poles extend the existing five; all nine share the established dark mask/pale stripe treatment. Exact pole count, size and spacing are a stylized layout, not a reconstruction claim. This uses show knowledge and the existing episode attribution, with no external factual source or card-copy changes.

Unsure and skipped: exact mask patterns/materials, feathers, hair, skulls, bodies, camp furniture, signage and dialogue. No speculative props added. Track, rocks and lookout remain the site's existing interpretation.

## Budget and checks

- Base place: 528 → 608 triangles (+80); scene display: 150 → 270 (+120). Total 678 → 878, **+200 triangles** (limit +2500).
- **+0 draw calls**: all geometry is appended to the same two existing merged meshes with existing vertex-color material. No material, mesh or light added.
- No pinned triangle-count test needed updating.
- Browser captures report no page errors; Locations arrival reports `prompt: end-of-the-line`, and E opens the episode card.
- Release audit: 7/7 passed.
- Full `npm test --silent` with Loom Python: 754/755 pass; only the documented chunks timing flake failed (6.11 ms/chunk versus 6 ms). Standalone `chunks.test.mjs` rerun also failed the timing check (10.63 ms/chunk). Timing acceptance remains unmet on this loaded shared machine. Initial full run had only three minifier failures because system Python rejected `-P`; correct runtime resolved them. Full suite itself exited 1; standalone rerun exited 1.

Raw screenshots, capture script, browser state and command logs: `/Users/jonahherman/Projects/logan-3d-wt/_runs/loc-endline-1206/`.
The initial system Python rejected `-P`; Loom Python was used. The first capture finished its browser work but failed only during contact-sheet creation because Pillow was unavailable; sheets were generated with the existing FFmpeg helper. The after capture exits successfully.

## Before

![Before contact sheet](before.png)

## After

![After contact sheet](after.png)
