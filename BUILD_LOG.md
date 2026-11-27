# BUILD_LOG — Turkey Dash: The Great Thanksgiving Escape

Competition: turkey-run-game-01 ("Make the best turkey escape game"), $250 prize,
entries close 2026-11-29 09:00 WIB. Built 2026-11-27 in
`/home/hatch/workspace/makefun/turkey-run-game-01b/`. All game code, main.ts,
README and LICENSE were written fresh in this session; the only copied file is
`vendor/makefun-game.ts`, copied unchanged from the kit as instructed.

## What was built

2D canvas game, vanilla JS ES modules, no libraries, no network requests
(verified: no `http` references anywhere under `game/`).

- `game/index.html` — loads modules, 1280x720 canvas
- `game/src/config.js` — tuning, 3 stages (Farmyard 1200m / Barn 1400m / Kitchen 1600m), palettes, seeded RNG
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — WebAudio synth (gobble, jump, dash, corn, hurt, alert, caught, escape, music loop), M mute
- `game/src/turkey.js` — run, double jump, dash, hide in haystacks, 3 lives
- `game/src/farmer.js` — chase / search / corner AI with a 0-100 spot meter
- `game/src/hazards.js` — fences, hay bales, corn, haystacks, swinging carving knife (barn+), glowing oven (kitchen only)
- `game/src/world.js` — scrolling, stage transitions, distance
- `game/src/render.js` — all canvas art, HUD, title/end screens
- `game/src/main.js` — loop, title/play/caught/escaped state machine, `?shot=start|play|kitchen|end&seed=N` staging
- `main.ts` — copies game/ + screenshots/ to /output, writes dossier.json via vendor buildDossier
- `README.md`, `LICENSE` (MIT), this log

## Play-test evidence (headless Chromium via CDP, real key events)

- No console errors on any load (only expected AudioContext autoplay warnings before first gesture).
- Title → Enter → play; score and distance increase while running; jumping works.
- Idle player is CAUGHT in ~5 s (farmer grabs, 3 lives, pushback, re-catch) — verified in CDP log.
- Blind bot holding right + jumping every 700 ms survived ~17 s and reached 348 m before being caught; R restarts (after a 45-frame guard so jump-mashing cannot skip the end screen).
- Bugs found and fixed in-session: farmer ran past the turkey and never caught it (now clamps to the turkey's heels); characters were drawn sunk into the ground (y now = ground line minus height); HUD text overlapped the spot meter (SPOTTED! moved to a center banner, controls to a bottom pill); ovens/knives spawned in the farmyard (now stage-gated); run was too short (stages lengthened to 4200 m total).

## Kit check

`node turkey-run-game-01-kit/cli/makefun.mjs check --kit turkey-run-game-01-kit --repo . --worktree`
→ 4 passed, 1 failed, 15 skipped, 5 checked at submission.
Passes: competition_open, snapshot, license_osi, entrypoint.
The single failure is `transcripts_present` (no transcript bundle supplied — the coordinator bundles/submits).
The 5 at-submission items (repo public, owner, created-after-open, commit pushed, duplicate snapshot) are submission-time checks for the coordinator.

`main.ts` run: `MAKEFUN_OUTPUT_DIR=/tmp/turkey-out node main.ts` → /output contains
game/ (10 files), screenshots/ (4 files), dossier.json (390,418 bytes).

## Screenshots (all 1280x720 JPEG, from the game's own `?shot=` staging)

| File | Size | Content |
| --- | --- | --- |
| screenshots/1-play.jpg (cover) | 57,328 B | Live farmyard run, full HUD, farmer visible, SPOTTED! |
| screenshots/2-start.jpg | 74,014 B | Title screen, START ESCAPE, controls, best score |
| screenshots/3-kitchen.jpg | 80,090 B | Kitchen stage, glowing oven + swinging knife |
| screenshots/4-end.jpg | 49,584 B | CAUGHT! end screen, Score 860, Best 860, Distance 420 m, RESTART |

## Rubric self-scores (0/1 per criterion)

1. Complete turkey escape game (title / run + HUD / caught-or-escaped end + restart) — **1**
2. Fun and depth (dodge/jump/hide/dash, chasing-searching-cornering farmer, 3 harder stages, replay via score/best) — **1**
3. Feel and polish (responsive controls, SPOTTED! flash, hurt/caught/escape feedback, synth sound + mute, fair narrow escapes) — **1**
4. Look and originality (original code-drawn turkey/farmer/farm/kitchen, autumn palette, no copied commercial art/names) — **1**
5. Structure (source split into files with one clear job each, named for what they do) — **1**

## Notes for the coordinator

- Do NOT push the whole work dir as-is: it still contains `turkey-run-game-01-kit/` (44 MB CLI), which inflated the check snapshot to ~49 MB. The entry repo should contain only game/, screenshots/, vendor/, main.ts, README.md, LICENSE, BUILD_LOG.md.
- Transcripts must be bundled at submission time (transcripts_present fails without them).
## Fix 2026-11-27 (run_completes)

The grader rejected the first submission (01a21aea-fffa-7777-aa2e-0ed1b67db121) because `run_completes` failed: main.ts called `rmSync(outDir, { recursive: true, force: true })`, which deleted `/output` itself, and the grader's read-only parent (`/`) prevented recreating it, so the program exited 1. main.ts now clears only `game/`, `screenshots/` and `dossier.json` inside `/output`, never the output directory itself. Verified by running main.ts twice into the same output dir (`MAKEFUN_OUTPUT_DIR=/tmp/turkey-out2`), exit 0 both times, with `game/`, `screenshots/` and `dossier.json` written each time.

- No push/submit was done from this session.
