#!/usr/bin/env python3
"""One-off: rewire return-visit nodes (return_visit / thanks / loop_back) so they never dead-end."""
import glob, re, sys
REPLY = re.compile(r'^\s*\* "(.+?)"\s*->\s*(\w+)')
for f in sorted(glob.glob("content/dialogue/src/*.dlg")):
    if "/_sample" in f or f.endswith("maeve.dlg"):
        continue
    lines = open(f).read().split("\n")
    # split into blocks
    heads = [i for i, l in enumerate(lines) if re.match(r"==\s*\S+\s*==", l)]
    name = lambda i: re.match(r"==\s*(\S+)\s*==", lines[i]).group(1)
    blocks = {}
    for k, i in enumerate(heads):
        j = heads[k + 1] if k + 1 < len(heads) else len(lines)
        blocks[name(i)] = (i, j)
    special = {"start", "return_visit", "thanks", "loop_back"}
    def replies(n):
        a, b = blocks[n]
        return [(m.group(1), m.group(2)) for l in lines[a:b] if (m := REPLY.match(l))]
    pool, seen = [], set()
    order = ["return_visit", "start"]
    for n in order:
        for t, to in replies(n):
            if to != "end" and to not in seen and to not in special:
                seen.add(to); pool.append((t, to))
    assert len(pool) >= 3, (f, pool)
    def block_replies(items):
        return ['  * "%s" -> %s' % (t, to) for t, to in items] + ["  * (leave)"]
    new = {}
    new["return_visit"] = pool[:3]
    spool, sseen = [], set()
    for t, to in replies("start") + pool:
        if to != "end" and to not in sseen and to not in special:
            sseen.add(to); spool.append((t, to))
    new["loop_back"] = spool[:3]
    if "thanks" in blocks:
        old = replies("thanks")
        new["thanks"] = [(old[0][0], spool[0][1]), (old[1][0], spool[1][1]), spool[2]]
    # apply bottom to top
    for n in sorted(new, key=lambda n: -blocks[n][0]):
        a, b = blocks[n]
        keep = [l for l in lines[a:b] if not l.lstrip().startswith("*")]
        while keep and keep[-1] == "":
            keep.pop()
        lines[a:b] = keep + block_replies(new[n]) + [""]
    open(f, "w").write("\n".join(lines).rstrip("\n") + "\n")
    print(f, [t for t, _ in new["loop_back"]])
