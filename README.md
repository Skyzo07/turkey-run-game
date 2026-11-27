[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

Thanksgiving is coming, and you are the turkey. Sprint across the farmyard, slip through the barn, survive the kitchen — past the farmer, the falling carving knives, and the glowing oven — then crash the Thanksgiving dining room itself, dodge the flying plates and the chandelier blade, and dive out the open window to freedom. Don't be dinner.

A complete 2D canvas game, played offline in a desktop browser from its own files: title screen with difficulty select, a run with a HUD (score, distance, lives, stage, stamina, combo, noise, dash, decoys), and an end screen for CAUGHT or ESCAPED with a restart — plus Thanksgiving Eve nights that run it back harder for bigger scores. All art is drawn in code, all sound is WebAudio — no network requests, no assets to download.

## Controls

- **Arrows / WASD** — run left and right
- **Space** — jump
- **Shift** — sprint (drains stamina, and it's LOUD — the farmer hears it)
- **X / K** — dash (a burst of speed with brief invincibility, on a cooldown)
- **C** — throw a corn decoy (the farm dog cannot resist it)
- **Hold Down / S in a haystack** — hide until the farmer gives up searching
- **1 / 2 / 3** — difficulty on the title screen (Farmhand / Farmer / Thanksgiving Day)
- **P / Esc** — pause (with the how-to on screen)
- **M** — mute
- **R** — run again after an end screen
- **N** — next night (Thanksgiving Eve) after an escape

## The escape

- **Stage 1 — The Farmyard:** the farmer patrols and chases when he spots you. A farm dog patrols too — faster than the farmer, but it can't enter a haystack and it will always abandon a chase for a thrown corn decoy. Grab corn, chain combos, jump the crates.
- **Stage 2 — The Barn:** carving knives start raining from the loft and the farmer runs faster. Haystacks break his line of sight. A feather shield pickup absorbs one hit.
- **Stage 3 — The Kitchen:** the oven floor burns, a carving knife swings from the ceiling, knives fall faster — reach the dining room and you are nearly free.
- **Stage 4 — The Dining Room:** the table is set and YOU are the main course. Dinner plates rain from the chandelier, its blade swings low, the dog is back — dive out the open window and you are free.

3 lives (4 on Farmhand, 2 on Thanksgiving Day). Lose one when the farmer or the dog grabs you, a knife or plate hits you, or you touch the oven. Corn scores points, combos pay bonuses, golden corn pays +50 but its gobble is loud enough to bring the farmer running — the noise meter shows how much he can hear. Every stage cleared pays +500 and earns a decoy. Escape all four stages for the +1000 freedom bonus — then press N for the next night, harder, with a score multiplier.

## Play it

Serve `game/` with any static server and open `game/index.html`, for example:

```sh
npx serve game
# or: python3 -m http.server --directory game 8080
```

Screenshot states (deterministic, for the dossier): `?shot=title`, `?shot=play`, `?shot=kitchen`, `?shot=dining`, `?shot=end`, each with `&seed=N`.

## Source layout

- `game/src/main.js` — loop + state machine (title → play → end), pause, nights, wiring
- `game/src/config.js` — tuning, stages, palette, difficulties, seeded RNG
- `game/src/turkey.js` — player movement, jump, sprint stamina, hiding, shield
- `game/src/farmer.js` — farmer AI: patrol, spot, chase, search sweeps, corner rush, hearing
- `game/src/dog.js` — the farm dog: patrol, chase, haystack standoff, decoy distraction
- `game/src/dash.js` — the dash move: burst speed + i-frames on a cooldown
- `game/src/noise.js` — the noise meter: loud turkeys get heard
- `game/src/pickups.js` — golden corn, feather shields, thrown-corn decoys
- `game/src/hazards.js` — oven zones, falling and swinging carving knives, falling plates
- `game/src/levels.js` — stage layouts (farmyard → barn → kitchen → dining room)
- `game/src/render.js` — all canvas drawing: turkey, farmer, dog, farm, kitchen, dining room, HUD
- `game/src/audio.js` — WebAudio gobbles, barks, alarms, jingles, per-stage music
- `game/src/input.js` — keyboard + mouse
- `game/src/particles.js` — feathers, dust, sparkles, screen shake, the farmer's flying hat
