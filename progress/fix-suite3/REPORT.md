# fix-suite3: four quick-suite e2e failures

All four were stale test expectations; no product change.

| Test | Failing check | Cause | Fix |
|---|---|---|---|
| T32 | "[low] d. gate view within the phase-1 cap (60 calls / 60000 tris)" measured 63 calls, 46533 tris | Scene-prop meshes and show cast add ~3 draw calls at the gate on Low (intended, same as T33's earlier 60 -> 64 bump) | Low calls cap 60 -> 66 in tests/e2e/t32_biome.py (stale test; the cap is a judgement call, raise or trim if you disagree) |
| T50 | "the card has the title and the Spectral font" | Card titles now carry the episode ("The dry well: Peter Abernathy finds the photograph (S1E1 The Original)") | Test reads the expected title from data/landmarks.json |
| T53 | Page.wait_for_function timeout (crowd.named length === 27) | Cast is now 32 | Wait for 32 |
| T61 | "17 town + 6 halts + 10 landmarks + 27 people" | 11 landmarks (Mesa) and 32 named people | Landmark count read from data/landmarks.json, people from the live cast, with floors of 11 and 32 |
