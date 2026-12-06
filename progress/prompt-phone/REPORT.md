# prompt-phone report
Bug: on phones the bottom interaction prompt wrapped to two lines and its bottom edge ran under the Locations button.
Fix: js/ui/hud.js, inside the existing `@media (max-width: 700px), (max-height: 520px)` block: `.hud-prompt { bottom: 4.8rem; }` (desktop keeps 3.2rem).
Test: tests/e2e/t63_mobile.py gained a step at 390x844 and 844x390 that travels to the dry well and asserts the #hud-prompt rect misses the Locations and Mute buttons.
- Before (failbefore.txt): 390x844 FAIL, prompt rect 98,720-293,793 vs Locations top 788. 844x390 passed already.
- After (after.txt): ALL PASS, prompt rect 98,694-293,767.
Screenshots: before-390x844.png, after-390x844.png.
