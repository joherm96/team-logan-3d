# Review 0630: 1a224e5..HEAD (js/, index.html)

Unit tests: npm test, 681 pass, 0 fail (log: _runs/rev2-unit.log). No e2e or browser run.

Checked and found OK: every close path of the dialogue panel, lm-card, help card, locations and region clears its body class. Each goes through hide()/close()/setOpen()/show(false), and mode exits go through the same functions. Travel from Locations calls close() first. The new openNode() check allocates nothing per frame. No listeners were added without a matching lifetime. Host quote state turns off on leaving range, and announcements stay throttled by ANNOUNCE_GAP.

## Findings (ranked)

1. js/map/region.js:177 (clampPins) - stale pin margins survive a layout change.
   - What breaks: the early return `if (!W || W > 700 || root.hidden) return;` runs before `b.style.marginLeft = ""`. Pin buttons are created once and kept in pinEls (region.js:156-162), so a margin set at phone width is never cleared. A pin keeps its shifted position after the viewport grows past 700px.
   - Trigger: open the region map on a phone in portrait, where edge pins get a negative marginLeft. Close it, rotate to landscape (W > 700) and reopen. The pins stay shifted. The same happens when a desktop window is resized from narrow to wide.
   - Also: clampPins runs only once, in open(). A resize or rotation while the map is open is never re-clamped. The person pins (placePerson) are never clamped.
   - Fix: reset every pin's marginLeft before the width test, or move the reset above the early return. Add a resize listener that calls clampPins while the map is open.
   - Confidence: high on the stale margin (code path verified), medium on how visible it is.

2. js/ui/nametags.js:295-301 - occlusion cache goes stale while a card or panel is open.
   - What breaks: `acc` is consumed (`retest`, then `acc = 0`) and then the early return for open cards skips the occlusion pass. After the card closes, `e.occluded` holds values from before it opened. The next real retest is up to 0.25 s away.
   - Trigger: the player picks a place in Locations. travelTo() calls close() and then setPose() in the same call. For about 15 frames the old line-of-sight flags apply at the new position, so a host behind a wall can show its name, or a visible one can be hidden.
   - Fix: when blocked, set `acc = OCCLUSION_EVERY` before returning, or move the blocked check above the `acc += dt` block. This is the same trick the code already uses on mode re-entry.
   - Confidence: medium. The code path is verified. The effect lasts under 0.25 s.

3. index.html:134, js/ui/card.js:17, js/ui/compass.js:13, js/ui/help.js:54, js/ui/hud.js:29, js/map/region.js:122 - `(max-height: 520px)` leaks into desktop.
   - What breaks: every mobile media query also has `(max-height: 520px)`, so it matches any short desktop window, not only landscape phones. A 1440x500 browser with docked devtools gets the shifted compass (top: 3.6rem), the card at top 4.5rem, an opaque help card, 40px buttons and the 4.4rem map panel offset. The region map gets its column head layout (region.js:122, with `min-width: 701px`).
   - Trigger: any desktop window under 520px tall.
   - Fix: if desktop must stay untouched, gate the height clause with `(pointer: coarse)`, or accept it. This one is a judgment call; nothing breaks.
   - Confidence: high that it leaks, low that it matters.

4. js/ui/nametags.js:28 - "panel-open" is dead.
   - What breaks: OPEN_CLASSES lists "panel-open", but nothing in js/ or index.html sets it (grep). If a later change relies on it, tags will not hide.
   - Trigger: none today.
   - Fix: delete the entry, or set it from the panel that is meant to use it.
   - Confidence: high. Impact is nil today.

5. js/dialogue/panel.js:105 and :132, js/ui/card.js:58 and :65, js/ui/help.js:115 - the same one-liner class sync is pasted five times.
   - What breaks: a sixth overlay that forgets the line leaves its card un-hidden, or leaves a class set forever. Today it is consistent. Each copy recomputes all three classes with three querySelector calls, so any future change must be made in five places.
   - Trigger: none today.
   - Fix: extract one helper (for example `syncOpenClasses(doc)` in a shared module) and call it from all five sites.
   - Confidence: high. Maintenance risk only.

6. js/ui/hud.js:80 and :132 - redundant hiding of the Back button.
   - What breaks: the click handler hides the button at once, but landmarks.js frame() calls setFar(far) every frame (landmarks.js:~215). If backToTown() refuses (mode is not WALK, or not far), the button vanishes and returns on the next frame, a one-frame flicker. The toast regex `/^Back at the gate/` couples HUD code to a string in landmarks.js:205, and it is redundant because setFar(false) fires on the next frame anyway.
   - Trigger: click Back to town while the mode is not WALK.
   - Fix: drop both hides and let setFar own the state.
   - Confidence: high, cosmetic.

7. js/ui/locations.js:194-203 - no close on mode change.
   - What breaks: "locations-open" is removed only in close(). Locations has no mode-change hook (open() requires WALK, but nothing closes it when the mode leaves WALK). If another path changes the mode while the menu is open, the class stays set and nametags stay hidden until the menu is closed.
   - Trigger: no concrete trigger found. The search input holds focus, so the M and G keys are ignored. Possible only via a bus-driven mode change (for example a town reset).
   - Fix: on "mode:enter" with mode != WALK, call close().
   - Confidence: low. Speculative, listed for completeness.

Nothing found for: boot stalls (the new code is synchronous and guarded by `doc.body` checks), keyboard handlers firing in inputs (locations and help set data-no-game-keys), or per-frame allocation (openNode, the inTown test and the HOST_RANGE test allocate nothing).
