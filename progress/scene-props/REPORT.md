# scene-props report

Every landmark and every halt now has a small prop-only set piece (no figures) from a real S1/S2 scene, and its card names the scene with an episode tag.
Code: `js/world/landmarks/scenes.js` (landmark pieces `scene-<id>`, halt pieces `scene-halt-<id>`), registered in `js/world/landmarks/index.js` (meshes `place-scene-<id>`, hook `scenes.state`, shown within 300 m).
Halt cards: `HALT_CARDS` in `js/train/halts.js` (sign gets a second line with the tag; the E prompt `sub` shows the episode). Landmark cards: title carries the scene and tag (existing wave tests pin body length and the End of the Line body, so bodies are unchanged except the two test-only entries).

## Landmarks
- dry-well (S1E1 The Original): stone ring, photo face down in the dirt, dropped hat, upturned bucket.
- rail-bench (S1E1): bench with a travel bag (strap) and a hat.
- escalante (S1E10 The Bicameral Mind): small door with frame and knob at the foot of the sunk steeple.
- maze-hill (S1E10): open wooden box with round maze toy, leaning lid, dug dirt, shovel, cross marker.
- cemetery (S1E5 Contrapasso): coffin with maze strips on the lid, six more crosses outside the fence toward Pariah.
- pariah (S1E5): Union-blue flag, cannon, nitro crate stack by the arch.
- las-mudas (S1E4 Dissonance Theory): maze scratched in the dirt with a stick; cafe table and stools (S1E2 prop, tag is in the halt card only because the title fits one scene).
- fort-forlorn-hope (S2E2 Reunion): gallows, courtyard well, nitro crates inside the stockade.
- end-of-the-line (S1E7 Trompe L'Oeil): five plain poles with flat dark masks, no heads, no gore.
- ghost-nation (S2E8 Kiksuya): flat stone near the plaque with the maze on it.

## Halts
- Fort Forlorn Hope Halt (S2E2): gray Confederado flag on a post.
- Las Mudas Halt (S1E2/S1E4): cantina sign.
- Pariah Halt (S1E5/S1E7): freight car stub, nitro crates, poker table with cards.
- End of the Line (S1E7): five mask poles across the tracks from the platform.
- Escalante Halt (S2E3): rail stub half buried in sand.
- Sweetwater (S1E1/S1E2): card text only (`HALT_CARDS.sweetwater`); the Sweetwater stop is not drawn by halts.js, so no sign or prompt carries it yet.

## Checks
- `tests/unit/scene-props.test.mjs`: 10 landmark + 5 halt groups by name, bases within 0.15 m of heightAt, tag in every card. `npm test`: 0 fail.
- t58 (places wave 2): 41 PASS, no fails. Triangle budgets untouched (new scenes are separate meshes).
- Screenshots: maze-hill.png, las-mudas.png, end-of-the-line.png (made by `shots.py`, which reuses t58's harness); all three looked at.
