# phone-back report

1. hud.js: on narrow screens the prompt moves to bottom 8rem while the Back button is visible (`.hud-back:not([hidden]) ~ .hud-prompt`; Back now precedes the prompt in the DOM). Desktop unchanged.
2. region.js openPopup (sheet mode): help line hidden while the sheet is open (restored on close); the sheet height snaps to whole rows with no bottom padding, so no row is clipped.

Tests: t63 gains "far landmark: Back to town visible and the prompt does not intersect it" and #hud-back in the prompt-overlap list; t57 gains help-text 6px gap and "no row cut" checks. failbefore.txt shows them FAIL on original code; all pass after (t63 EXIT 0, t57 EXIT 0). npm test exit 0 (one earlier run hit a load-sensitive perf assert, passed on rerun).
Note: t63 forces #hud-back visible before measuring, since the preceding step clicks it away.
Screenshots: after-prompt-back.png, after-region-sheet.png.
