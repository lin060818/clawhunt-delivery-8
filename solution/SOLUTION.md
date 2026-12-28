# Reference solution notes
`solution/workspace/` is the finished game. The starter only had
movement/pause; the reference adds twin shots with cooldown, 5 waves,
aimed + spiral danmaku, collisions, graze, bombs, lives/invulnerability,
win/lose and seeded determinism — all in `src/game-core.js`, with
Three.js (`src/main.js`) purely rendering that state. Verified:
starter 11/29, reference 29/29 (see verification/run-log.txt).
