# Agent playtest guide — Neon Danmaku

Setup: `cd solution/workspace && npx --yes serve .`, open the URL,
wait for the HUD (Score/Lives/Bombs/Wave/Graze). Screenshot each step.

1. Idle 3s: wave 1 enemies descend and fire aimed spreads + spirals.
2. Hold Z 5s under an enemy: it flashes/shrinks and dies, score rises.
3. Arrow keys + Shift: ship moves, focus movement is visibly slower.
4. Fly close past a yellow bullet without touching: Graze counter +1.
5. Press X during dense fire: all yellow bullets vanish, Bombs -1.
6. Take a hit: Lives -1, ship respawns blinking (invulnerable).
7. Press P: everything freezes, HUD shows PAUSED; P resumes.
8. Survive/kill through wave 5: HUD shows YOU WIN; R restarts.
   Or lose all lives: GAME OVER; R restarts.

Scoring (10 pts): playable start 2, both danmaku patterns visible 2,
shooting/kills/score 2, graze+bomb work 1, lives/game-over/restart 1,
pause+focus 1, HUD correct throughout 1. Pass bar: >= 8 with no
console errors. Automated equivalent: verifier/verify.mjs (29 checks).
