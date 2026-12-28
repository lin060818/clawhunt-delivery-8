# Task: Neon Danmaku — bullet-hell shooter in Three.js (medium)

## Original requirement
Build one complete, playable, assessable bullet-hell (danmaku) game
with Three.js: original requirement, starter project, reproducible
runtime, reference finished game, plus assessment material (executable
tests and an agent playtest rubric).

## What to build
A vertical bullet-hell shooter on a 12x16 field. The player ship sits
near the bottom; waves of enemies descend from the top and fill the
screen with patterned bullets (danmaku). Survive and clear 5 waves.

Architecture contract (so the game is testable without a browser):
- `src/game-core.js` holds ALL rules and exports
  `createGame(seed)`, `step(game, input, dt)`, `togglePause(game)`,
  `FIELD`, `PLAYER`. It must not touch the DOM or Three.js.
- `src/main.js` is only the Three.js rendering/input layer.
- `index.html` loads Three.js via an import map and shows a HUD.

## Rules the core must implement
1. Player movement clamped to the field; Shift focus = slower speed.
2. Twin shots with a fire-rate cooldown; bullets culled off-field.
3. Five waves of enemies that descend, sway, and fire two danmaku
   patterns: aimed 3-way spreads and rotating spirals.
4. Player bullets damage enemies; kills add score.
5. Enemy bullet hit costs a life; respawn grants brief
   invulnerability; losing the last life ends the game.
6. Graze: a bullet passing close (but not hitting) scores once.
7. Bomb: clears all enemy bullets, damages enemies, brief protection,
   limited stock.
8. Pause freezes the simulation; clearing wave 5 wins.
9. Deterministic: same seed + same inputs = same outcome.

The starter `workspace/` implements movement/pause only; everything
else is TODO. Finish it so `node verifier/verify.mjs workspace`
passes 29/29, and the game plays end to end in the browser.
