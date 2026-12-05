# R2 (phase 3): talkable Season 1 characters with branching dialogue

Status: RESEARCH PLAN for the P3 consolidation agent and Jonah (Dec 5 2026). No product code.
Read first: `plans/p3/REQUEST.md`, `plans/_BRIEF.md`, `plans/p2-02-characters.md`, `plans/p2-04-ambient-events.md`, `plans/p2-03-far-biome.md`, `CONTENT-MAP.md`.
Code read (main at `/Users/jonahherman/Projects/logan-3d`, plus branch `p2-crowd`): `js/world/hosts.js`, `js/interact/{places,prompt,reader}.js`, `js/ui/hud.js`, `js/mode.js`, `js/bus.js`, `js/controls/input.js`, `js/world/town.js`.
This plan supersedes the "no dialogue, no bubbles" rule of p2-02. It keeps p2-02's cast staging, looks, crowd renderer and perf approach, and adds talking on top.

## 0. Summary (decisions up front)

1. **Cast: 12 talkable characters** (section 1): Dolores, Teddy, Man in Black, Maeve, Clementine, Hector, Armistice, Lawrence, Peter Abernathy, William, Logan, one Ghost Nation rider. The Sweetwater Sheriff stays a non-talking townsperson (no verified name, no verified lines). No Ford, Bernard, Delos staff, no Elsie/Stubbs/Sizemore.
2. **Interaction:** reuse the existing prompt and E key. A named figure within 3.5 m and in the view cone shows the bottom prompt "E  Talk to Dolores". E, click or tap opens the dialogue panel. The figure stops, turns to the player and the world pauses.
3. **Dialogue UI:** a bottom panel (not a full-screen novel box), speaker name plate, text line, 2 to 4 numbered replies. Keyboard 1-4 / arrows / Enter, mouse and touch, Esc leaves. It is a real `role="dialog"` DOM panel, so screen readers work.
4. **Mode:** add one mode `TALK` (WALK <-> TALK), copied from how READER works. The world pauses, controls pause, Esc returns to WALK at the same pose. (Alternative without a new mode is listed in 2.7; recommendation is the new mode because the mode machine already solves focus, history and pause.)
5. **Data:** authored as plain-text `.dlg` scripts (yarn-like, one file per character), compiled by a small Python tool to `data/dialogue/<id>.json`, validated by node and Python tests. The same tool writes a readable **script-review page** (`notes/dialogue-script.html`) with DRAFT stamps, episode citations and a confidence column. Jonah reviews that page, not JSON.
6. **Memory:** per-character visited nodes and flags in `localStorage` key `logan3d.talk`; "greeted this session" flags in `sessionStorage` key `logan3d.talk.session`. Characters change their greeting on a repeat visit and know which Builds you opened (reads `logan3d.visited`).
7. **Links to course work:** a reply may carry `open: "build-3"` (opens the Build reader through the existing `interact.openPlace`) or `thinker: "jaynes"` (a small in-panel card that names the thinker and points to a Build). Thinker card text is never attributed to the team unless it is a team sentence (see 2.6).
8. **Content:** all dialogue lines are written by us, in character, marked DRAFT until Jonah signs each file. Real S1 lines appear only as short, attributed quotes (under 25 words, episode number shown). Never presented as the team's words.
9. **Cost:** about 3 to 5 draw calls (already budgeted in p2-02 for the figures; dialogue is DOM only, zero draw calls). Effort about 14 to 18 agent-hours across two builders, plus Jonah's script review.

## 1. Cast (12 talkable)

Coordinates use town metres (x east, +z south, street axis x = 0, gate at the south edge z ~ 100, church at centre, boardwalk faces at x = +-9, hosts stand at x = +-3.5). Outer-world positions use p2-03 landmarks (station depot (52, 60); Abernathy ranch house (-150, 150); Ghost Nation camp (-560, -330)). Anything marked "R3/R4 owns" needs the far-world plan to expose that landmark id; fallback coordinates are given so this plan does not block.

Look rules from p2-02 still hold: same box/cylinder/cone kit as `hosts.js`, named figures at most 450 solid tris, pale rim hull at night, hosts remain the only figures carrying hand lanterns and lantern pools, crowd coat colours at least 60 RGB units from host colours. New for talking: every talkable figure gets a small **talk marker** (a pale 4-triangle diamond that floats 0.5 m over the head, only visible within 12 m and only while the figure is talkable). That is the signal to the player; it replaces the old name tag as the "you can talk to this one" cue.

| Id | Where they stand / move | Look notes (our toon style; our reading, not show-accurate claims) | Behaviour loop | Tiers |
|---|---|---|---|---|
| dolores | West boardwalk loop x -7.8, z 76 -> 30 -> 76 at 1.1 m/s; detour round the trough; drops a can at (-8.3, 64.6) (p2-02 beat "can") | Pale blue bell-skirt dress 0x9fc3e0, blonde hair 0xe2c27a, no hat | Walk the loop, drop can, wait for Teddy when a train is due. When addressed she halts and faces the player; after the talk she resumes where she was | all |
| teddy | Train arrival -> platform anchor -> (9.5, 80) -> (-7, 66.4) to meet Dolores, stands 20 s. To make him reliably findable, he also idles on the station platform bench (50, 66) between trains | Tan hat, dark vest, pale shirt, plain holster belt (a dark bar, no gun mesh) | Walks in after `train:arrived`, greets Dolores, walks back at `train:departing`. Talkable whenever visible | all |
| mib (Man in Black) | Paces the street centre x 0, z 82 <-> 16 at 0.9 m/s, 10 s dwell at each end | Black hat, coat, trousers, pale face, dull silver buckle line; reads by rim light and face | Paces; when addressed he stops, turns, then resumes. Never blocks the player (he yields like all crowd figures) | all |
| maeve | At street level in front of Build 3 at (-6.2, 51.5), leaning on a post. (Convention change: p2-02 had her on the balcony, which a walking player cannot reach. The balcony keeps Clementine's decorative neighbour only if a townsfolk figure is placed there.) | Deep plum gown, pale lace trim, dark hair up | Idle (weight shift, head turn). Turns to the player at 4 m | all |
| clementine | Boardwalk by the Build 3 door at (-6.2, 58.5), arranging a shawl | Rose gown, pale shawl, auburn hair | Idle; sways; gentle sweep gesture every 20 s | all |
| hector | Rides in on the p2-02 "ride" beat; halts 15 s at (-1.2, 55). Because 15 s is too short to talk, the halt is extended to "until the player leaves 6 m or ends the conversation" (max 90 s) | Dark wide-brim hat, long dark coat, pale bandolier line; horse 320 tris | On talk: dismounts is NOT modelled; he talks from the saddle, head turned (cheap). Rides on afterwards. Low tier: he stands at the town's north edge instead (no horse) | High, Med; Low standing |
| armistice | Rides second in the same beat; halts beside Hector at (-2.6, 54) | Dark clothes, pale hair, dark red stripe down right arm and neck (the tattoo, vertex colour) | Same halt rule as Hector | High, Med; Low standing |
| lawrence | Crossroads outside the east edge of town, at the track crossing south of the station, about (62, 96), sitting on a crate (R3 owns the exact crossing; fallback is this point). Sweetwater is not where his S1 scenes are, so he lives in the outer world | Faded green coat, soft cap, stubble stripe, pale cigar stub (a 3-tri pale box) | Sits; checks a coin (head down every 8 s); talks | all |
| peter (Peter Abernathy) | On the Abernathy ranch house porch at (-150, 150), seated in a chair, facing the ranch road (R3 owns; porch needs a chair prop, 6 boxes) | Grey shirt, braces, grey hair, no hat | Sits very still; every 12 s tilts his head as if listening. He is the quietest talker | all |
| william | Every second train walks in behind Teddy (p2-02), stops at (-5.6, 50.5) for 25 s; extended to "until the player leaves" while a talk is open | White hat, pale coat | As p2-02. Also appears on the station platform with Logan (platform bench) while no train is due, so he can be found | High, Med (Low: platform only) |
| logan | Beside William, always within 1.5 m | Dark hat, dark vest, red cravat, a flask (small silver box on the hip) | Leans; swigs from the flask every 10 s (arm raise) | High, Med |
| ghostnation | One rider, mounted, at the edge of the town light on the north-west plain at (-40, -20) facing the town; a second copy at the camp edge is optional (camp is 650 m away, out of normal walking range, so the town copy is the talkable one) | Dark horse, pale face paint as a 3-stripe vertex-colour band, plain dark cloth, no feathers or other costume cliches (see risk R-ethics) | Stands still. Talk is almost wordless (see 5.12) | High, Med |

Not talkable: the six team hosts keep their existing member-page behaviour. Clementine and Maeve on a balcony is no longer a requirement.

Count: 12 characters, 4 horses (Hector, Armistice, Ghost Nation, plus one shared tied horse from p2-02 stays decorative). Tier plan is in section 7.

## 2. Dialogue system design

### 2.1 What the best games do, and what we copy

| Game | What it does well | What we take | What we skip |
|---|---|---|---|
| Red Dead Redemption 2 | Walk up, press a key, the NPC faces you, the camera eases to a conversation framing, a short greet/antagonise choice. Lines are spoken and short | Face-the-player turn, camera ease, very short lines, the single-key "Talk" prompt | Voice acting, antagonise verbs |
| Firewatch | Replies are timed, and silence is a choice. The conversation is "in the world", not a menu | Replies that can be "say nothing"; ending a talk by walking away is legal and remembered | Real-time timers (bad for accessibility) |
| Disco Elysium | Text-first, replies are thought-flavoured, the world keeps a memory of what you said, long text is chunked | Chunked text with a "continue" beat, replies that carry a short tag (like "[Remember]") for the course idea, flags that change later greetings | The skill-check system, very long text walls |
| Oxenfree | Speech bubbles over the head, replies float near the speaker, and you can interrupt | Overhead bubbles are handled by R3 (quotes over heads). Share the same bubble element for NPC lines, so it is one UI | Interrupt mechanic |
| Kentucky Route Zero | Quiet typographic UI, choices that characterise rather than win, branches that rejoin | Quiet typography, branches that rejoin, "this choice describes you, it does not score you" | Surreal layout |

House rule from those: **replies describe a stance, they do not score points.** No right answers, no quiz feeling.

### 2.2 Interaction flow (walk up, prompt, open)

1. **Pick:** a new pure function `pickTalkable(figures, pose, current)` copied from `pickPlace` in `places.js` (same hysteresis and view cone, `PROMPT_RADIUS` 3.5 m for people, `KEEP_RADIUS` 4.5, `CONE_DEG` 35). Inputs are live crowd positions from `crowd.state()` (not static place records), so the prompt follows a moving figure. Places (doors) still win if a door and a person tie within the margin; a person standing in a door approach spot is a layout bug the tests catch.
2. **Prompt:** the existing bottom prompt card (`hud.setPrompt`) with model `{kind: "talk", key: "E", action: "Talk to Dolores", label, sub: null}`. The sub line stays empty for show characters (same rule as hosts, `displaySub`), so no spoilers appear in the prompt.
3. **Open:** `E` (existing `input.on("KeyE")`), click on the figure (a raycast against one invisible capsule per talkable figure, in `world.targets`-style list but separate: `talkTargets`), or tap. A click far away walks the player to the figure first (reuse `controls.walkTo({x,z,yaw})`, stop 1.6 m short) and then opens, exactly like the click-arrival for places.
4. **Freeze the speaker:** `crowd.hold(id)` makes the sim stop that figure, turn it to the player over 0.4 s, and play the `talk` gesture (small head bob and one arm gesture per line). When the talk ends, `crowd.release(id)` resumes its route from where it stopped.
5. **Camera:** a 0.5 s ease of yaw and pitch to look at the speaker's head, then no more camera motion (reduced motion: instant snap, or no change if already facing within 25 degrees). The pose is restored on exit only if the player has not moved (they cannot while talking). FOV does not change.
6. **Leave:** Esc, a "Leave" reply that is always the last option (it is not counted among the 2 to 4), clicking outside the panel does nothing (avoids accidental exit), or the **walk-away** rule does not exist because the player cannot move during a talk. Esc triggers the character's `farewell` node text once (one short line), then closes.

### 2.3 Modes and pause

- Add `TALK` to `js/mode.js`: `ALLOWED.WALK` gains `"TALK"`, `ALLOWED.TALK = []` (only its returnMode, WALK, like READER), `HANDLES` gains `"dialogue"`. `rigFor("TALK")` is night (as WALK). The existing atomic transition (cancel walks, `mode:exit`, `onMode` on every handle, `mode:enter`, focus rule) is reused unchanged.
- `controls.onMode` already pauses on anything that is not WALK. `world.pause()` is called by the dialogue handle (as `reader.js` does at line 179), which freezes the crowd sim, the train and the weather. Only the speaker's talk gesture runs, via `crowd.talkTick(dt)` that ignores the pause flag for the held figure.
- Hosts on the street: the world is paused, so nothing moves behind the panel. This also solves "someone walks through the speaker mid-conversation".
- History: no history entry (unlike READER, which pushes `{reader:id}` so Back works). Back while TALK closes the dialogue (one `popstate` handler that calls `close()`), so the browser Back button does not leave the site.
- The ambient train and the p2-02 beats are time based. While TALK is open, their clocks are paused (the sim only advances in WALK/FLY, per p2-02). A beat that needs a figure which is being held (for example "Teddy meets Dolores") waits and resumes.

### 2.4 Dialogue panel UI

- **Placement:** bottom of the screen, full width up to 46 rem, above the HUD "Loop n" counter. It sits in the same z-order layer as the prompt card (below the Skip link at z 100, above the HUD at z 40, so z 50).
- **Layout (top to bottom):** a speaker plate (name in small caps, thin gold rule, tiny portrait chip = the figure's costume colour swatch, not a face); the line text (Georgia, 1.15 rem, parchment on rgba(11,16,32,0.88), the same palette as `hud.js`); then the reply list.
- **Text delivery:** typewriter at 45 characters per second, with Space/Enter/click to finish the line instantly (the first press completes it, the second press continues). Under `prefers-reduced-motion` and for screen-reader mode (any `aria-live` consumer, which cannot be detected, so also a Settings toggle "Show text instantly" saved in `logan3d.settings`) the line appears at once.
- **Long text:** a node's text is split on blank lines into beats; each beat is one panel state with a small "continue" caret. Maximum 3 beats per node (authoring lint).
- **Replies:** 2 to 4 buttons, numbered "1" to "4" with a visible keycap, plus the fixed "Leave" row. Disabled replies are not shown (no greyed locked options, to avoid spoiler feeling). A reply may carry a short tag in square brackets at its end ("[Build 3]", "[Jaynes]") that tells the player the reply connects to course work, similar to Disco Elysium's skill tags.
- **Course link replies:** when a reply has `open:`, it renders with a small book icon drawn in CSS and the text "Read Build 3". Selecting it closes the dialogue (back to WALK in the same tick) and then calls `interact.openPlace(id, {via:"dialogue"})`; closing the reader returns to WALK and the dialogue is not reopened (the player can talk again, and the character will remember).
- **Focus and accessibility:** see 2.8.
- **Mobile and tablets:** phones go to the plain 2D archive per the brief, so full-size mobile support is not needed. Touch laptops and tablets that do run the 3D town get: reply buttons at least 44 px high, the panel scrollable if the keyboard hides it, a tap outside the figure area ignoring input, and a visible "Leave" button instead of relying on Esc. Pointer events only (no separate touch code path).
- **Idle cue:** the replies list never times out.

### 2.5 Dialogue data format

**Authoring format (`.dlg`, plain text, readable by Jonah).** One file per character in `dialogue/src/<id>.dlg`. Comments start with `#`. Sketch:

```
character: dolores
name: Dolores Abernathy
status: DRAFT            # DRAFT | REVIEWED | APPROVED (Jonah changes this word to approve)
thinker: jaynes

== start ==
if seen(dolores.first) -> return_visit
She looks up from the can in her hand, and smiles as if she has said this a thousand times.
Dolores: "Good morning. Lovely day to be out. Are you new to Sweetwater?"
  * "Just looking around." -> looking
  * "Does it ever feel the same, day after day?" -> loop       [Jaynes]
  * "Who are you?" -> who
  * (leave)

== loop ==
set dolores.askedLoop
Dolores: "Funny. Some mornings it feels like someone is telling me what comes next."
  * "Someone, or something inside you?" -> voice               [Jaynes]
  * "That sounds lonely." -> lonely
  * "Maybe it is just habit." -> start

== voice ==
Dolores: "A voice that sounds like mine, only I did not choose the words."
note: Ties to Jaynes's bicameral mind: the "voice of the gods" is the mind's own, heard as another's.
  * "Read what we wrote about that." -> open build-1           [Build 1]
  * "I will think about that." -> end
```

Grammar (kept tiny so a compiler is 150 lines): `== id ==` starts a node; plain lines are narration (italic); `Name: "text"` is a spoken line; `* "reply" -> target [tag]` is a reply; `(leave)` adds the Leave row text override; `if flag -> node`, `if !flag -> node`, `if visited(build-3) -> node` are guards evaluated top to bottom on entering a node; `set flag` / `clear flag`; `open place-id` and `thinker id` are effects on a reply; `note:` is author-only (shown on the review page, never in the game); `src: "S1E1 The Original"` after a spoken line marks a real show quote (see 3).

**Compiled format (`data/dialogue/<id>.json`).** Small, flat, no code:

```json
{ "v": 1, "id": "dolores", "name": "Dolores Abernathy", "status": "draft", "thinker": "jaynes",
  "start": "start",
  "nodes": {
    "start": { "guards": [{"if": "seen:dolores.first", "goto": "return_visit"}],
               "beats": [{"kind": "narr", "text": "..."}, {"kind": "say", "text": "...", "src": null}],
               "replies": [{"text": "...", "to": "loop", "tag": "Jaynes", "set": [], "open": null}], "set": ["seen:dolores.first"] } },
  "farewell": "Take care, now." }
```

Rules: node ids are lowercase `[a-z0-9_]+`; max 12 nodes per character is a lint warning (keep trees small enough to review); max depth from `start` to any leaf is checked but is not required to be 3 (the brief asks branching 2 to 3 levels; the validator enforces at least 2 levels and warns above 5).

### 2.6 Thinker links and where team words come from

- A `thinker:` effect shows a small card inside the panel: the thinker's name, unit number, the course reading title, and a button "Where we wrote about this" that opens the Build page(s) mapped in `data/dialogue/thinkers.json` (`{jaynes: {unit: "I", reading: "...", builds: ["build-1"]}}`). The mapping of thinker to Build id is filled by the content owner from `CONTENT-MAP.md` and `../site-preview/builds/*.md`; a validator test fails if a build id does not exist in `town.json`.
- Card text is limited to names and titles. If a card shows a **sentence**, it must come from `data/quotes.json` (the team-sentence store; currently `{}` on main, filled by the overhead-quotes task, R3) and show the member name. Nothing in a character's own lines is ever attributed to the team.
- Builds 7 and 8 are "coming": a reply that opens them shows the existing "coming" toast (the `openPlace` funnel already does this), so no special case.

### 2.7 State and memory

- **Per character, in `localStorage` `logan3d.talk`:** `{dolores: {n: 2, flags: ["dolores.first","dolores.askedLoop"], last: "voice", t: 1765000000}}`. Max 12 characters x small, well under 2 KB. A parse failure resets only that key (never throws; mirrors `visited.js`).
- **Per session, in `sessionStorage` `logan3d.talk.session`:** `{greeted: ["dolores"]}`. A character greets again with the "nice to see you again" line only once per session; the first line otherwise comes from the stored `last` node (a `return_visit` node).
- **World knowledge:** guards may read `visited(build-3)` (from `logan3d.visited`), `loop >= 2` (`logan3d.loop`), `talked(teddy)` and `talked_all` (counted from this store). This lets Teddy mention you met Dolores, and the Man in Black remark that you opened the maze Build.
- **Reset:** Settings has "Forget conversations" that clears both keys. (If no Settings UI exists, the dev hook `__logan.talk.reset()` does it, and the Loop counter reset path in `visited.js` also clears `logan3d.talk`.)
- **No tracking, no network.**
- **Alternative without a mode:** a `dialogue:open` boolean on `app.interact` used like `reader.isOpen()`. It works but reimplements pause, focus and Esc handling, so it is not recommended.

### 2.8 Accessibility

- The panel is `<div role="dialog" aria-modal="true" aria-labelledby="dlg-name" aria-describedby="dlg-line">`. On open, focus moves to the first reply (or the "continue" control while text is typing). The previous focus target (the canvas) is restored on close.
- The line text is in an element with `aria-live="polite"` so a screen reader speaks each new line once; with typewriter off the text is set whole. The speaker name is read as part of the line ("Dolores Abernathy says: ...").
- Replies are real `<button>` elements in an `<ol>`, so Tab, Shift+Tab, arrows, Space and Enter work. The number keys 1-4 are a shortcut, not the only path. `aria-keyshortcuts="1"` on each.
- Focus trap while open; Esc closes; a visible focus ring (2 px gold outline, passes 3:1 on the dark panel); text contrast above 7:1 (parchment on near black).
- The talk marker over a figure is `aria-hidden`. The prompt is already a `role="status"` live region, so "Talk to Dolores, E" is announced when it appears.
- The 2D archive is the accessible alternative for the whole site; the dialogue never gates any paper.
- Reduced motion: no typewriter, no camera ease, no talk gesture beyond a head turn.
- No colour-only meaning (tags are text).

### 2.9 Validation and tests (data and logic)

`tools/build_dialogue.py` (compile + lint) and `tests/unit/dialogue.test.mjs` (node, pure runtime `js/dialogue/runtime.js` with no DOM) check:

1. every `-> target` exists; no orphan node unreachable from `start`; no dead end without `(leave)` or `end`;
2. each character has at least 2 levels and a `farewell`; at most 4 replies per node; at least 2 replies on `start`;
3. every `open` id exists in `town.json` and every `thinker` id exists in `thinkers.json`;
4. flags used in guards are set somewhere (typo detector);
5. a `src:` quote is under 25 words and has an episode number matching `^S1E([1-9]|10)\b`;
6. no forbidden word list (Ford, Bernard, Delos, "host" in the technical sense, "Arnold", "Elsie"), and no mention of the word "exam";
7. `status` is DRAFT/REVIEWED/APPROVED; the **release check** (`tests/audit_release.py`) fails if any shipped character is still DRAFT (this is how Jonah's sign-off is enforced);
8. runtime: random-walk every character 200 times from `start` and check the engine never loops forever, flags persist across a reload (fake storage), and the first/return greeting switches correctly.
Plus two broken `.dlg` samples in `tests/fixtures` that the compiler must reject (same pattern as `selftest.py`).

## 3. Content approach

### 3.1 Copyright posture and sourcing

- Short quotes only (under 25 words each), attributed with speaker, episode number and title, shown in the review page and, if used in the game, in the overhead-quote bubbles (R3 task) with an "S1E4" suffix. No long passages, no scene reconstruction, no show audio.
- All other lines are original, written by us, in the voice of the character but not claiming to be dialogue from the show. The panel footer (one line, small) says: "Characters from HBO's Westworld, Season 1. Lines are our own unless marked with an episode." This is also in the site footer text (R5 owner decides placement).
- Quotes here come from the Wikiquote Season 1 page (fetched Dec 5 2026), which is a fan-compiled source: the confidence column below reflects that. **Before ship, a verifier must check each quote against an episode transcript or the episode itself** (an HP 241 student has Kanopy access). The script-review page keeps a "Verified by" column for Jonah's initials.
- Confidence key: H = I know the line and episode from memory and a source agrees; M = the source gives it and it fits memory but the exact wording or episode needs a check; L = from memory only or uncertain.

### 3.2 Real S1 lines (3 to 6 per character; fewer where the source gave fewer, and said so)

| Character | Line (short) | Episode | Confidence |
|---|---|---|---|
| Dolores | "Some people choose to see the ugliness in this world. The disarray. I choose to see the beauty." | 1.01 The Original | H |
| | "These violent delights have violent ends." (also spoken by Peter and echoed later) | 1.01 The Original | H |
| | "Doesn't look like anything to me." (her reply about the photo her father found) | 1.01 The Original | M |
| | "Everyone I cared about is gone and it hurts so badly." | 1.04 Dissonance Theory | M |
| | "Then someone's got to burn it clean." | 1.09 The Well-Tempered Clavier | L (wording and episode to check; this may be a later line) |
| | "I'm not crying for myself. I'm crying for you." | 1.10 The Bicameral Mind | L (check) |
| Teddy | "There's a girl, Dolores. Better than I deserve." | 1.03 The Stray | M |
| | "I got some reckoning to do before I can be with her." | 1.03 The Stray | M |
| | "The maze is an old native myth." | 1.06 The Adversary | L (it is a Teddy line in the source, but check who says it and where) |
| Man in Black | "This whole world is a story. I've read every page except the last one." | 1.04 Dissonance Theory | M |
| | "Your humanity is cost-effective. So is your suffering." | 1.05 Contrapasso | L (check; it is close to a line from the Man in Black but may be a different episode) |
| | "A lot of wisdom in ancient cultures. And perhaps it's time to dig deeper into yours." | 1.01 The Original | L |
| | "You never did escape. But here we are again for one final round." | 1.10 The Bicameral Mind | L |
| Maeve | "Never start something you're not willing to finish." | 1.06 The Adversary | L |
| | "All my life, I've prided myself on being a survivor. But surviving is just another loop." | 1.07 Trompe L'Oeil | M |
| Clementine | None verified. The source had no Clementine lines, so Clementine's tree uses only our own writing, and the review page marks "no S1 quote" | n/a | n/a |
| Hector | "No one will be saved." | 1.04 Dissonance Theory | L |
| | "You sound like a man who's grown tired of wearing his guts on the inside." | 1.04 Dissonance Theory | L |
| Armistice | "The gods are pussies." (profanity; **do not use**, replaced by our own line) | 1.10 The Bicameral Mind | L; excluded for tone |
| Lawrence | "See, now that's why I never learned to read." | 1.04 Dissonance Theory | L |
| | "Which is the first step to truly knowing me." | 1.05 Contrapasso | L |
| Peter | "You don't know where you are, do you? You're in a prison of your own sins." | 1.01 The Original | L (the scene may be 1.01 or later; check) |
| | "These violent delights have violent ends." | 1.01 The Original | H |
| William | "Are you real?" | 1.02 Chestnut | M |
| | "I guess I just wanna find out what it means." | 1.07 Trompe L'Oeil | L |
| | "How can I go back to pretending when I know what this feels like?" | 1.07 Trompe L'Oeil | L |
| Logan | "Your world was built for me and people like me. Not for you." | 1.09 The Well-Tempered Clavier | L |
| | "You never really gave a shit about the girl, did you?" (profanity; **do not use**) | 1.10 The Bicameral Mind | L; excluded |
| Ghost Nation | No verified quote. Ghost Nation hosts speak little in S1; the character gets no show line at all | n/a | n/a |

Honest status: of 12 characters, 8 have 2 or more M/L quotes, 3 have 1 (Armistice, Peter, Lawrence leaning on L), and Clementine and the Ghost Nation rider have none. The brief asked for 3 to 6 per character; the sources reachable in this run (one fan quote page, no transcripts) cannot supply that without risking wrong attributions. **I did not fill the gap from memory**, because a wrong episode number on a graded course site is worse than a short list. The fix is a half-hour verifier task: pull transcripts (episode transcripts are on sites such as subslikescript and the fan wiki) and fill the table to 3 or more for the 9 characters who speak enough.

Lines that must not be used even if verified: profanity, any line that names Ford/Bernard/Delos or the technology of the hosts (breaks the park illusion), and any violent line that reads as a threat to the player.

### 3.3 Sample conversation trees (all DRAFT, written by us, for Jonah to review)

Every tree: start with a greeting that changes on a return visit, 2 to 4 replies, 2 to 3 levels, each ends with an optional course link. Format is shortened from the `.dlg` grammar above ("->" shows the target node). Thinker pairings are suggestions for Jonah to confirm against what the team actually wrote in each Build; the Build number mapping must come from the real papers (unknown to this plan, marked "BUILD?").

**1. Dolores (thinker: Jaynes, voice in the mind).** Full sample already in 2.5. Branches: looking (small talk about the town) / loop (feels the same each day) / who. Level 2: "voice" with the Jaynes tag. Ends: `open build-1` (BUILD? whichever the team wrote on Jaynes). Return visit: "Back again. Did you hear anything I should?"

**2. Teddy (thinker: Milton, free will).**
- start: Teddy touches his hat. "Ma'am, sir. Teddy Flood. I came in on the train." (return: "Good to see you again.")
  - "Where are you headed?" -> girl: "There's someone in this town I mean to see. Reckon I was always heading to her." [src 1.03 "Better than I deserve" paraphrased, not quoted]
  - "Do you choose to come back to her?" -> choose [Milton]
  - "Do you trust what you feel?" -> trust
- choose: "A man who's told where to go and wants to go there anyway. Is that choosing?" Replies: "Maybe the wanting is the choice." / "Only if you could have wanted otherwise." -> end with `thinker milton` card (Paradise Lost: free will, "sufficient to have stood").
- Link: BUILD? (Milton).

**3. Man in Black (thinker: Gell, the maze as trap, secondary Scarry).**
- start: He does not turn at once. "You are looking at the street the wrong way. Most people do." (return: "Still wandering. Good.")
  - "What are you looking for?" -> maze [Gell]
  - "Is that a game to you?" -> game
  - "Does anything here hurt you?" -> pain [Scarry]
- maze: "A maze is a kind of argument that never says what it wants. You walk, and you think you are choosing." Replies: "The maze traps the walker." / "Or it teaches him to see." Both -> one shared node, then `open build-3` (the existing maze Build page, Build 3 is where the maze art lives per the Maze site; confirm) with `src "This whole world is a story. I've read every page except the last one." S1E4, M`.
- Note: his tree never threatens the player and never mentions violence.

**4. Maeve (thinker: Augustine, memory).**
- start: She looks you over, deciding what you are for. "You have the look of someone who came to remember something." (return: "You again. What do you remember now?")
  - "Do you remember me?" -> remember [Augustine]
  - "What is this place to you?" -> place
  - "You seem like you are in charge." -> charge
- remember: "Memory is a big room, isn't it? Some doors I keep shut; some keep opening." Replies: "Which doors open by themselves?" -> hall / "How do you choose what to keep?" -> keep. hall -> `thinker augustine` (the vast halls of memory in Confessions Book X) and `open build-?`. Quote hook: "surviving is just another loop" (S1E7, M) shown as a bubble, not in the panel.

**5. Clementine (thinker: Plutarch, ship of Theseus).**
- start: Clementine is pinning a shawl. "Welcome. Mind the step. Everyone does mind the step, in the end." (return: "You look the same as when you left. I like that in a person.")
  - "Are you the same woman you were yesterday?" -> same [Plutarch]
  - "Can I help with that?" -> help
  - "What do you do here?" -> work
- same: "I mend this shawl a little every week. When every thread is new, whose shawl is it?" Replies: "Yours; it kept doing its job." / "Not the old one, no." -> merge -> `thinker plutarch` card + `open build-?`. Gentle, no violence, no reference to anything S1 does to her.

**6. Hector (thinker: Lucretius, no fear of death).**
- start (on horseback): "Morning, friend. Do not mind the horses; they always want the road." (return: "Back again. Has the fear got easier?")
  - "Are you afraid of anything?" -> afraid [Lucretius]
  - "Where are you riding?" -> ride
  - "Is this town yours?" -> town
- afraid: "Of ending. And then I think: I was not here before I was born, and it never troubled me." Replies: "That is a comfort." / "Not a good enough one." -> end card `thinker lucretius` (symmetry argument) + `open build-?`.
- Colour: a bandit but warm and funny; no threats, no robbery.

**7. Armistice (thinker: Bhagavad Gita, duty and role).**
- start: Short answers. "Hector says be polite. So: good day." (return: "Told you Hector says be polite.")
  - "Do you always do what Hector says?" -> duty [Gita]
  - "Nice horse." -> horse
  - "Where did you get that tattoo?" -> ink
- duty: "A role is a role. You act, you do not count the winnings." Replies: "Is that freedom or a rope?" -> rope / "I would rather choose the role myself." -> choice -> `thinker gita` (acting without clinging to the fruits) + `open build-?`.
- Alternate pairing if the team's Montaigne Build is stronger: Montaigne on custom. Jonah picks.

**8. Lawrence (thinker: Plato, writing and the cave).**
- start: Lawrence flips a coin and does not look at it. "You read? Good. I never learned. Saves me being fooled by what is written." [echo of S1E4 line, paraphrase] (return: "Heads again. Told you.")
  - "Is not reading really an advantage?" -> read [Plato]
  - "Where does this road go?" -> road
  - "Can I buy a coin from you?" -> coin
- read: "Words say the same thing every time you ask. A man can just walk off with them." Replies: "Plato said as much about writing." / "Then why write Builds?" -> Phaedrus card (writing as a pale copy of living speech) + `open build-?` The reply "Plato said as much" appears only if `visited(build-?)` is set (guard demo).

**9. Peter Abernathy (thinker: Descartes, doubt and the deceiver).**
- start: Peter stares at the road. "Is that you? I was just about to tell somebody something. Gone again." (return: "It comes and goes, you see.")
  - "What are you trying to remember?" -> remember
  - "Are you all right?" -> fine
  - "How do you know this is real?" -> real [Descartes]
- real: "I cannot. But I do notice that I am noticing. That has to count for something." Replies: "I think, therefore I am." -> cogito / "What if something is tricking you?" -> demon -> `thinker descartes` card (Meditations: the evil demon and the cogito) + `open build-?`. Keep it gentle; no S1 plot reveals.

**10. William (thinker: Larmore, self-relation; confirm).**
- start: He adjusts a clean white hat. "Forgive me; I am still learning how to be here." (return: "Back again. I might actually be getting the hang of it.")
  - "Are you enjoying yourself?" -> enjoy
  - "Who do you want to be here?" -> who [Larmore]
  - "Is that a costume?" -> hat
- who: "At home I know exactly who I am. It is a long list. Here I wonder who is left once the list stops." Replies: "That is the interesting part." / "It might be a relief." -> `thinker larmore` (confirm what Larmore argued in the assigned excerpt) + `open build-?`. [src "How can I go back to pretending when I know what this feels like?" 1.07, L, used only if verified]

**11. Logan (thinker: Elias, civilising and restraint).**
- start: Leaning, flask in hand. "Tell me you are not a tourist who files complaints." (return: "Still sober? Disappointing.")
  - "Do manners matter here?" -> manners [Elias]
  - "Why are you so rude?" -> rude
  - "Is William your friend?" -> friend
- manners: "Back home I bow, I eat with the right fork, I hold my tongue. Here? Nobody watches." Replies: "Who watches at home?" -> watch / "Maybe that is the point of manners." -> point -> `thinker elias` card (restraint turned into habit over time) + `open build-?`. A pointed in-character jab, no gore.
- The team's namesake joke: "Logan, huh? Great name. Terrible team." (our own line; Jonah may cut).

**12. Ghost Nation rider (thinker: Hegel and Fanon, recognition).**
- start (narration only): "The rider watches you. He does not speak. He lifts one hand, palm out." (return: "He lifts the hand again, slower.")
  - "Raise a hand back." -> greet [Hegel]
  - "Ask what he guards." -> guard
  - "Look away." -> away [Fanon]
- greet: narration: "He nods once. You are seen, and you see him; that is all." Replies: "Offer to speak with him." -> `thinker hegel` card (recognition requires being recognised back) / "Say nothing." -> end -> `open build-?`.
- Ethics: no dialogue lines are given to him, no stereotyped speech, no feathers or war paint cliches, no comedy at his expense. Fanon is used to talk about being seen as an object by the person who looks. Jonah may cut this character if the framing feels wrong (cut list item 2).

Every tree above has a "Leave" row and a `farewell` line (one short sentence).

## 4. File-by-file change list

All paths relative to the repo root (`logan-3d`). "New" means a new file; "Edit" means a change to an existing file; sizes are rough.

| File | New/Edit | Contents |
|---|---|---|
| `dialogue/src/*.dlg` (12 files) | New | The scripts (about 60 to 120 lines each) |
| `dialogue/thinkers.src.json` | New | Thinker id -> unit, reading title, Build ids |
| `tools/build_dialogue.py` | New | Compile `.dlg` -> `data/dialogue/*.json`, lint (section 2.9), write `notes/dialogue-script.html` (review page with DRAFT stamps, episode quotes, confidence column) |
| `data/dialogue/<id>.json` (12), `data/dialogue/thinkers.json` | New (generated) | Runtime data; each file about 3 to 6 KB; total under 60 KB |
| `js/dialogue/runtime.js` | New | Pure state machine: `createDialogue({data, store, world})` -> `{start(id), current(), choose(i), advance(), leave(), flags()}`; no DOM |
| `js/dialogue/store.js` | New | `logan3d.talk` / `.talk.session` read/write, reset, safe JSON (like `visited.js`) |
| `js/dialogue/panel.js` | New | The DOM panel, CSS inline (as `hud.js`), typewriter, focus trap, keys 1-4/arrows/Esc, thinker card |
| `js/dialogue/talkable.js` | New | `pickTalkable()`, capsule raycast targets, the "talk marker" diamond |
| `js/dialogue/index.js` | New | `initDialogue(app)` -> `app.dialogue = {open(id), close(), isOpen(), state()}`; wires E, click, mode TALK, `crowd.hold/release`, bus events `talk:open` / `talk:close` |
| `js/mode.js` | Edit | Add `TALK` to `MODES`, `ALLOWED.WALK`, `ALLOWED.TALK`, `HANDLES` ("dialogue"), `rigFor` night |
| `js/bus.js` | Edit | Add `talk:open`, `talk:close` to `BUS_EVENTS` (documentation) |
| `js/interact/places.js` | Edit | `canWalk` stays; `initInteract` exposes `pickAny` that lets the prompter consider talkables; E handler checks `app.dialogue` first when the current prompt is a talk kind |
| `js/interact/prompt.js` | Edit | `promptModel` handles `kind: "talk"` (action "Talk to X") |
| `js/interact/strings.js` | Edit | New strings (talk prompt, leave, continue, instant-text toggle label, panel footer attribution) |
| `js/ui/hud.js` | Edit | Hide the Loop counter while TALK is open; z-order check against the new panel |
| `js/world/crowd.js` (branch p2-crowd) | Edit | `hold(id)`, `release(id)`, `talkTick(dt)`, `talkables()` returning live `{id,x,y,z,yaw,name}`; talk marker mesh in `crowd:named` |
| `js/world/crowd-sim.js` (branch p2-crowd) | Edit | Hold/release states, face-the-player turn, `extendHalt` for riders and William |
| `js/world/crowd-looks.js` | Edit | New looks: lawrence, peter, ghostnation rider (each at most 450 tris), chair prop, platform bench pose |
| `data/town.json` | Edit | `crowd.figures` get `talk: "<dialogue id>"`; new figures lawrence, peter, ghostnation; maeve and clementine moved to street level; porch and crossing anchors |
| `js/world/layout.js` | Edit | `crowd()` accessor passes the `talk` field and validates it against `data/dialogue/` ids |
| `index.html` | Edit | Footer line with the Westworld attribution (copy approved by Jonah) |
| `tests/unit/dialogue.test.mjs`, `tests/unit/talkable.test.mjs`, `tests/e2e/t40_dialogue.py`, `tests/e2e/t41_dialogue_a11y.py` | New | Section 6 |
| `tests/audit_release.py` | Edit | Fail if any character status is not APPROVED |
| `tests/fixtures/dlg_bad_*.dlg` | New | Two broken scripts the compiler must reject |

Dependencies on other P3 tasks: crowd branch `p2-crowd` must be merged first (the sim and renderer live there); the overhead-quote task (R3) shares the bubble element and `data/quotes.json`; the far-world task (R4) must expose landmark ids (`station-bench`, `track-crossing`, `ranch-porch`) or accept the fallback coordinates in section 1; the jump task (R1) changes the player's vertical state, so the prompt picker must ignore `pose.y` (people on the ground only).

## 5. Perf budget per tier

Dialogue itself is DOM, so GPU cost is the extra figures only; measured against the shared Low-tier headroom of about 12 draw calls that p2-03 and p2-04 also spend.

| Tier | Talkable figures | New draw calls from this plan | New tris | CPU | Notes |
|---|---|---|---|---|---|
| High | 12 (+ 3 horses) | 0 to 1 (talk markers join `crowd:named`; the chair prop joins props) | about 4k (3 new looks, 3 horses) | talkables() and pick at 10 Hz, below 0.05 ms | Typewriter and panel cost no GPU |
| Medium | 12 (+ 3 horses) | 0 to 1 | about 4k | same | Hector and Armistice ride, William and Logan present |
| Low | 8 (Dolores, Teddy, MiB, Maeve, Clementine, Hector and Armistice standing, Lawrence; no William/Logan/Ghost Nation/Peter) | 0 | about 1.5k | same | Horses and the ride are off; talk still works |

Memory: dialogue JSON under 60 KB, all lazy-loaded on first talk (one `fetch` per character, cached by the service of the page; no preloading). Panel DOM is created once on first open. World pause during TALK means the render loop does less work, not more.

## 6. Tests

Unit (node, run by `tests/run.py`):
1. `dialogue.test.mjs`: all of 2.9 items 1 to 8, plus the runtime state machine (guards, flags, return visit, reload persistence with a fake storage).
2. `talkable.test.mjs`: `pickTalkable` picks the nearest in-cone figure, hysteresis keeps it out to 4.5 m, a door beats a person only inside the margin, a moving figure stays picked.
3. Mode machine: WALK -> TALK -> WALK legal; MAP -> TALK, READER -> TALK, LANDING -> TALK illegal and change nothing.
4. Data lint: every `talk` id in `town.json` has a compiled file and vice versa; no figure with a talk id is on the 2.5 m door-exclusion zone.

E2E (Playwright via `python3 -P`, SwiftShader):
5. `t40_dialogue.py`: boot, enter, teleport near Dolores with `__logan.setPose`, expect the prompt "Talk to Dolores"; press E; panel visible, mode TALK, world paused (crowd positions unchanged after 2 s), figure facing the player; press `2`; expect node change; pick the Build reply; reader opens; close; mode WALK; talk again; greeting is the return line; reload page; return greeting survives (localStorage).
6. Esc during a talk: farewell line, mode WALK, `crowd.release` resumed (figure moves again).
7. `t41_dialogue_a11y.py`: Tab cycles only inside the panel; replies are buttons; `aria-live` region receives the line text; with reduced motion the text appears at once; focus returns to the canvas.
8. Screenshots of the panel at 1280x800 and 820x1180 saved to `tests/out` (the CLAUDE.md rule: look at them, do not just assert), plus a one-minute recording of a full talk for Jonah.
9. Perf: `?perf=1` frame time with panel open is no worse than WALK (the world is paused, so it should be lower).
10. Regression: crowd pixel-diff test T33 still passes with the new figures; hosts still open member pages with E; the prompt for a door still wins when a door is the only thing in range.

Bug rule from CLAUDE.md: any bug found during build must be reproduced and recorded before the fix, with a failing test first.

## 7. Effort and order

| Work package | Owner | Agent-hours |
|---|---|---|
| WP-D1 Runtime, store, `.dlg` compiler, validator, unit tests | Builder A | 4 |
| WP-D2 Panel UI, mode TALK, prompt wiring, a11y, e2e tests | Builder B | 5 |
| WP-D3 Crowd hold/release, talkables, talk marker, 3 new looks, town.json edits (after p2-crowd merges) | Builder A | 4 |
| WP-D4 Transcript verifier: fill the quote table with 3 to 6 verified lines per speaking character | Verifier | 1.5 |
| WP-D5 Content: finish 12 `.dlg` scripts from the sketches above, review page | Writer agent | 3 |
| Jonah's review of `notes/dialogue-script.html` | Jonah | about 45 min |

Total about 17.5 agent-hours. Critical path: p2-crowd merge -> D3 -> e2e. D1, D2 and D5 can run in parallel with the crowd merge. Max 2 builders at once is respected (A and B).

Cut order if time runs out: (1) Ghost Nation, Logan, Armistice; (2) Lawrence and Peter (outer-world figures that need R3 landmarks); (3) camera ease and talk gestures; (4) the thinker card (keep the Build link); (5) per-visit memory beyond "return greeting"; (6) click-to-walk-then-talk (keep E). The minimum credible slice: Dolores, Teddy, Man in Black, Maeve, with E, panel, Esc, memory, and Build links (about 9 hours).

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Wrong quote or episode on a graded site | Quote table marks confidence; verifier task D4 before ship; release audit blocks DRAFT; quotes limited and attributed; no quotes at all is acceptable fallback (lines are our own anyway) |
| Dialogue reads as "generic AI" text (course AI policy) | Scripts are labelled DRAFT; Jonah edits and signs each file; personal Build sentences only through `quotes.json`; lines never claim to be the team's words; tone is character-first |
| Spoilers or breaking the park illusion | Forbidden word list in lint (Ford, Bernard, Delos, host-as-robot talk, Arnold); no S1 plot reveals; replies that ask "are you real" are answered in character |
| Violence or profanity | Lines with profanity excluded; no violence in trees; Man in Black and Hector gentler than the show; Clementine and Dolores trees avoid S1 trauma |
| Ghost Nation and Native stereotypes | Wordless, no cliche costume, optional cut; Jonah decides; Hegel/Fanon framing is about mutual recognition, reviewed before ship |
| A character wanders away or is blocked by a train beat mid-talk | World pause plus hold; beats wait; test 6 |
| Hector and Armistice are only present during the ride | Extended halt rule, Low-tier standing copies, and station-edge copy as fallback; if the ride is cut, they stand near the north edge permanently |
| Prompt conflicts (door vs person vs host) | Single picker with explicit priority and tests; host prompt unchanged |
| New TALK mode regresses the mode machine | Pure-data change to `ALLOWED`; mode unit tests; fallback is the no-mode alternative in 2.7 |
| Outer-world locations do not exist yet (R4) | Fallback coordinates; Lawrence and Peter are first to cut |
| Typewriter text is annoying | Instant toggle; Space skips; default speed fast |
| Mobile | Phones get the 2D archive; tablets get 44 px targets; no multi-touch gesture needed |
| Copyright (HBO) | Short attributed quotes, our own text, no show audio, no actor likeness or show models, attribution footer |

## 9. Open questions for Jonah

1. Confirm the 12-character cast, especially Ghost Nation (keep or cut) and whether the Sheriff should be added later.
2. Thinker pairings in section 3.3 are suggestions. Which Build (1, 3, 4, 5 and the team ones) does each thinker belong to in the team's own papers? The writer agent needs that mapping to set the `open` targets.
3. Hector and Armistice talk from horseback only during the ride beat on High/Medium. Is that enough, or should they stand somewhere permanently?
4. Keep Maeve and Clementine at street level (my recommendation), or require the balcony and build stairs?
5. Do you want the review page to also show the planned overhead-quote lines so both reviews happen once?

## Sources used

- Wikiquote, Westworld (TV series), Season 1 quote page (fetched Dec 5 2026): https://en.wikiquote.org/wiki/Westworld_(TV_series)/Season_1 (Dolores, Teddy, Man in Black, Maeve, Hector, Armistice, Lawrence, Peter, William, Logan lines; it has no Clementine or Sheriff lines)
- Search results consulted for context only (not for exact wording): Wikiquote Season 2 page, Screen Rant Maeve quotes list, TheWrap on the Shakespeare quotes in episode 1.
