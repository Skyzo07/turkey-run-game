[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

Thanksgiving is coming, and you are the turkey. Sprint across the farmyard, slip through the barn, survive the kitchen — past the farmer, the falling carving knives, and the glowing oven — then crash the Thanksgiving dining room itself, dodge the flying plates and the chandelier blade, and dive out the open window to freedom. Don't be dinner.

A complete 2D canvas game, played offline in a desktop browser from its own files: title screen with difficulty select, a run with a HUD (score, distance, lives, stage, stamina, combo, noise, dash, decoys, shield, gravy slide), and an end screen for CAUGHT or ESCAPED with a restart — plus Thanksgiving Eve nights that run it back harder for bigger scores. All art is drawn in code, all sound is WebAudio — no network requests, no assets to download.

## v4 — the finale you can actually win (and prove it)

v4 closes the escape gap v3 left open: no autopilot run had ever reached the dining room, and the Chef had never been fought in live play. The exact killers are fixed, and the escape is now proven in a live play-through — a full course run that cleared all four stages, dodged a hurled cleaver from the Chef, and reached the YOU ESCAPED! screen with 5,644 points (best combo x21).

And the dining room finally has its boss: **THE CHEF** — tall toque, twirled moustache, hurled cleavers. He patrols the long table, chases at a walk you can outrun, and winds up with a shout before every throw. His cleavers are aimed at your height, so a grounded turkey must jump or dash through the throw — stand still and it is dinner time. The fifth power-up, the **GRAVY SLIDE**, is the answer to all of it: 8 seconds of slippery speed no hunter can match, and the farm dog gives up the chase entirely while you slide.

What v4 changed under the hood: a chase ends after 400 px of daylight instead of 520 (the old number outlasted a full stamina bar, so a chase was a death sentence), the farmer is slower in the kitchen and dining room and takes longer to go from spotting you to chasing, coming out of a haystack grants 2.5 seconds of cover instead of 1, and falling knives and plates warn for a full second and fall fast enough that a steadily running turkey is never under one when it lands — the rain punishes stopping, not running.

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
- **1 / 2 / 3** — difficulty on the title screen (Farmhand / Farmer / Thanksgiving Day)
- **P / Esc** — pause (with the how-to on screen)
- **M** — mute
- **R** — run again after an end screen
- **N** — next night (Thanksgiving Eve) after an escape

## The escape

- **Stage 1 — The Farmyard:** the farmer patrols and chases when he spots you. A farm dog patrols too — faster than the farmer, but it can't enter a haystack and it will always abandon a chase for a thrown corn decoy. Grab corn, chain combos, jump the crates (or scramble over them).
- **Stage 2 — The Barn:** carving knives start raining from the loft and the farmer runs faster. Haystacks break his line of sight — and cover you from falling blades. A feather shield pickup absorbs one hit. Keep running: the rain falls where you were, not where you are going.
- **Stage 3 — The Kitchen:** the oven floor burns on a HOT / COOL cycle — cross in the cool window — a carving knife swings slowly from the ceiling, knives fall with a long warning flash — reach the dining room and you are nearly free.
- **Stage 4 — The Dining Room:** the table is set and YOU are the main course. Dinner plates rain from the chandelier, its blade swings low, the dog is back — and THE CHEF patrols the table hurling cleavers at you. Dodge, slide, dive out the open window and you are free.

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
- `game/src/chef.js` — THE CHEF (stage 4 boss): patrol, chase, wind-up, hurled cleavers
- `game/src/dash.js` — the dash move: burst speed + i-frames on a cooldown
- `game/src/noise.js` — the noise meter: loud turkeys get heard
- `game/src/pickups.js` — golden corn, feather shields, gravy slides, thrown-corn decoys
- `game/src/hazards.js` — oven zones (HOT / COOL cycles), falling and swinging carving knives, falling plates
- `game/src/levels.js` — stage layouts (farmyard → barn → kitchen → dining room)
- `game/src/render.js` — all canvas drawing: turkey, farmer, dog, THE CHEF, farm, kitchen, dining room, HUD
- `game/src/audio.js` — WebAudio gobbles, barks, alarms, jingles, per-stage music
- `game/src/input.js` — keyboard + mouse
- `game/src/particles.js` — feathers, dust, sparkles, screen shake, the farmer's flying hat
