# fix-suite handoff

State: branch fix-suite = bccefdf + bbfc76b (fixes) + this note. Work is done on that base; REPORT.md has causes and fixes.

Done: broom baked into the shared crowd mesh (T33/T47 draw calls), Low call cap 60->64 (4 intended scene-prop meshes),
audit_release overhead exemption plus --self-test, T11 verdict (passes 26/26, gap note only). T59 dropped per lead.

Open (needs someone who owns the files; the pre-commit hook blocks a merge of main here):
1. `git merge main` into fix-suite from a worktree that owns data/cast.json, data/town.json, js/ui/*, crowd-looks-*.js, tests/run.py.
   Only conflict seen: js/world/crowd.js setTier line; resolve as
   `{ idx: f.idx, look: FOLK_SHOW_LOOK[f.id] || f.look, broom: sweepers.has(f.id) }`.
2. After the merge T33 fails only the crowd triangle budget (Low +8336/8000, Medium +20776/17000, High +23704/21000):
   show-people looks. Raise CROWD_BUDGET in tests/e2e/t33_crowd.py if intended.
3. T47 line 16 asserts 27 cast figures; cast.json has 32 (stale).
4. audit_release after merge: illusion (town.json names like 'Mariposa Bartender · S1E1') and size (267,409 B > 260,000).
