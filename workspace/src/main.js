// Three.js rendering layer for Neon Danmaku. All rules live in
// game-core.js; this file only draws state and reads the keyboard.
import * as THREE from "three";
import { createGame, step, togglePause, FIELD } from "./game-core.js";

const hud = document.getElementById("hud");
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070812);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, -3, 24); camera.lookAt(0, 0, 0);

scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const light = new THREE.PointLight(0x88aaff, 60); light.position.set(0, 4, 10); scene.add(light);
// play-field frame + starfield
const frame = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.PlaneGeometry(FIELD.width, FIELD.height)),
  new THREE.LineBasicMaterial({ color: 0x3355ff }));
scene.add(frame);
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(600 * 3);
for (let i = 0; i < 600; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 30;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 34;
  starPos[i * 3 + 2] = -4 - Math.random() * 6;
}
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x99aaff, size: 0.06 })));

const ship = new THREE.Mesh(
  new THREE.ConeGeometry(0.32, 0.9, 4),
  new THREE.MeshStandardMaterial({ color: 0x33ddff, emissive: 0x116688 }));
scene.add(ship);
const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12),
  new THREE.MeshBasicMaterial({ color: 0xffffff }));
scene.add(core);

function pool(geo, mat) {
  const meshes = [];
  return (items, place) => {
    while (meshes.length < items.length) {
      const m = new THREE.Mesh(geo, mat); scene.add(m); meshes.push(m);
    }
    meshes.forEach((m, i) => {
      m.visible = i < items.length;
      if (m.visible) place(m, items[i]);
    });
  };
}
const drawEnemies = pool(new THREE.OctahedronGeometry(0.45),
  new THREE.MeshStandardMaterial({ color: 0xff4477, emissive: 0x661133 }));
const drawPB = pool(new THREE.SphereGeometry(0.12, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0x66ffee }));
const drawEB = pool(new THREE.SphereGeometry(0.15, 10, 10),
  new THREE.MeshBasicMaterial({ color: 0xffcc33 }));

let game = createGame(42);
const keys = {};
addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "p") togglePause(game);
  if (e.key.toLowerCase() === "r" && game.over) game = createGame(42);
  if ([" ", "arrowup", "arrowdown"].includes(e.key.toLowerCase())) e.preventDefault();
});
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

let last = performance.now(), bombEdge = false;
function frameLoop(now) {
  requestAnimationFrame(frameLoop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const bomb = !!keys["x"];
  step(game, {
    dx: (keys["arrowright"] || keys["d"] ? 1 : 0) - (keys["arrowleft"] || keys["a"] ? 1 : 0),
    dy: (keys["arrowup"] || keys["w"] ? 1 : 0) - (keys["arrowdown"] || keys["s"] ? 1 : 0),
    shoot: !!keys[" "] || !!keys["z"],
    focus: !!keys["shift"],
    bomb: bomb && !bombEdge,
  }, dt);
  bombEdge = bomb;
  ship.position.set(game.player.x, game.player.y, 0);
  ship.visible = game.player.alive &&
    !(game.time < game.player.invulnUntil && Math.floor(game.time * 10) % 2 === 0);
  core.position.copy(ship.position); core.visible = ship.visible;
  drawEnemies(game.enemies, (m, e) => {
    m.position.set(e.x, e.y, 0); m.rotation.y += dt * 2; m.rotation.x += dt;
    const s = 0.6 + 0.4 * (e.hp / e.maxHp); m.scale.set(s, s, s);
  });
  drawPB(game.playerBullets, (m, b) => m.position.set(b.x, b.y, 0));
  drawEB(game.enemyBullets, (m, b) => m.position.set(b.x, b.y, 0));
  hud.textContent =
    `Score ${game.score}  Lives ${game.lives}  Bombs ${game.bombs}  ` +
    `Wave ${game.wave}/5  Graze ${game.graze}` +
    (game.paused ? "  [PAUSED - P to resume]" : "") +
    (game.over ? (game.won ? "  YOU WIN - R to restart" : "  GAME OVER - R to restart") : "");
  renderer.render(scene, camera);
}
requestAnimationFrame(frameLoop);
