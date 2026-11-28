[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

Thanksgiving is coming, and you are the turkey. Sprint across the farmyard, slip through the barn, survive the kitchen — past the farmer, the falling carving knives, and the glowing oven — then crash the Thanksgiving dining room itself, dodge the flying plates and the chandelier blade, and dive out the open window to freedom. Don't be dinner.

A complete 2D canvas game, played offline in a desktop browser from its own files: title screen with difficulty select, a run with a HUD (score, distance, lives, stage, stamina, combo, noise, dash, decoys, shield, gravy slide), and an end screen for CAUGHT or ESCAPED with a restart — plus Thanksgiving Eve nights that run it back harder for bigger scores. All art is drawn in code, all sound is WebAudio — no network requests, no assets to download.

## v10 — dodges counted by SURVIVAL (built, measured — the outwit still never fired live, do not submit)

v10 changes what counts as a dodge, which is what starved v9's payoff: a cleaver counts when it **threatens** the turkey — comes within **~200 px** in any state (jumping, dashing, hiding, invulnerable, grounded) — and then passes the turkey's line or leaves play without hitting. Jumped, dashed, hidden, stood in emerge-grace, or simply outran it: if the blade threatened and whiffed, it is a dodge. The v9 intent rule is a subset (a jump/dash within 200 px sets intent AND threat), the no-hit requirement stays (a mistimed move still pays nothing — including a blade that hits a hiding turkey with no i-frames), each blade still counts at most once (a blade that passes and then expires pays once), and the payoff is unchanged: dodge **two** cleavers in one visit and the Chef trips — stunned ~1.7 s, toque in the air, **CHEF OUTWITTED! +500**, once per visit. But the honest measurement is negative a third time: across **10 smart-probe runs the outwit fired 0 times** — the survival rule's new cases (grace-pass, hide-pass, outrun-expiry, crate-pass) fired **zero times in live play**, because the blades that whiff without intent are the same blades that never threaten: a cleaver flies at 6 px/frame against a sprinting turkey's 5.7, so a blade thrown at a sprinting turkey closes at 0.3 px/frame and its 300-frame life expires before it ever reaches 200 px. A visit only ever produces **one** threatening blade — the one thrown while the turkey has slowed down — and eight of ten visits lost exactly one life in stage 4 to a blade hit, which can never count. The headline scores all beat v7 (best **6,149** vs 5,897, best in-play **4,399** vs 4,047, mean escape 5,880 vs 5,748, best combo x69 tying v7), but the visits earned FEWER dodge bonuses than v7's (8 in 10 vs 7 in 5) and no +500 ever landed, so the edge has no mechanism and is run variance — and the escape rate (9/10) is below v7's 5/5, the worst escape (5,589) below v7's worst (5,619), and the dumb autopilot escaped **0 times in 2 runs**. The mechanism is proven in isolation (20/20 new unit tests, 16/16 v8 suite unchanged; the v5–v7 suite's invulnerable-pass test and the v9 suite's intent-free-pass tests flip by design — those passes now count, as the rule requires) and the render is v8's, verified visually. **v7 stays live; v10 is a record, not a submission.** Three counting rules (v8 strict crossing, v9 intent, v10 survival) produced the same signature — exactly one dodge per visit, 0 outwits in 30 visits — so the binding constraint was never the counting rule: it is the threat geometry, and the levers left (the turkey slowing down twice in the dining room, or the Chef's throw patterns) are outside this task's constraints.

## v9 — dodges counted by INTENT (built, measured — the outwit still never fired live, do not submit)

v9 changes what counts as a dodge, which is what starved v8's payoff: a jump or a dash while a cleaver is closing within **~200 px** marks the blade, and the dodge pays when that blade then passes without hitting. The old rule also demanded the turkey be airborne *and* not invulnerable at the crossing itself, which excluded most real dodges — a dash-through never counted (dash i-frames), a jump during the 240-frame post-hit grace never counted, and the probe's two-jump cluster on one blade paid at most once only by luck. The no-hit requirement stays (a mistimed jump that gets hit still pays nothing), each blade still counts at most once, and the crossing itself is now tracked across frames, because a dashing turkey (11 px/frame vs the blade's 6) often drives the crossing with its own step and the sign flips inside the invulnerable overlap window. The payoff is unchanged: dodge **two** cleavers in one visit and the Chef trips — stunned ~1.7 s, toque in the air, **CHEF OUTWITTED! +500**, once per visit. But the honest measurement is negative again: across **10 smart-probe runs the outwit fired 0 times** — every visit produced exactly one dodge (9 of 10 visits; the tenth produced none), because the probe reacts to at most one blade per visit and the other blades arrive during hides, emerge-grace, or pass overhead without evasive action. The headline scores all edge v7 (best **5,954** vs 5,897, best in-play **4,169** vs 4,047, worst escape 5,759 vs 5,619, escapes **10/10**, throws 2.2 avg with the first two 3-throw visits, best combo **x70**), but the edge is within run variance and no +500 ever landed, so it is not the feature doing the work — and the dumb autopilot escaped **0 times in 2 runs** (both deaths pre-Chef, to the farmer, on code identical to v8's in stages 1–3). The mechanism is proven in isolation (12/12 new unit tests, 40/40 across all suites — including the dash-through the first implementation missed, which forced the across-frames crossing fix) and the render is v8's, verified visually. **v7 stays live; v9 is a record, not a submission.** The v10 lever is no longer the counting rule — it is the turkey's play in the dining room: a visit needs *two* blades each met with a jump/dash while closing, and the probe assembles that ~never.

## v8 — CHEF OUTWITTED! (built, measured — does NOT beat v7, do not submit)

v8 gives the Chef fight a payoff it never had: dodge **two** of his cleavers in one dining-room visit and he trips over his own feet — stunned ~1.7 s, toque in the air, stars circling his head, a big green **CHEF OUTWITTED! +500** banner, and no throws while he sits there dazed. Once per visit; a fresh visit is a fresh chance. The `?shot=dining` scene now composes that moment, and the title screen teaches it. But the honest measurement is negative: across **10 smart-probe runs the outwit fired 0 times** — the trigger needs 2 game-side dodges per visit, and the visits produced only 3 dodges total (v7's produced 7 in 5), because a game-side dodge is strict (airborne and not invulnerable when the blade crosses; dash-dodges and i-frame crossings never count). Best smart **5,814** is below v7's 5,897, best combo **x62** below x69, escapes **7/10** below 5/5 — only best in-play **4,064** edges v7's 4,047, by 17 points of noise. The feature itself is proven in isolation (16/16 unit tests, render verified visually) and v8 did not regress anything — the executed code is identical to v7's until 2 dodges accumulate — but a payoff no probe run ever produces cannot replace the better-measured v7. **v7 stays live; v8 is a record, not a submission.** The v9 lever is to count dodges by intent (jump/dash at a closing blade that then passes without hitting) instead of the strict crossing rule.

## v7 — the Chef's second blade always fires now

v7 closes the gap v6 left open: the fastest dash-heavy crossing could still slip past on a single throw, because the wind-up's release check cancelled the second blade once the turkey was past the Chef's 800 px sight range. Now the release distinguishes **hidden** from **merely far** — a turkey that slipped into a haystack mid-wind-up is still safe (he never throws at a turkey he can't see), but a far-but-visible turkey gets the cleaver: aimed, 6 px/frame, dodgeable by jump or dash for **+150 (CHEF DODGED!)**. Live proof: a second blade released at **829 px** past the old cancel range, and **every visit now meets exactly two cleavers — 10 throws in 5 smart-probe visits, zero one-throw crossings**, including the fastest sprint (94 s, escaped with all 3 lives). The escape still repeats — **5 escapes in 5 smart-probe runs** (best **5,897 points**, best combo **x69**, best in-play 4,047) — and the dumb autopilot escaped a third straight time (**5,819**). Honest note: best score is a touch below v6's 6,029 (-2.2%, within run variance) and no visit reached a third throw — the turkey reaches the Freedom Window before the next throw cycle — but the Chef is now unavoidable for every crossing, not just most. Stages 1–3 tuning is unchanged from v6.

## v6 — the Chef is unavoidable now (almost)

v6 closes the gap v5 left open: a perfectly sprinting turkey could still cross the Chef's table on a single greeting throw. Now he spots you from **800 px out** (was 520) — the greeting cleaver is in the air while you are still far down the table — and he throws again **every ~120 frames in chase** (was 150), so a sprinter meets **two cleavers per visit** in most runs (8 throws in 5 smart-probe visits, up from 7 in v5), with the chase lasting to the Freedom Window itself. The fight stays fair: the 60-frame wind-up, the visible telegraph, the slow aimed throws (6 px/frame), and the **+150 (CHEF DODGED!)** for every blade you jump or dash past are all unchanged — there are simply more blades to dodge, and the probes dodged them live (5 dodge reactions in 5 visits, including a DASH-dodge at 12 px). The escape still repeats — **4 escapes in 5 smart-probe runs** (best **6,029 points**, best combo **x67**, best in-play **4,204** — all the best numbers of any version) — and the dumb autopilot escaped too (**5,739** on the final code, after a first-ever dumb escape of 6,069 in the range-only round). Honest note: the fastest dash-heavy crossing can still slip past on one throw — the turkey outruns the Chef's sight range before the second wind-up releases — so the Chef is unavoidable for walkers, hiders, and most sprinters, but not literally for the perfect dash. Stages 1–3 tuning is unchanged from v5.

## v5 — the escape is routine now, and the Chef fights back

v5 closes the gap v4 left open: the escape was proven once, not routine (1 escape in 5 smart-probe runs), and the Chef threw a single cleaver before the turkey sprinted past him. Now the escape repeats — **5 escapes in 5 smart-probe runs** (best 5,859 points, best combo x61, every run reaching the dining room with lives to spare) — and the dining room is a real boss fight: **THE CHEF** throws the moment he spots you (a greeting throw on sight, then a throw every ~150 frames while he chases), he chases faster than a walking turkey (4.0 vs walk 3.8 — sprint, dash, or hide, walking away no longer works), and every cleaver you dodge pays **+150 (CHEF DODGED!)**. The dining room gives you the tools to survive him: two more haystacks to hide in (one in his own patrol, one by the Freedom Window), a 5-second grace at the stage-4 gate with free breather corn, and 4 seconds of cover after a hit there instead of 3. He never throws at a turkey hidden in the hay.

And the dining room finally has its boss: **THE CHEF** — tall toque, twirled moustache, hurled cleavers. He patrols the long table, chases at a walk you can outrun, and winds up with a shout before every throw. His cleavers are aimed at your height, so a grounded turkey must jump or dash through the throw — stand still and it is dinner time. The fifth power-up, the **GRAVY SLIDE**, is the answer to all of it: 8 seconds of slippery speed no hunter can match, and the farm dog gives up the chase entirely while you slide.

What v5 changed under the hood: the Chef throws on sight and every ~150 frames in chase (was 210), chases at 4.0 (was 3.0 — faster than walking, slower than sprinting), and a dodged cleaver pays +150; the dining room has three haystacks instead of one, 5 s of grace at its gate with free corn (was 3 s), and 4 s of i-frames after a hit there (was 3 s). Underneath, the probes were fixed too: the old "unstick" walked the turkey backwards into a chasing farmer (a life lost within a second of the maneuver, in run after run) — it now dashes forward instead, which is what a careful player does. Stages 1–3 tuning is unchanged from v4.

## Controls

- **Arrows / WASD** — run left and right
- **Space** — jump
- **Shift** — sprint (drains stamina, and it's LOUD — the farmer hears it)
- **X / K** — dash (a burst of speed with brief invincibility, on a cooldown)
- **C** — throw a corn decoy (the farm dog cannot resist it)
- **Gravy boats** — grab one for an 8-second GRAVY SLIDE: 1.35× speed, no stamina drain, the dog gives up
- **Golden corn** — +50 points, but the gobble is LOUD (the farmer hears it)
- **Feather shield** — absorbs one hit; one per stage, from stage 1
- **Hold Down / S in a haystack** — hide until the farmer gives up searching
- **Dodge a hurled cleaver** — every Chef cleaver you jump or dash past pays +150 (CHEF DODGED!)
- **1 / 2 / 3** — difficulty on the title screen (Farmhand / Farmer / Thanksgiving Day)
- **P / Esc** — pause (with the how-to on screen)
- **M** — mute
- **R** — run again after an end screen
- **N** — next night (Thanksgiving Eve) after an escape

## The escape

- **Stage 1 — The Farmyard:** the farmer patrols and chases when he spots you. A farm dog patrols too — faster than the farmer, but it can't enter a haystack and it will always abandon a chase for a thrown corn decoy. Grab corn, chain combos, jump the crates (or scramble over them).
- **Stage 2 — The Barn:** carving knives start raining from the loft and the farmer runs faster. Haystacks break his line of sight — and cover you from falling blades. A feather shield pickup absorbs one hit. Keep running: the rain falls where you were, not where you are going.
- **Stage 3 — The Kitchen:** the oven floor burns on a HOT / COOL cycle — cross in the cool window — a carving knife swings slowly from the ceiling, knives fall with a long warning flash — reach the dining room and you are nearly free.
- **Stage 4 — The Dining Room:** the table is set and YOU are the main course. Dinner plates rain from the chandelier, its blade swings low, the dog is back — and THE CHEF fights back: he spots you from 800 px out and hurls a cleaver the moment he sees you, then again every ~120 frames while he chases, faster than you can walk. Dodge his cleavers for +150 each — dodge TWO in one visit and he trips over his own feet, stunned and dazed with his toque in the air for **CHEF OUTWITTED! +500** — hide in the haystacks (one sits in his own patrol), and dive out the open window and you are free.

3 lives (4 on Farmhand, 2 on Thanksgiving Day). Lose one when the farmer, the dog or the Chef grabs you, a knife, plate or hurled cleaver hits you, or you touch a HOT oven. Corn scores points, combos pay bonuses and now survive stage clears, golden corn pays +50 but its gobble is loud enough to bring the farmer running — the noise meter shows how much he can hear. Every stage cleared pays +750 (plus +100 flawless) and earns a decoy, with a score breakdown on the banner. Escape all four stages for the +1000 freedom bonus — then press N for the next night, harder, with a score multiplier.

## Play it

Serve `game/` with any static server and open `game/index.html`, for example:

```sh
npx serve game
# or: python3 -m http.server --directory game 8080
```

Screenshot states (deterministic, for the dossier): `?shot=title`, `?shot=play`, `?shot=kitchen`, `?shot=dining`, `?shot=end`, each with `&seed=N`.

## Source layout

- `game/src/main.js` — loop + state machine (title → play → end), pause, nights, wiring, Chef + gravy + stage-clear breakdowns
- `game/src/config.js` — tuning, stages, palette, difficulties, seeded RNG
- `game/src/turkey.js` — player movement, jump, sprint stamina, hiding, shield, gravy slide
- `game/src/farmer.js` — farmer AI: patrol, spot, chase, search sweeps, corner rush, hearing
- `game/src/dog.js` — the farm dog: patrol, chase, haystack standoff, decoy distraction, gives up on a sliding turkey
- `game/src/chef.js` — THE CHEF (stage 4 boss): patrol, chase, wind-up, hurled cleavers, outwit stun
- `game/src/dash.js` — the dash move: burst speed + i-frames on a cooldown
- `game/src/noise.js` — the noise meter: loud turkeys get heard
- `game/src/pickups.js` — golden corn, feather shields, gravy slides, thrown-corn decoys
- `game/src/hazards.js` — oven zones (HOT / COOL cycles), falling and swinging carving knives, falling plates
- `game/src/levels.js` — stage layouts (farmyard → barn → kitchen → dining room)
- `game/src/render.js` — all canvas drawing: turkey, farmer, dog, THE CHEF, farm, kitchen, dining room, HUD
- `game/src/audio.js` — WebAudio gobbles, barks, alarms, jingles, per-stage music
- `game/src/input.js` — keyboard + mouse
- `game/src/particles.js` — feathers, dust, sparkles, screen shake, the farmer's flying hat, the Chef's flying toque
