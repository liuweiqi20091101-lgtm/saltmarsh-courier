// Saltmarsh Courier — boot, input and the fixed-step loop.
// Screenshot staging: ?shot=title|harbor|market|map poses the world so
// the hand-in screenshots are real renders of real gameplay states.
import { createWorld, step, landmark } from './world.js';
import { draw } from './render.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const audio = createAudio();

let world = createWorld(seed);
const ui = { title: !shot, bigMap: false, paused: false };
const keys = new Set();
let interactEdge = false, mountEdge = false, lastShells = 0, lastDeliveries = 0, lastCarrying = false;

function pose(name) {
  const p = world.player;
  if (name === 'title') {
    const l = landmark('market'); p.x = l.x - 60; p.y = l.y + 210; world.clock = 0.30;
    ui.title = true;
  } else if (name === 'harbor') {
    const l = landmark('harbor'); p.x = l.x + 30; p.y = l.y + 46;
    world.carrying = true; world.clock = 0.34;
    world.message = 'Mara the ferryman: “Market before the lanterns light, courier!”';
    world.messageT = 99;
  } else if (name === 'lighthouse') {
    const l = landmark('lighthouse'); p.x = l.x - 210; p.y = l.y + 150;
    world.quest = 3; world.carrying = true; world.clock = 0.52; // dusk
    world.message = 'Carrying a comet lens, wrapped twice — the beacon is lit.';
    world.messageT = 99;
  } else if (name === 'map') {
    const l = landmark('observatory'); p.x = l.x - 320; p.y = l.y + 260;
    world.quest = 2; world.carrying = true; world.clock = 0.36;
    ui.bigMap = true;
  }
  // Settle NPCs and weather a little so the frame feels lived-in.
  for (let i = 0; i < 90; i++) step(world, { x: 0, y: 0 }, 1 / 30);
  if (name === 'harbor' || name === 'lighthouse') world.messageT = 99;
}
if (shot) pose(shot);

function resize() {
  canvas.width = Math.min(1600, window.innerWidth);
  canvas.height = Math.min(1000, window.innerHeight);
}
window.addEventListener('resize', resize);
resize();
canvas.focus();

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  audio.unlock();
  if (ui.title && (k === 'enter' || k === ' ')) { ui.title = false; return; }
  if (k === 'e' && !keys.has(k)) { interactEdge = true; mountEdge = true; }
  if (k === 'm' && !keys.has(k)) ui.bigMap = !ui.bigMap;
  if (k === 'p' && !keys.has(k)) ui.paused = !ui.paused;
  if (k === 'r' && !keys.has(k)) { world = createWorld(seed); ui.title = false; }
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', () => {
  canvas.focus();
  audio.unlock();
  if (ui.title) ui.title = false;
  else { interactEdge = true; mountEdge = true; }
});

let last = performance.now(), acc = 0, gullT = 6, stepT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!ui.title && !ui.paused && !ui.bigMap) {
    acc += dt;
    const input = {
      x: (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0),
      y: (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0),
      sprint: keys.has('shift'),
      interact: interactEdge, mount: mountEdge,
    };
    while (acc >= 1 / 60) {
      step(world, input, 1 / 60);
      input.interact = false; input.mount = false;
      acc -= 1 / 60;
    }
    interactEdge = false; mountEdge = false;
    if (world.player.shells > lastShells) { audio.shell(); lastShells = world.player.shells; }
    if (world.carrying && !lastCarrying) audio.pickup();
    if (world.stats.deliveries > lastDeliveries) { audio.deliver(); lastDeliveries = world.stats.deliveries; }
    lastCarrying = world.carrying;
    gullT -= dt;
    if (gullT <= 0) { audio.gull(); gullT = 7 + Math.random() * 9; }
    stepT -= dt;
    if (Math.hypot(world.player.vx, world.player.vy) > 60 && stepT <= 0) {
      audio.step(); stepT = world.player.mode === 'cart' ? 0.4 : 0.3;
    }
  } else if (ui.title) {
    world.t += dt; // keep the island alive behind the title
    for (const n of world.npcs) { /* gentle idle via step with no input */ }
    step(world, { x: 0, y: 0 }, Math.min(dt, 1 / 30));
  }
  draw(ctx, world, { W: canvas.width, H: canvas.height }, ui);
}
requestAnimationFrame(frame);
