# content-aaron report

Source: _runs/teamdoc/doc.txt (Aaron Mendoza's text, lines 444-781; GAPS.md mislabels 444-713 as Jonah). Words counted by whitespace split; PDF = doc.txt lines, site = generated content file.

## Added
| Item | doc.txt lines | words PDF | words site |
|---|---|---|---|
| Build 1 (due Sep 11) | 470-523 (passage 454-459 and 461-467, Hegel 189 and 195) | 656 (passage 169) | 656 (passage 173 after 4 added spaces) |
| Build 3 (due Oct 9) | 525-584 (heading "Build 3 Final" at 524 dropped) | 682 | 682 |
| Build 4 (due Oct 23) | 586-648 | 724 | 724 |
| Build 5 (due Nov 6) | 650-713 | 811 | 811 |
| Intro (content/members.json -> intro; archive/members-intros.json is generated from it) | 444-450 | 117 | 117 (plus final period, see below) |
| Journal: Wittgenstein on Consciousness (replaced, "status: In progress" removed) | 747-753 | 46 | 46 |
| Journal: Wittgenstein on Freedom (PDF title "Wittgenstein and Freedom") | 756-758 | 52 | 52 |
| Journal: Wittgenstein on the Self (PDF title Wittgenstein on "self") | 761-763 | 41 | 41 |
| Journal: How do writing topics compare to westworld | 766-769 | 58 | 58 |
| Journal: Internal Conflict you have experienced (study motivation) | 771-776 | 75 | 75 |
| Journal: Sustained Undertaking that changed my view of who I am (ECON101) | 778-781 | 58 | 58 |

Builds 3, 4, 5 have no passage in his text, so none is set (same as Ian's Builds 3-4). Build 1 passage is both Hegel passages (189, then 195) joined in one passage field; label "Passage · Hegel, Phenomenology of Spirit §189 and §195". About lines are mine (the text gives none): B1 "Individual · Hegel, Phenomenology of Spirit §189 and §195", B3 "Individual · Hegel on deliberation", B4 "Individual · Reflexivity and Hegel", B5 "Individual · Hegel and Descartes". Easy to change.

## Artifacts cleaned
- Line-wrap newlines joined into paragraphs (paragraph breaks from indentation).
- Passage, Build 1: added missing space in "hand,requires", "words,work", "[...]they" -> "[...] they", and ".”(195)" -> ".” (195)". No zero-width spaces fall in lines 444-781; no hyphenation breaks found.
- Page headings dropped: "Build 3 Final", "Passage".
- Journal titles Freedom/Self use the brief's names.

## Intro ending (truncated source)
PDF page 13 (pdftotext -layout/-raw, pages 11-13 checked) ends the paragraph at "or only look like it did" with no period, and the next text is the "Passage" block, so there is no continuation. The clause is grammatically complete, so I kept it whole and added only a final period. Nothing else added.

## Left as in the PDF
Build 1 paragraph 5 ends "Without proof that this assumption holds, the" (cut in the PDF at a page break; the next paragraph, "The master-servant relationship shows us...", follows). "However, so far, ..." and "The master-servant relationship..." are unindented in the PDF; I started new paragraphs there. Both kept verbatim.

## Generated
`python3 tools/build_site.py --release` regenerated archive/builds/build-1,3,4,5.html, archive/members/aaron.html, archive/index.html, archive/manifest.json, archive/members-intros.json and data/town.json (the pipeline step; data/ is outside .owned-files but is generated output: aaron now appears as a paper in Builds 1,3,4,5 and no longer in "missing").

## Checks
- #aaron anchor in build-1/3/4/5.html: present once each. aaron.html: intro, links to builds 1,3,4,5, 11 journal entries.
- npm test --silent: exit 0, 794 pass, 0 fail. No test edits needed.
- tests/audit_release.py: ok (7/7).
