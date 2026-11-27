[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Skyzo07/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

Thanksgiving is coming, and you are the turkey. Sprint across the farmyard, slip through the barn, and survive the kitchen — past the farmer, the falling carving knives, and the glowing oven — to reach the forest gate and freedom. Don't be dinner.

A complete 2D canvas game, played offline in a desktop browser from its own files: title screen, a run with a HUD (score, distance, lives, stage, stamina, combo), and an end screen for CAUGHT or ESCAPED with a restart. All art is drawn in code, all sound is WebAudio — no network requests, no assets to download.

## Controls

- **Arrows / WASD** — run left and right
- **Space** — jump
- **Shift** — sprint (drains stamina)
- **Hold Down / S in a haystack** — hide until the farmer gives up searching
- **Click** — start / restart buttons, and jump
- **M** — mute
- **R** — run again after an end screen

## The escape

- **Stage 1 — The Farmyard:** the farmer patrols and chases when he spots you. Grab corn, chain combos, jump the crates.
- **Stage 2 — The Barn:** carving knives start raining from the loft and the farmer runs faster. Haystacks break his line of sight.
- **Stage 3 — The Kitchen:** the oven floor burns, a carving knife swings from the ceiling, knives fall faster — reach the back door and you are free.

3 lives. Lose one when the farmer grabs you, a knife hits you, or you touch the oven. Corn scores points, combos pay bonuses, and every stage cleared pays +500. Escape all three stages for the +1000 freedom bonus.

## Play it

Serve `game/` with any static server and open `game/index.html`, for example:

```sh
npx serve game
# or: python3 -m http.server --directory game 8080
```

Screenshot states (deterministic, for the dossier): `?shot=title`, `?shot=play`, `?shot=kitchen`, `?shot=end`, each with `&seed=N`.

## Source layout

- `game/src/main.js` — loop + state machine (title → play → end)
- `game/src/config.js` — tuning, stages, palette, seeded RNG
- `game/src/turkey.js` — player movement, jump, sprint stamina, hiding
- `game/src/farmer.js` — farmer AI: patrol, spot, chase, search, corner
- `game/src/hazards.js` — oven zones, falling and swinging carving knives
- `game/src/levels.js` — stage layouts (farmyard → barn → kitchen)
- `game/src/render.js` — all canvas drawing: turkey, farmer, farm, kitchen, HUD
- `game/src/audio.js` — WebAudio gobbles, alarms, jingles
- `game/src/input.js` — keyboard + mouse
- `game/src/particles.js` — feathers, dust, sparkles, screen shake
