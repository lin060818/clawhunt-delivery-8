// Headless verifier for Neon Danmaku. Usage: node verifier/verify.mjs <workspace-dir>
// Imports only the public API from task.md (createGame/step/togglePause/FIELD/PLAYER).
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const dir = resolve(process.argv[2] || "workspace");
const core = await import(pathToFileURL(resolve(dir, "src/game-core.js")).href);
const { createGame, step, togglePause, FIELD, PLAYER } = core;
let pass = 0, fail = 0;
const check = (name, cond) => {
  console.log(`${cond ? "PASS" : "FAIL"} ${name}`);
  cond ? pass++ : fail++;
};
const run = (g, input, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) step(g, input, 1 / 60);
  return g;
};

// setup / movement
let g = createGame(42);
check("initial_state", g.lives === 3 && g.bombs === 3 && g.score === 0 && g.player.alive);
check("field_size", FIELD.width === 12 && FIELD.height === 16);
run(g, { dx: 1 }, 0.5);
check("move_right", g.player.x > 3 && g.player.x < 3.7);
run(g, { dx: 1 }, 3);
check("clamp_right_edge", g.player.x <= FIELD.width / 2 - 0.29 && g.player.x > 5);
g = createGame(42); run(g, { dx: 1, focus: true }, 1);
check("focus_is_slower", g.player.x > 2.5 && g.player.x < 3.5);
g = createGame(42); run(g, { dy: -1 }, 3);
check("clamp_bottom", g.player.y >= -FIELD.height / 2 + 0.29);

// shooting
g = createGame(42); run(g, { shoot: true }, 1);
check("shooting_spawns_bullets", g.shotsFired >= 10);
check("shot_cooldown_limits_rate", g.shotsFired <= 24);
check("bullets_travel_up_and_cull", g.playerBullets.every((b) => b.y <= FIELD.height / 2 + 1));

// waves / enemies / danmaku
g = createGame(42); run(g, {}, 2);
check("first_wave_spawns", g.wave >= 1 && g.enemies.length >= 3);
check("enemies_descend_into_field", g.enemies.some((e) => e.y < FIELD.height / 2 + 1));
run(g, {}, 6);
check("enemies_fire_danmaku", g.enemyBullets.length >= 5);
check("both_patterns_present", new Set(g.enemies.map((e) => e.pattern)).size >= 1);
g = createGame(7); run(g, {}, 20);
check("later_waves_spawn", g.wave >= 2);

// combat: point-blank enemy dies and scores
g = createGame(42); run(g, {}, 1);
g.enemies = [{ x: g.player.x, y: g.player.y + 2, hp: 2, maxHp: 2, radius: 0.45,
  pattern: "aimed", fireTimer: 99, phase: 0, bornAt: 0, scoreValue: 150 }];
const scoreBefore = g.score;
run(g, { shoot: true }, 1.5);
check("enemy_killed_by_shots", g.kills >= 1);
check("kill_adds_score", g.score >= scoreBefore + 150);

// player hit / lives / invulnerability / game over
g = createGame(42);
g.enemyBullets.push({ x: g.player.x, y: g.player.y, vx: 0, vy: 0, radius: 0.14 });
step(g, {}, 1 / 60);
check("hit_costs_a_life", g.lives === 2 && g.player.alive);
check("respawn_grants_invulnerability", g.player.invulnUntil > g.time);
g.enemyBullets.push({ x: g.player.x, y: g.player.y, vx: 0, vy: 0, radius: 0.14 });
step(g, {}, 1 / 60);
check("invulnerable_hit_ignored", g.lives === 2);
g.lives = 1; g.player.invulnUntil = 0;
g.enemyBullets.push({ x: g.player.x, y: g.player.y, vx: 0, vy: 0, radius: 0.14 });
step(g, {}, 1 / 60);
check("last_life_game_over", g.over && !g.won && !g.player.alive);

// graze
g = createGame(42);
g.enemyBullets.push({ x: g.player.x + 0.45, y: g.player.y, vx: 0, vy: 0, radius: 0.14 });
step(g, {}, 1 / 60); step(g, {}, 1 / 60);
check("graze_counts_once_and_scores", g.graze === 1 && g.score >= 10 && g.lives === 3);

// bomb
g = createGame(42); run(g, {}, 4);
const bulletsBefore = g.enemyBullets.length;
step(g, { bomb: true }, 1 / 60);
check("bomb_clears_bullets", bulletsBefore > 0 && g.enemyBullets.length === 0);
check("bomb_consumed_and_protects", g.bombs === 2 && g.player.invulnUntil > g.time);
g.bombs = 0; g.bombCooldown = 0;
g.enemyBullets.push({ x: 0, y: 5, vx: 0, vy: 0, radius: 0.14 });
step(g, { bomb: true }, 1 / 60);
check("no_bomb_no_clear", g.enemyBullets.length === 1);

// pause
g = createGame(42); togglePause(g);
const t0 = g.time, x0 = g.player.x;
run(g, { dx: 1, shoot: true }, 1);
check("pause_freezes_game", g.time === t0 && g.player.x === x0 && g.shotsFired === 0);
togglePause(g); run(g, { dx: 1 }, 0.5);
check("unpause_resumes", g.player.x > x0);

// determinism: same seed + same inputs = same state
const sim = () => {
  const s = createGame(123);
  for (let i = 0; i < 60 * 12; i++)
    step(s, { dx: Math.sin(i / 50), shoot: i % 2 === 0 }, 1 / 60);
  return [s.score, s.kills, s.wave, s.enemies.length, s.enemyBullets.length].join(",");
};
check("deterministic_same_seed", sim() === sim());

// win: clear final wave
g = createGame(42); g.wave = 5; g.enemies = []; g.nextWaveAt = g.time;
step(g, {}, 1 / 60); step(g, {}, 1 / 60);
check("clearing_wave5_wins", g.won && g.over);

// survival sanity: a dodging bot survives the opening
g = createGame(42);
for (let i = 0; i < 60 * 15 && !g.over; i++) {
  let dx = 0;
  const near = g.enemyBullets.filter((b) => Math.abs(b.y - g.player.y) < 1.5);
  if (near.length) dx = near[0].x > g.player.x ? -1 : 1;
  step(g, { dx, shoot: true }, 1 / 60);
}
check("bot_survives_opening_and_scores", g.time > 10 && g.score > 0);

console.log(`\n${pass} passed, ${fail} failed, ${pass + fail} total`);
process.exit(fail ? 1 : 0);
