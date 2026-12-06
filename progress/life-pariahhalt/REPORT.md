# Pariah Halt — Scene & More-Life Pass Report

## Defects Found and Fixed
1. **Empty ground on arrival and in the halt yard**: On Locations arrival (`halt:pariah`), El Lazo stood alone on bare dirt across the tracks, and the yard behind the platform (`25m-S`) was mostly empty red-brown dirt.
   - **Fix**: Populated both the arrival-side trackside (`v < 0`) and the freight-car yard (`v > 7`) while keeping the direct walking path from the platform (`(411.89, 309.46)`) to El Lazo (`(415.5, 302.6)`) and Pariah (`(430, 254)`) clear.
2. **Freight car sitting flat on dirt with hidden door-slot box**: The freight car stub in `js/world/landmarks/scenes.js` sat directly on the terrain with no wheels, axles, or rails, and had a hidden interior `door slot` box at `cz - 0.0`.
   - **Fix**: Removed the hidden interior box, mounted the freight car on 4 wheel bogies (8 disc wheels + axles/frames) atop a 14-tie iron rail spur with a timber bumper, and added an end ladder, loading ramp, and hanging lantern.
3. **Poker table overlap & bare setup**: The poker table at `P(-6, 8)` visually overlapped the water tank legs from the trackside view (`8m-N`) and had only two cards on the felt.
   - **Fix**: Repositioned the poker table to `P(-6.4, 10.6)` clear of the tank legs and added three wooden stools, poker chip stacks, a whiskey bottle, and a warm table lantern.
4. **Missing freight-car collider**: The freight car stub had no solid collider in `js/world/landmarks/wave2-data.js`.
   - **Fix**: Added `solid:pariah-halt-car` (`6.4 x 2.4 m`) to `wave2Colliders()`.

## Scene Details Added (Westworld S1–S2)
- **Freight car on rail spur with bogies, ladder, ramp, and door lantern (S1E5 *Contrapasso*)**: Represents El Lazo's nitroglycerin train siding outside Pariah.
- **Nitroglycerin crates, strapped barrels, and loaded supply wagon (S1E5 *Contrapasso*)**: Staging area for hauling explosives to the Confederados.
- **Poker table with stools, chips, bottle, and lantern (S1E7 *Trompe L'Oeil*)**: Recalls William and Lawrence playing poker aboard the nitroglycerin train.
- **Outlaw campfire with embers, static flames/smoke wisps, firewood, log seat, bedroll, and camp dog (S1E5 *Contrapasso*)**: Adds occupied night-time camp life in the yard.
- **Hitching rail, water trough, two saddled horses, coiled rope, and split-rail fence (S1E5 *Contrapasso*)**: Frames the arrival view beside El Lazo without blocking the approach.
- **Trackside lantern post, baggage handcart, and barrel (S1E5 *Contrapasso*)**: Balances the east side of the arrival view across the tracks.

## Unsure Items Skipped
- Stenciled or painted lettering on nitroglycerin crates and the freight car (no invented text added).
- Exact number of horses or outlaws waiting at the siding (used two static saddled horses at a hitching rail).

## Triangle & Draw Call Budget
- `buildHaltScene(pariah)`: **440 -> 2,681 triangles** (**+2,241 triangles**, within the +2,000 to +4,000 budget and <= 4,000 cap).
- **Draw calls**: **+0** (all geometry merges into `ride-halt-scenes` using the existing vertex-colour toon material).

## Before / After Contact Sheets
- Before contact sheet: [before-sheet.png](before-sheet.png)
- After contact sheet: [after-sheet.png](after-sheet.png)
- Before arrival: [before-arrival.png](before-arrival.png)
- After arrival: [after-arrival.png](after-arrival.png)
