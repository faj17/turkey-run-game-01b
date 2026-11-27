# Turkey Dash: The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/faj17/turkey-run-game-01b/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/faj17/turkey-run-game-01b/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A 2D canvas escape game: you are a turkey on Thanksgiving morning, and the farmer
wants you for dinner. Run from the farmyard, through the barn, past the glowing oven
in the kitchen, and slip out through the forest gate.

## How to play

Open `game/index.html` in a desktop browser (no server or network needed).

- **Arrows / WASD** — run (hold right to sprint, left to back off)
- **Space** — jump, press again mid-air for a double jump
- **J or click** — dash toward the pointer
- **H (near a haystack)** — hide and break the farmer's line of sight
- **M** — sound on/off, **R** — restart, **Esc** — back to the title screen

Collect corn for +10 points each. Jump fences and hay bales, dodge the swinging
carving knife and the hot oven. The farmer chases, searches when he loses you, and
tries to corner you when he spots you — watch the alert meter. You have 3 lives;
reach the forest gate at the end of the kitchen to escape.

## The chase

- **Farmyard** — fences, hay bales and corn; the farmer stalks behind you.
- **Barn** — tighter gaps, the carving knife starts swinging.
- **Kitchen** — ovens glow hot, knives swing faster, the farmer sprints when he spots you.

Hiding in a haystack drains his spot meter. Getting grabbed costs a life and shoves
the farmer back — a narrow escape stays fair.

## Tech

Vanilla JavaScript ES modules, no libraries, no network requests. All art is drawn
in code on canvas; all sound is synthesized with WebAudio. Source is split by job:

- `game/src/config.js` — tuning, stages, palettes
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — WebAudio synth sounds and music
- `game/src/turkey.js` — player movement, jump, dash, hide, lives
- `game/src/farmer.js` — farmer AI (chase, search, corner, spot meter)
- `game/src/hazards.js` — oven, knife, fences, corn, haystacks
- `game/src/world.js` — stage scrolling and distance
- `game/src/render.js` — all canvas drawing, HUD and screens
- `game/src/main.js` — game loop and state machine

Deterministic screenshots: `game/index.html?shot=start|play|kitchen|end&seed=N`.

## License

MIT — see [LICENSE](LICENSE).
