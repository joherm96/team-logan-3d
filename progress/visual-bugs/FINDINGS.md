# Visual bug verification

Baseline: main 7ee6e3f, extracted with git archive into /tmp/mainbase. The identical t43 script runs against each tree with 1280 x 800 SwiftShader screenshots at high quality. All browser and test commands run under the machine-wide heavy lock, one at a time.

| # | Bug | Status | Cause and change |
|---|---|---|---|
| 1 | Mariposa lettering obscured | Fixed | Board behind porch posts; placedExtraSigns moves the board 1.45 m toward the street without changing the source data contract. |
| 2 | Orange slab near porch | Fixed | Bare glow box replaced with a smaller bulb, iron cap/base/corners, hanger and bracket connected to its post. |
| 3 | Pale wall-base strip | Fixed | Ground light discs at y=0.22 overlaid wall feet. Street/host/prop discs now use y=0.05 and polygon offset; door discs remain y=0.22. A subsequent boardwalk review found an abrupt dark deck: ground light now also gets a radial patch clipped to each raised deck rectangle, in one additional mesh; visited state dims the patch too. The church is batched into its quadrant to keep the total visible-mesh count within the original budget. |
| 4 | Diagonal wall gradient bands | Fixed | Moon shadow softness spread the edge across 26 pixels. Shadow radius reduced from 1 to 0.5. |
| 5 | Near-black coming building | Fixed | Coming-wall material too dark in moon shadow; lifted from 0x3a3a44 to 0x565868. |
| 6 | Townsperson in wall/post | Owned elsewhere | Crowd placement; no crowd files changed. |
| 7 | Floating street lamp head | Not a bug | Street lamp heads sit on their poles. Bare porch lantern is bug 2. |
| 8 | Glowing white railway line | Fixed | Rails and platform edge saturated under night lighting; darker local rail and platform-edge colours. |
| 9 | Depot skirt/wedge | Fixed | Door and sill shared a face plane; door moved 0.03 m outward. Depot is on flat ground. The adjacent wedge is a legitimate moon shadow. |

## Fresh results (2026-12-05)

Main t43: exit 1, every defect check FAILS as required; no page errors. Log: t43-main.log.

| Check | Main 7ee6e3f | Branch |
|---|---|---|
| 1 sign sight lines | FAIL: 61/375 blocked | PASS: 0/375 blocked |
| 2/7 lantern housing and connection | FAIL on all three tested buildings | PASS on all three |
| 3 wall-foot luminance | FAIL: 255 versus wall 122 | PASS: 156 versus 122 |
| 3 street/door pool heights | FAIL: ground constant absent, door 0.22 | PASS: ground 0.05, door 0.22 |
| 4 shadow edge | FAIL: 26 px (maximum 18) | PASS: 15 px |
| 5 coming-wall mean luminance | FAIL: 13.6 (minimum 28) | PASS: 33.0 |
| 8 rail maximum luminance | FAIL: 177 (maximum 110) | PASS: 73 |
| 9 door/sill planes | FAIL: faces coincide at x=48.4 and 55.6 | PASS: outer faces 48.37 and 55.63 |

Unit tests: final post-batching run 399 pass, 0 fail, exit 0 (unit.log), including the existing mesh budget and the two new deck-spill tests. t42 PASS, exit 0, no page errors, label update 0.00505 ms/call (t42.log). t40 PASS, exit 0: apex 1.100 m, airtime 0.617 s, wall/perimeter/door/click-walk/reduced-motion checks pass (t40.log). t42/t40 ran after the deck-spill change and before the final static church batching; names, collision and movement logic are unchanged by batching.

Before images for 1, 2, 3, 4, 5, 8 and 9 are freshly saved from baseline t43 in bugN-before.png. Existing and fresh baseline images were opened and inspected. All seven after images were also saved and opened. Final screenshots following the deck-spill correction were saved over bugN-after.png and all seven reopened and inspected. In bug1-after.png and bug4-after.png the radial glow continues over the boardwalk top; only the physical 0.19 m step riser remains distinct. There is no abrupt pool-shaped dark cutoff on the deck. Lantern close-up is bug2-after.png.

Loom agent-screen tools are unavailable in this session. The requested Playwright harness uses bundled headless Chromium; no app-bundle renderer or user display is used. Saved PNGs are inspected with view_image.

Collision review: lantern parts are decorative Kit geometry, while colliders come independently from layout place/prop records. The new housing adds no collider and its base starts at y=2.295, above normal player head height. Close-up screenshot confirms an attached, framed lantern above the walking camera.

Branch t43 before deck-spill follow-up: all eight defect checks PASS, no page errors, exit 0 (t43-branch.log). No thresholds or checks changed during this verification. Final rerun after deck-spill correction also PASS, exit 0, with the same numerical results (t43-branch.log).

After images (relative to this directory): bug1-after.png, bug2-after.png, bug3-after.png, bug4-after.png, bug5-after.png, bug8-after.png, bug9-after.png. Matching bugN-before.png files come from main. t43out retains the raw final capture names. t42out and t40out retain regression screenshots.

Commands: `heavy python3 -P /tmp/mainbase/tests/e2e/t43_visual.py /tmp/mainbase/t43out`; `heavy python3 -P tests/e2e/t43_visual.py progress/visual-bugs/t43out`; `heavy node --import ./tests/contract/register.mjs --test tests/unit/*.test.mjs`; `heavy python3 -P tests/e2e/t42_names.py progress/visual-bugs/t42out`; `heavy python3 -P tests/e2e/t40_jump.py progress/visual-bugs/t40out`. Python PATH prepends `/Applications/Loom.app/Contents/Resources/runtime/python/bin`. Long queue waits use `HEAVY_BACKGROUND=1` (one initial foreground branch ticket expired with exit 75 without starting; its requeued runs completed). No full e2e suite, push or merge.

The deck-spill follow-up initially produced 22 visible meshes, and the full unit run correctly rejected it against the existing 21-mesh budget (398/399 pass). Rather than raise that limit, town.js now batches the church with its normal quadrant: same geometry, material, outline and shadow settings, two fewer draw objects. This keeps deck spill within the original budget. Final post-batching unit run: 399/399 PASS. Final post-batching t43 run: all eight defect checks PASS, no page errors, exit 0. All seven after images refreshed from that run and reopened.
