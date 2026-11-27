// render.js — all canvas drawing: turkey, farmer, farm, kitchen, hazards,
// HUD and title/end screens. No game logic lives here, only pixels.
import { CONFIG, PALETTE } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, world) {
  const st = world.stage;
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
  g.addColorStop(0, st.sky[0]); g.addColorStop(1, st.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, CONFIG.width, CONFIG.groundY);
  // Sun
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath(); ctx.arc(1080, 90, 46, 0, 7); ctx.fill();
  // Drifting leaves
  ctx.fillStyle = PALETTE.leaf;
  for (const l of world.leaves) {
    ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.y * 0.02);
    ctx.fillRect(-l.s / 2, -l.s / 4, l.s, l.s / 2); ctx.restore();
  }
  // Parallax hills / barn silhouette / kitchen wall
  const off = (world.camX * 0.3) % 640;
  ctx.fillStyle = st.id === 2 ? '#7a4630' : '#5d7a35';
  ctx.beginPath(); ctx.moveTo(-off, 600);
  for (let x = -off; x < 1400; x += 160) { ctx.lineTo(x + 80, 530); ctx.lineTo(x + 160, 600); }
  ctx.fill();
  if (st.id === 1) {
    // Barn wall planks behind the run
    ctx.fillStyle = '#a34a28';
    ctx.fillRect(0, 380, CONFIG.width, 220);
    ctx.fillStyle = '#8a3a1e';
    for (let x = -((world.camX * 0.6) % 90); x < 1300; x += 90) ctx.fillRect(x, 380, 6, 220);
    ctx.fillStyle = '#5d2a12';
    ctx.beginPath(); ctx.moveTo(560, 380); ctx.lineTo(760, 380); ctx.lineTo(660, 280); ctx.closePath(); ctx.fill();
  }
  if (st.id === 2) {
    // Kitchen: tiled wall and a window to the forest
    ctx.fillStyle = '#e8dcc8'; ctx.fillRect(0, 300, CONFIG.width, 300);
    ctx.strokeStyle = '#c9b89a'; ctx.lineWidth = 2;
    for (let x = 0; x < 1300; x += 64) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 600); ctx.stroke(); }
    for (let y = 300; y < 610; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
    ctx.fillStyle = '#7da23c'; ctx.fillRect(1020, 330, 180, 150);
    ctx.fillStyle = '#2f5a1e';
    ctx.beginPath(); ctx.moveTo(1050, 480); ctx.lineTo(1110, 360); ctx.lineTo(1170, 480); ctx.closePath(); ctx.fill();
  }
  // Ground
  ctx.fillStyle = st.ground; ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 120);
  ctx.fillStyle = st.grass; ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 14);
  // Fence posts scrolling by
  ctx.fillStyle = '#6e4520';
  const fx = -((world.camX) % 140);
  for (let x = fx; x < 1300; x += 140) { ctx.fillRect(x, 556, 10, 48); ctx.fillRect(x + 10, 566, 130, 6); ctx.fillRect(x + 10, 586, 130, 6); }
  // Forest gate at the very end
  if (world.progress > 0.94) {
    const gx = 1280 - (1 - world.progress) / 0.06 * 1280 * 0 + 1050;
    ctx.fillStyle = '#2f5a1e'; ctx.fillRect(gx, 460, 140, 140);
    ctx.fillStyle = '#7da23c'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('FOREST', gx + 22, 450);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(gx + 55, 500, 30, 100);
  }
}

export function drawTurkey(ctx, t, hidden) {
  ctx.save();
  if (t.invuln > 0 && Math.floor(t.invuln / 6) % 2 === 0) ctx.globalAlpha = 0.35;
  if (hidden) ctx.globalAlpha = 0.55;
  const x = t.x, y = t.y;
  const bob = t.onGround ? Math.sin(t.legPhase) * 2 : 0;
  // Tail feathers
  const tailCols = [PALETTE.tailA, PALETTE.tailB, PALETTE.tailC, PALETTE.tailA, PALETTE.tailB];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    ctx.save(); ctx.translate(x + 12, y + 30 + bob);
    ctx.rotate(a);
    ctx.fillStyle = tailCols[i];
    ctx.beginPath(); ctx.ellipse(-22, 0, 26, 9, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  // Legs
  ctx.strokeStyle = '#e8a020'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const lp = Math.sin(t.legPhase) * 8;
  ctx.beginPath(); ctx.moveTo(x + 28, y + 56); ctx.lineTo(x + 28 + lp, y + 64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 40, y + 56); ctx.lineTo(x + 40 - lp, y + 64); ctx.stroke();
  // Body
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath(); ctx.ellipse(x + 30, y + 32 + bob, 30, 26, 0, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath(); ctx.ellipse(x + 26, y + 34 + bob, 16, 12, -0.4, 0, 7); ctx.fill();
  // Head + beak + wattle
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath(); ctx.arc(x + 56, y + 10 + bob, 13, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath(); ctx.moveTo(x + 66, y + 8 + bob); ctx.lineTo(x + 80, y + 12 + bob); ctx.lineTo(x + 66, y + 16 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath(); ctx.ellipse(x + 62, y + 20 + bob, 4, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(x + 60, y + 7 + bob, 2.5, 0, 7); ctx.fill();
  ctx.restore();
  if (hidden) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText('HIDDEN', x - 4, y - 12);
  }
}

export function drawFarmer(ctx, f) {
  const x = f.x, y = f.y;
  const lp = Math.sin(f.legPhase) * 9;
  ctx.save();
  // Legs (overalls)
  ctx.strokeStyle = PALETTE.farmerOveralls; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 24, y + 62); ctx.lineTo(x + 24 + lp, y + 94); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 40, y + 62); ctx.lineTo(x + 40 - lp, y + 94); ctx.stroke();
  // Body + shirt
  ctx.fillStyle = PALETTE.farmerShirt; rr(ctx, x + 8, y + 22, 48, 44, 10); ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls; ctx.fillRect(x + 14, y + 40, 36, 26);
  // Arms reaching forward
  ctx.strokeStyle = PALETTE.farmerSkin; ctx.lineWidth = 8;
  const reach = f.state === 'corner' ? 26 : 14;
  ctx.beginPath(); ctx.moveTo(x + 48, y + 34); ctx.lineTo(x + 56 + reach, y + 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 48, y + 46); ctx.lineTo(x + 56 + reach, y + 50); ctx.stroke();
  // Head + straw hat
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath(); ctx.arc(x + 32, y + 12, 14, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath(); ctx.ellipse(x + 32, y + 2, 26, 7, 0, 0, 7); ctx.fill();
  ctx.fillRect(x + 20, y - 12, 24, 14);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(x + 38, y + 10, 2.5, 0, 7); ctx.fill();
  // Moustache
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x + 36, y + 18, 12, 4);
  ctx.restore();
  // State label
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
  if (f.state === 'search') ctx.fillText('SEARCHING...', x - 8, y - 18);
  if (f.state === 'corner') ctx.fillText('CORNERING!', x - 8, y - 18);
}

export function drawHazards(ctx, items, camX, time) {
  for (const it of items) {
    const x = it.x - camX;
    if (x < -200 || x > 1400) continue;
    if (it.kind === 'fence') {
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(x, 548, 8, 52); ctx.fillRect(x + 38, 548, 8, 52);
      ctx.fillRect(x, 556, 46, 8); ctx.fillRect(x, 576, 46, 8);
    } else if (it.kind === 'haybale') {
      ctx.fillStyle = PALETTE.hay; rr(ctx, x, 544, 70, 56, 12); ctx.fill();
      ctx.strokeStyle = '#b8932e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x + 35, 572, 18, 0, 7); ctx.stroke();
    } else if (it.kind === 'haystack') {
      ctx.fillStyle = '#d9a83a';
      ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x + 55, 516); ctx.lineTo(x + 110, 600); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b8932e'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 20 + i * 20, 600); ctx.lineTo(x + 40 + i * 12, 540); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText('HIDE HERE (H)', x + 6, 508);
    } else if (it.kind === 'corn') {
      if (it.taken) continue;
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath(); ctx.ellipse(x + 17, 540, 12, 20, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#7da23c';
      ctx.beginPath(); ctx.moveTo(x + 17, 560); ctx.lineTo(x + 4, 584); ctx.lineTo(x + 30, 584); ctx.closePath(); ctx.fill();
    } else if (it.kind === 'knife') {
      ctx.save(); ctx.translate(x + 45, 588); ctx.rotate(Math.sin(time * 0.05 + it.phase) * 0.12);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath(); ctx.moveTo(-45, -8); ctx.lineTo(20, -8); ctx.lineTo(45, 0); ctx.lineTo(20, 8); ctx.lineTo(-45, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle; rr(ctx, -45, -7, 22, 14, 4); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#c0392b'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText('!', x + 40, 540);
    } else if (it.kind === 'oven') {
      const glow = it.glow || 0.8;
      ctx.fillStyle = PALETTE.ovenBody; rr(ctx, x, 470, 110, 130, 8); ctx.fill();
      ctx.fillStyle = `rgba(255,123,28,${0.35 + glow * 0.6})`;
      rr(ctx, x + 14, 500, 82, 60, 6); ctx.fill();
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(x + 14, 500, 82, 10);
      ctx.fillStyle = '#ff5a1c'; ctx.font = 'bold 22px sans-serif';
      ctx.fillText('OVEN', x + 22, 496);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif';
      ctx.fillText('HOT!', x + 40, 640 - 24 + 24);
    }
  }
}

export function drawHUD(ctx, s) {
  ctx.fillStyle = 'rgba(20,12,6,0.55)'; rr(ctx, 12, 12, 560, 64, 10); ctx.fill();
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`SCORE ${s.score}`, 26, 38);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${s.distance} m`, 220, 38);
  ctx.fillText(s.stageName, 360, 38);
  // Hearts
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < s.lives ? '#e63946' : '#5a3a2a';
    ctx.beginPath(); ctx.arc(600 + i * 30, 30, 11, 0, 7); ctx.fill();
  }
  // Spot / alert meter
  ctx.fillStyle = 'rgba(20,12,6,0.55)'; rr(ctx, 700, 12, 300, 64, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FARMER', 716, 32);
  ctx.fillStyle = '#3a2a1a'; rr(ctx, 716, 40, 200, 16, 8); ctx.fill();
  ctx.fillStyle = s.spot > 55 ? '#e63946' : '#f2c230';
  rr(ctx, 716, 40, 200 * (s.spot / 100), 16, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Best: ' + s.best, 1010, 38);
  if (s.spot > 55) {
    ctx.fillStyle = '#ff3b30'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!', 640, 130);
    ctx.textAlign = 'left';
  }
  if (s.dashReady) { ctx.fillStyle = '#7dff8a'; ctx.font = 'bold 15px sans-serif'; ctx.fillText('DASH READY', 26, 92); }
  // Controls reminder along the bottom, out of the action.
  ctx.fillStyle = 'rgba(20,12,6,0.55)'; rr(ctx, 660, 676, 608, 30, 8); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = '15px sans-serif';
  ctx.fillText('Arrows / WASD run  •  Space jump  •  J dash  •  H hide  •  M sound', 672, 696);
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(40,20,6,0.72)'; ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('TURKEY DASH', 640, 170);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', 640, 220);
  ctx.font = '20px sans-serif'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText('The farmer wants you for dinner. Run from the farmyard, through the barn,', 640, 280);
  ctx.fillText('past the oven in the kitchen — and escape through the forest gate!', 640, 310);
  // Start button
  ctx.fillStyle = '#e63946'; rr(ctx, 520, 350, 240, 64, 14); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 28px sans-serif';
  ctx.fillText('START ESCAPE', 640, 392);
  ctx.fillStyle = '#fff'; ctx.font = '19px sans-serif';
  ctx.fillText('Arrows / WASD — run    Space — jump (double jump)    J or click — dash', 640, 460);
  ctx.fillText('H near a haystack — hide    M — sound on/off    R — restart', 640, 490);
  ctx.fillText('Collect corn (+10). Dodge fences, knives and the oven. Do not let the farmer catch you!', 640, 520);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Best score: ' + best, 640, 570);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, kind, score, best, distance) {
  ctx.fillStyle = kind === 'escaped' ? 'rgba(20,60,20,0.78)' : 'rgba(60,10,10,0.78)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = kind === 'escaped' ? '#7dff8a' : '#ff6b5e';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(kind === 'escaped' ? 'ESCAPED!' : 'CAUGHT!', 640, 200);
  ctx.fillStyle = '#fff'; ctx.font = '26px sans-serif';
  ctx.fillText(kind === 'escaped'
    ? 'You slipped through the forest gate. Thanksgiving is cancelled — for you, anyway.'
    : 'The farmer got you... this time. Shake it off and run again!', 640, 250);
  ctx.font = 'bold 28px sans-serif'; ctx.fillStyle = '#ffd76a';
  ctx.fillText(`Score: ${score}    Best: ${best}    Distance: ${distance} m`, 640, 320);
  ctx.fillStyle = '#e63946'; rr(ctx, 520, 370, 240, 64, 14); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 28px sans-serif';
  ctx.fillText('RESTART (R)', 640, 412);
  ctx.font = '19px sans-serif'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Click the button or press R to run again.', 640, 470);
  ctx.textAlign = 'left';
}
