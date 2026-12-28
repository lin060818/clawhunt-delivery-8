// Neon Danmaku - STARTER core. Movement exists; the rest of the rules in
// task.md are TODO: shooting, waves, danmaku patterns, collisions, graze,
// bombs, lives/game-over, win condition, pause.
export const FIELD = { width: 12, height: 16 };
export const PLAYER = { radius: 0.12, speed: 7, focusSpeed: 3, startLives: 3 };
export const SHOT_INTERVAL = 0.12;
export const BOMB_START = 3;

export function createGame(seed = 1) {
  return {
    seed, time: 0, score: 0, graze: 0,
    lives: PLAYER.startLives, bombs: BOMB_START,
    player: { x: 0, y: -6, alive: true, invulnUntil: 0 },
    enemies: [], playerBullets: [], enemyBullets: [],
    wave: 0, nextWaveAt: 0.5, shotCooldown: 0, bombCooldown: 0,
    paused: false, over: false, won: false, kills: 0, shotsFired: 0,
  };
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export function step(g, input = {}, dt = 1 / 60) {
  if (g.paused || g.over) return g;
  g.time += dt;
  const sp = input.focus ? PLAYER.focusSpeed : PLAYER.speed;
  g.player.x = clamp(g.player.x + (input.dx || 0) * sp * dt, -5.7, 5.7);
  g.player.y = clamp(g.player.y + (input.dy || 0) * sp * dt, -7.7, 7.7);
  return g;
}
export function togglePause(g) { g.paused = !g.paused; return g.paused; }
