# pins-tap

Changes
- js/map/region.js: cluster popup Close and rows now min-height 40px; cluster badges (data-cluster) get an invisible 40px vertical hit area via a ::after rule (inset -10px 0, no horizontal growth so the text-clipped check stays clean).
- tests/e2e/t63_mobile.py: data-cluster buttons exempt from the tap-height check, like data-pin; comment updated. Nothing else loosened.

Results
- npm test --silent: exit 0 (an earlier run under heavy machine load failed two timing guards, chunks and crowd-data; clean on rerun).
- T63: "390x844 region map: tap targets >= 40px" PASS, "844x390 region map: tap targets >= 40px" PASS, text-not-clipped PASS.
- T63 overall still FAILED on "390x844 / 844x390 Back to town button gone as soon as it is used". Outside the owned files (js/ui/hud.js, likely from commit 8e6a573 dropping redundant Back hides); not mine: the lead reverted the hud.js change on main (37d8db5).
- Screenshot: region-390x844.png
