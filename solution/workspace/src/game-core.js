// Neon Danmaku - deterministic game logic core (no rendering, no DOM).
// The Three.js layer in main.js only draws this state; every rule lives
// here so the verifier can exercise the whole game headlessly in Node.
export const FIELD = { width: 12, height: 16 }; // play field, world units
export const PLAYER = { radius: 0.12, speed: 7, focusSpeed: 3, startLives: 3 };
export const SHOT_INTERVAL = 0.12;
export const BOMB_START = 3;

function rng(seed) { // mulberry32, deterministic per seed
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGame(seed = 1) {
  return {
    seed, rand: rng(seed), time: 0, score: 0, graze: 0,
    lives: PLAYER.startLives, bombs: BOMB_START,
    player: { x: 0, y: -6, alive: true, invulnUntil: 0 },
    enemies: [], playerBullets: [], enemyBullets: [],
    wave: 0, nextWaveAt: 0.5, shotCooldown: 0, bombCooldown: 0,
    paused: false, over: false, won: false, kills: 0, shotsFired: 0,
  };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function spawnWave(g) {
  g.wave += 1;
  const n = 3 + Math.min(5, g.wave);
  for (let i = 0; i < n; i++) {
    const x = -4.5 + (9 * i) / Math.max(1, n - 1) + (g.rand() - 0.5);
    g.enemies.push({
      x: clamp(x, -5.5, 5.5), y: FIELD.height / 2 + 1 + i * 0.4,
      hp: 6 + g.wave * 2, maxHp: 6 + g.wave * 2, radius: 0.45,
      pattern: i % 2 === 0 ? "aimed" : "spiral",
      fireTimer: 0.6 + g.rand() * 0.8, phase: g.rand() * Math.PI * 2,
      bornAt: g.time, scoreValue: 100 + g.wave * 10,
    });
  }
  g.nextWaveAt = g.time + 9;
}

function enemyFire(g, e) {
  if (e.pattern === "aimed") {
    const dx = g.player.x - e.x, dy = g.player.y - e.y;
    const d = Math.hypot(dx, dy) || 1, sp = 3.2;
    for (const off of [-0.12, 0, 0.12]) {
      const c = Math.cos(off), s = Math.sin(off);
      g.enemyBullets.push({ x: e.x, y: e.y - 0.4, radius: 0.14,
        vx: ((dx / d) * c - (dy / d) * s) * sp,
        vy: ((dx / d) * s + (dy / d) * c) * sp });
    }
    e.fireTimer = 1.4;
  } else {
    const arms = 10, base = e.phase + g.time * 1.7, sp = 2.1;
    for (let i = 0; i < arms; i++) {
      const a = base + (i * 2 * Math.PI) / arms;
      g.enemyBullets.push({ x: e.x, y: e.y, radius: 0.14,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.6 });
    }
    e.fireTimer = 1.1;
  }
}

export function step(g, input = {}, dt = 1 / 60) {
  if (g.paused || g.over) return g;
  g.time += dt;
  const p = g.player;
  if (p.alive) {
    const sp = input.focus ? PLAYER.focusSpeed : PLAYER.speed;
    p.x = clamp(p.x + (input.dx || 0) * sp * dt, -FIELD.width / 2 + 0.3, FIELD.width / 2 - 0.3);
    p.y = clamp(p.y + (input.dy || 0) * sp * dt, -FIELD.height / 2 + 0.3, FIELD.height / 2 - 0.3);
    g.shotCooldown -= dt;
    if (input.shoot && g.shotCooldown <= 0) {
      g.shotCooldown = SHOT_INTERVAL;
      for (const off of [-0.18, 0.18]) {
        g.playerBullets.push({ x: p.x + off, y: p.y + 0.4, vx: off * 0.6, vy: 14, radius: 0.12 });
        g.shotsFired += 1;
      }
    }
    g.bombCooldown -= dt;
    if (input.bomb && g.bombs > 0 && g.bombCooldown <= 0) {
      g.bombs -= 1; g.bombCooldown = 1;
      g.score += g.enemyBullets.length * 5;
      g.enemyBullets = [];
      p.invulnUntil = g.time + 2;
      for (const e of g.enemies) e.hp -= 4;
    }
  }
  if (g.time >= g.nextWaveAt && g.wave < 5) spawnWave(g);
  for (const e of g.enemies) {
    e.y -= dt * 0.55;
    e.x += Math.sin(g.time * 1.3 + e.phase) * dt * 0.7;
    e.x = clamp(e.x, -5.7, 5.7);
    e.fireTimer -= dt;
    if (e.fireTimer <= 0 && e.y < FIELD.height / 2 && p.alive) enemyFire(g, e);
  }
  for (const b of g.playerBullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
  for (const b of g.enemyBullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
  // player bullets vs enemies
  g.playerBullets = g.playerBullets.filter((b) => {
    if (b.y > FIELD.height / 2 + 1) return false;
    for (const e of g.enemies) {
      if (e.hp > 0 && Math.hypot(b.x - e.x, b.y - e.y) < b.radius + e.radius) {
        e.hp -= 1;
        if (e.hp <= 0) { g.score += e.scoreValue; g.kills += 1; }
        return false;
      }
    }
    return true;
  });
  g.enemies = g.enemies.filter((e) => e.hp > 0 && e.y > -FIELD.height / 2 - 1.5);
  // enemy bullets vs player (hit + graze)
  if (p.alive) {
    const invuln = g.time < p.invulnUntil;
    g.enemyBullets = g.enemyBullets.filter((b) => {
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (!b.grazed && d < 0.55 && d >= PLAYER.radius + b.radius) {
        b.grazed = true; g.graze += 1; g.score += 10;
      }
      if (d < PLAYER.radius + b.radius) {
        if (!invuln) {
          g.lives -= 1;
          if (g.lives <= 0) { p.alive = false; g.over = true; }
          else { p.x = 0; p.y = -6; p.invulnUntil = g.time + 2.5; g.enemyBullets = []; }
        }
        return false;
      }
      return Math.abs(b.x) < FIELD.width / 2 + 1.5 && Math.abs(b.y) < FIELD.height / 2 + 1.5;
    });
  } else {
    g.enemyBullets = g.enemyBullets.filter(
      (b) => Math.abs(b.x) < FIELD.width / 2 + 1.5 && Math.abs(b.y) < FIELD.height / 2 + 1.5);
  }
  if (g.wave >= 5 && g.enemies.length === 0 && g.time > g.nextWaveAt - 9 + 1) {
    g.won = true; g.over = true;
  }
  return g;
}

export function togglePause(g) { g.paused = !g.paused; return g.paused; }
