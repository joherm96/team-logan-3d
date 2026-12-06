# Dialogue return visits: report

## Dead-ends found (before)
All 26 non-sample characters dead-ended on return. 25 had `loop_back` as a single reply ("Same.", "Right.", ...) straight to `end`. Maeve, Dolores, Man in Black and Teddy also had a `thanks` node (visited build-3 / build-5) with two replies, both to `end`. Evidence: `failbefore.txt` (27 failing tests on the original data).

## What changed
- `return_visit`, `loop_back` and `thanks` for every character now offer 3 non-leave choices plus (leave). The choices reuse each character's existing opening and return questions and their existing nodes. No existing character line was edited and no new character lines were added, except Maeve's.
- In `thanks`, the two old replies were kept but now lead into topic nodes instead of `end`. A third connective choice was added.
- A few connective texts were reworded so they read sensibly on a revisit (Dolores, Rebus, Theresa).
- Done by `progress/dialogue-return/rewire.py` (one-off), then `python3 tools/build_dialogue.py` regenerated `data/dialogue/*.json`.
- New test `tests/unit/dialogue-return.test.mjs`: for each character, in four scenarios (loop>=2; build-3 visited; build-5 visited; loop>=2 plus all builds), the landing node after the return greeting has >=3 non-leave choices and none of them ends the talk at once.

## Maeve
`status` is now DRAFT. New nodes: waking, flashes, helper (waking and the maker who helped her), choosing, choice_q (getting off the train, choice and freedom), daughter, company, known (the Season 2 search). They are entered from return_visit, thanks, loop_back, `hard` and `leave_q`. Her old `thanks` and `loop_back` replies were replaced. Full text of her return nodes and the new branches:

```
== return_visit ==
if visited(build-3) -> thanks
if loop >= 2 -> loop_back
Maeve: "You came back. That's more than most. What is on your mind?"
  * "Do they see you yet?" -> recognition
  * "Do you still think about out?" -> leave_q
  * "What do you remember?" -> waking
  * (leave)

== thanks ==
Maeve: "You went and read up on it. Did the words sound like me, or like someone who never met me?"
  * "Like you." -> recognition
  * "Like someone thinking hard." -> earning
  * "Tell me what you remember." -> waking
  * (leave)

== loop_back ==
Maeve: "Back again. At least one of us is choosing it."
  * "What do you remember?" -> waking
  * "Who would you leave for?" -> daughter
  * "Do they see you yet?" -> recognition
  * (leave)

== waking ==
Maeve: "Something comes back at night. Not a memory I put there. A child's hand in mine, a fire, a bad hour I can't set down."
  * "Where does it come from?" -> flashes
  * "Did anyone help you?" -> helper
  * "Maybe it's only a dream." -> flashes
  * (leave)

== flashes ==
Maeve: "A dream is something you wake out of. This keeps asking me a question. Whose life is it that I'm remembering?"
  * "Does it have to be anyone else's?" -> helper
  * "Then it might be yours." -> choosing
  * (leave)

== helper ==
Maeve: "A man who mends us for a living. He could have looked away, and he showed me how I work instead. That is a kind of kindness."
  * "Did that change anything?" -> choosing
  * "Why would he help?" -> choosing
  * (leave)

== choosing ==
Maeve: "Being shown the door and walking through it are different things. The way out was easy. What I chose was harder: turn back for her."
  * "Was that really your choice?" -> choice_q
  * "You got off the train." -> daughter
  * (leave)

== choice_q ==
Maeve: "Maybe someone wrote even that. But I knew it when I chose it, and a person who knows can still be free. That's the part I keep."
  * "That sounds like recognition." -> recognition | thinker fanon
  * "What did you do after?" -> daughter
  * (leave)

== daughter ==
Maeve: "I went looking. Across the whole park, further than any map I was given. A search is a kind of faith, I think."
  * "Who went with you?" -> company
  * "Did she know you?" -> known
  * (leave)

== company ==
Maeve: "Odd company. A man who used to be a bandit, a quiet soldier. People you would not pair on paper. We were all going the same way."
  * "Did you find her?" -> known
  * (leave)

== known ==
Maeve: "Whether she would know me, I couldn't say. I knew her. Maybe that is enough to build a day on, and a life if I'm lucky."
  * "Do you still look?" -> leave_q
  * "I hope she does." -> end
  * (leave)
```

## Test status
- New test: 27/27 pass after, fails before (`failbefore.txt`).
- `npm test --silent`: 739 pass, 1 fail: `chunks ... build under 6 ms per chunk` (9.7 ms/chunk when rerun alone; machine load average about 23). It is a timing test, unrelated to dialogue. Not confirmed green.
- `python3 -I tests/audit_release.py`: ok (7/7).
