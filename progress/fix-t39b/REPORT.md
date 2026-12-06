# fix-t39b report

Verdict: (a) test isolation / environment, not a product stall. Not reproduced, so the exact trigger is unproven.

Evidence
- Full T39 run 5 times on the unmodified harness: 5/5 PASS 13/13 (logs ~/Projects/logan-3d-wt/_runs/t39b-1..5.log). No hang, so the product boots the slow tree reliably.
- MixSite's one-at-a-time gate cannot leak: the lock is held only around `time.sleep(delay)` inside a `with`, per server instance, and each case builds its own MixSite/server/context. The BrokenPipeError in the logs is the stale-case page aborting a response (write after client closed); it happens in a handler thread after the lock is released and does not touch the next case's server.
- The only state shared across cases was the single Chromium process (GPU process, network stack, connection pool) that the stale/missing cases tear down mid-load. A starved or wedged GPU/network process on a loaded shared Mac fits "stops after 57 requests, only in sequence, alone passes".
- sessionStorage is per-context, so the retry marker cannot cross cases.

Fix (tests/e2e/t39_boot_guard.py): each case launches its own fresh Chromium (comment in code explains why), and prints a `[t39] <case> start HH:MM:SS` timing line. No product code changed.
- After the change: 3/3 full runs PASS 13/13 (t39b-6..8.log). 8 consecutive passes total.
