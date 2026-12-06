# show-people report

## Part A: five scene figures (data/cast.json, 27 -> 32, MAX_NAMED stays 32)
All stand (no route), are non-talkable (no dialogue script), get a people pin and a nametag "Name · S#E#" (cast.json field `ep`).
| Figure | Landmark | Position | Ep |
|---|---|---|---|
| Peter Abernathy | dry well [-40,-40] | [-40,-44], faces the well | S1E1 |
| Lawrence's Daughter | Las Mudas [330,-297] | [326,-297] | S1E4 |
| Major Craddock (gray Confederado coat, S2 tag) | fort [610,-484] | [610,-480] | S2E2 |
| El Lazo | Pariah Halt [413,305] | [409,305] | S1E5 |
| Slim Miller | Pariah arch [430,254] | [430,258] | S1E5 |
All 4 m from the landmark centre; ground walkable (checked with height.js walkable on the point and 1 m around it). Looks are in PLACEHOLDER_COLORS (crowd-looks-named.js).
The dry well, photo spot and other props belong to another job: no prop was checked, only the landmark centre.

## Part B: 14 of 18 Sweetwater folk named (tools/gen-crowd-graph.mjs -> data/town.json)
town.json keeps the archetype look (the validator only accepts those) and gets `name` "Name · S1E#". The crowd draws the show look from FOLK_SHOW_LOOK (crowd-looks-folk.js) via SHOW_COLORS (crowd-looks-named.js).
Named: folk-01 Mariposa Bartender, 02 Maurice, 03 Kissy, 04 Walter, 05 Cookie, 06 Marti, 07 Deputy Foss, 08 Samuel "Walrus", 09 Tenderloin, 10 Deputy Roe, 11 Craig, 12 Horace Calhoun, 14 Holden, 17 Sheriff Reed. Pairs kept sensible (Maurice+Cookie, Foss+Roe, Horace+Holden).
Generic: folk-13, 15, 16 (the sweeper, broom unchanged), 18. Routes and posts unchanged (only 14 lines of town.json differ).
Nametags: crowd.taggedFolk() feeds the cast cards; same 40 m range and line of sight; absent-at-this-tier folk hide their card. Folk have no pins (pins are the cast list).

## Other edits
- tests/unit/cast27.test.mjs, seams-data.test.mjs, tests/e2e/t59_cast27.py: counts 27 -> 32.
- t59 had three stale checks on main (Ford and Akecheta now have scripts, so they show the Talk prompt and their card gives way to it). Rewritten to test Ford's prompt, Peter (no prompt, tag "Peter Abernathy · S1E1") and Craddock (S2 plus S2E2).
- validate_cast.py: new looks, `ep` format and season match.

## Verification
- npm test: 627 pass, 0 fail (chunks.test is load-sensitive: one run showed 6.05 ms vs the 6 ms limit and passed on rerun).
- python3 tools/validate_cast.py: cast ok, 32 figures. python3 tools/validate_town.py: OK.
- t59_cast27: PASS 35/35.
- Screenshots (viewed): peter-abernathy-dry-well.png, sweetwater-street-tags.png (Walrus, Horace Calhoun and Holden tags show; generic folk have none). Script: shots.py.
- Not checked: the other folk tags at other tiers in a screenshot; Craddock, El Lazo, Slim, the Daughter only through unit and t59 checks, not seen.
