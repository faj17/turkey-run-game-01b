// main.js — game loop and state machine: title / play / caught / escaped.
// Wires input, turkey, farmer, world, hazards, audio and render together.
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { buildLevel, updateHazards, nearHaystack, turkeyBox, rectsOverlap } from './hazards.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '7', 10) || 7;
const shot = params.get('shot') || '';

const input = new Input(canvas);
const audio = new AudioEngine();
const turkey = new Turkey();
const farmer = new Farmer();
const world = new World(seed);

let state = 'title'; // title | play | caught | escaped
let score = 0;
let frozen = false; // staged ?shot= shots hold the frame still for screenshots
let best = 0;
try { best = parseInt(localStorage.getItem('turkey-dash-best') || '0', 10) || 0; } catch (e) {}
let frame = 0;
let endAt = -1000;
let flashTimer = 0;
let gobbleTimer = 0;

function saveBest() {
  if (score > best) {
    best = score;
    try { localStorage.setItem('turkey-dash-best', String(best)); } catch (e) {}
  }
}

function startGame() {
  turkey.reset();
  farmer.reset();
  world.reset(seed);
  score = 0;
  state = 'play';
  audio.ensure();
  audio.startMusic();
  audio.gobble();
}

function endGame(kind) {
  state = kind;
  endAt = frame;
  saveBest();
  audio.stopMusic();
  if (kind === 'escaped') audio.escape(); else audio.caught();
}

function inButton(x, y, bx, by, bw, bh) {
  return x >= bx && x <= bx + bw && y >= by && y <= by + bh;
}

// Deterministic screenshot staging (?shot=start|play|kitchen|end).
function applyShot() {
  if (shot === 'start') { state = 'title'; return; }
  if (shot === 'play') {
    startGame();
    frozen = true;
    world.distancePx = 3200; world.camX = 3200; world.stageIndex = 0;
    turkey.x = 380; turkey.y = 540; turkey.vy = -4; turkey.onGround = false;
    farmer.x = 150; farmer.spot = 72; farmer.state = 'chase';
    score = 340;
    return;
  }
  if (shot === 'kitchen') {
    startGame();
    frozen = true;
    world.distancePx = 30000; world.camX = 30000; world.stageIndex = 2;
    // Force an oven and a knife into view for the shot.
    world.items.push({ kind: 'oven', x: 30000 + 700, y: 600, w: 110, h: 130, glow: 1 });
    world.items.push({ kind: 'knife', x: 30000 + 950, y: 600, w: 90, h: 26, phase: 0, baseX: 30000 + 950 });
    turkey.x = 380; farmer.x = 180; farmer.spot = 80; farmer.state = 'chase';
    score = 1250;
    return;
  }
  if (shot === 'end') {
    startGame();
    score = 860;
    turkey.lives = 0;
    world.distancePx = 4200; world.camX = 4200;
    endGame('caught');
    return;
  }
}

function step() {
  frame++;
  if (frozen) { input.endFrame(); return; }
  const dt = 1;
  if (state === 'title') {
    if (input.hit('Enter', 'Space')) startGame();
    if (input.consumeClick()) {
      if (inButton(input.mouse.clickX, input.mouse.clickY, 520, 350, 240, 64)) startGame();
    }
  } else if (state === 'play') {
    const scroll = world.scrollSpeed();
    world.update(scroll, dt);
    const hideSpot = nearHaystack(world.items, turkey, world.camX);
    turkey.update(input, audio, !!hideSpot);
    farmer.update(turkey, scroll, audio, dt);
    updateHazards(world.items, dt, world.time);

    // Corn collection.
    const tb = turkeyBox(turkey);
    for (const it of world.items) {
      if (it.taken) continue;
      const sx = it.x - world.camX;
      if (Math.abs(sx - turkey.x) > 300) continue;
      const box = { x: sx, y: it.y - 44, w: it.w, h: it.h };
      if (it.kind === 'corn' && rectsOverlap(tb, box)) {
        it.taken = true; score += 10; audio.coin();
      }
    }
    // Hazard hits: fences / bales block the feet, knives and ovens hurt.
    for (const it of world.items) {
      const sx = it.x - world.camX;
      if (Math.abs(sx - turkey.x) > 260) continue;
      if (it.kind === 'fence' || it.kind === 'haybale') {
        const box = { x: sx + 4, y: 600 - it.h + 10, w: it.w - 8, h: it.h - 10 };
        if (rectsOverlap(tb, box) && turkey.y + turkey.h > 600 - it.h + 18) {
          if (turkey.hurt(audio)) { flashTimer = 20; score = Math.max(0, score - 20); farmer.x = Math.max(60, farmer.x - 120); }
        }
      }
      if (it.kind === 'knife') {
        const box = { x: sx, y: 566, w: it.w, h: 30 };
        if (rectsOverlap(tb, box) && turkey.hurt(audio)) { flashTimer = 20; farmer.x = Math.max(60, farmer.x - 120); }
      }
      if (it.kind === 'oven') {
        const box = { x: sx + 10, y: 480, w: 90, h: 120 };
        if (rectsOverlap(tb, box) && turkey.hurt(audio)) { flashTimer = 20; farmer.x = Math.max(60, farmer.x - 120); }
      }
    }
    // Farmer catch: he grabs the turkey when he reaches it.
    if (!turkey.hidden && Math.abs(farmer.cx - turkey.cx) < 46 && Math.abs(farmer.y - turkey.y) < 80) {
      if (turkey.hurt(audio)) {
        flashTimer = 25;
        farmer.x = turkey.x - 320; // shoved back after a grab
        farmer.spot = 20;
        if (turkey.dead) { endGame('caught'); }
      }
    }
    if (turkey.dead) { endGame('caught'); }
    // Stage bonus when crossing into a new stage.
    if (world.stageIndex > 0 && !step._stagePaid) { /* placeholder kept simple */ }
    // Distance score trickles in.
    score += 0.12;
    if (world.escaped) { score += CONFIG.stageScore; endGame('escaped'); }
    // Occasional gobble for comic timing.
    gobbleTimer++;
    if (gobbleTimer > 420) { gobbleTimer = 0; audio.gobble(); }
    if (input.hit('KeyM')) { const m = audio.toggleMute(); if (m) audio.stopMusic(); else audio.startMusic(); }
    if (input.hit('KeyR')) startGame();
    if (input.hit('Escape')) { state = 'title'; audio.stopMusic(); }
  } else {
    // caught / escaped — ignore restart input for a beat so a jump-mash
    // cannot skip the end screen by accident.
    if (frame - endAt <= 45) { input.endFrame(); return; }
    if (input.hit('KeyR', 'Enter', 'Space')) startGame();
    if (input.consumeClick()) {
      if (inButton(input.mouse.clickX, input.mouse.clickY, 520, 370, 240, 64)) startGame();
    }
    if (input.hit('KeyM')) audio.toggleMute();
  }
  if (flashTimer > 0) flashTimer--;
  input.endFrame();
}

function draw() {
  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
  if (state === 'title') {
    // A quiet farmyard behind the title.
    drawWorldFrame();
    const { drawTitle } = renderFns;
    drawTitle(ctx, best);
    return;
  }
  drawWorldFrame();
  if (state === 'play' || state === 'caught' || state === 'escaped') {
    const { drawHUD } = renderFns;
    if (state === 'play') {
      drawHUD(ctx, {
        score: Math.floor(score), distance: world.distanceM,
        lives: turkey.lives, stageName: world.stage.name,
        spot: farmer.spot, best, dashReady: turkey.dashCooldown <= 0,
      });
    }
    if (flashTimer > 0) {
      ctx.fillStyle = 'rgba(255,40,30,0.25)'; ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    }
  }
  if (state === 'caught' || state === 'escaped') {
    const { drawEnd } = renderFns;
    drawEnd(ctx, state, Math.floor(score), best, world.distanceM);
  }
}

function drawWorldFrame() {
  const { drawBackground, drawHazards, drawTurkey, drawFarmer } = renderFns;
  drawBackground(ctx, world);
  drawHazards(ctx, world.items, world.camX, world.time);
  drawTurkey(ctx, turkey, turkey.hidden);
  drawFarmer(ctx, farmer);
}

// Render module loaded dynamically so a render error never kills the loop setup.
let renderFns = null;
import('./render.js').then((m) => {
  renderFns = m;
  applyShot();
  function loop() { step(); draw(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
}).catch((err) => {
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
  ctx.fillText('Failed to load render module: ' + err.message, 20, 40);
});
window.__turkeyDash = { get state() { return state; }, get score() { return Math.floor(score); }, get turkeyX() { return Math.round(turkey.x); }, get farmerX() { return Math.round(farmer.x); }, get lives() { return turkey.lives; }, get distance() { return world.distanceM; }, get spot() { return Math.round(farmer.spot); }, get farmerState() { return farmer.state; }, startGame };
