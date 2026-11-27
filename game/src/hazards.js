// hazards.js — ovens, carving knives, fences, hay bales, corn and haystacks.
// Spawning is deterministic per seed; collision tests live here too.
import { mulberry32 } from './config.js';

export function makeRng(seed) { return mulberry32(seed); }

// Build a level: a list of entities placed along the run (x in world px).
export function buildLevel(seed, totalPx) {
  const rng = mulberry32(seed);
  const items = [];
  let x = 900;
  while (x < totalPx - 400) {
    const roll = rng();
    const gap = 260 + rng() * 320;
    // Hazards are staged with the run: knives appear from the barn on,
    // ovens only in the kitchen, so the difficulty grows with the stages.
    const inBarn = x > 12000;
    const inKitchen = x > 26000;
    if (roll < 0.30) items.push({ kind: 'fence', x, y: 600, w: 46, h: 52 });
    else if (roll < 0.48) items.push({ kind: 'haybale', x, y: 600, w: 70, h: 56 });
    else if (roll < 0.62) items.push({ kind: 'corn', x, y: 540, w: 34, h: 44, taken: false });
    else if (roll < 0.72) items.push({ kind: 'haystack', x, y: 600, w: 110, h: 84 });
    else if (roll < 0.82 && inBarn) items.push({ kind: 'knife', x, y: 600, w: 90, h: 26, phase: rng() * 6.28, baseX: x });
    else if (roll < 0.92 && inKitchen) items.push({ kind: 'oven', x, y: 600, w: 110, h: 130, glow: 0 });
    else if (roll < 0.82) items.push({ kind: 'corn', x, y: 540, w: 34, h: 44, taken: false });
    else if (roll < 0.92) items.push({ kind: 'haybale', x, y: 600, w: 70, h: 56 });
    else { items.push({ kind: 'corn', x, y: 470, w: 34, h: 44, taken: false }); items.push({ kind: 'corn', x: x + 60, y: 470, w: 34, h: 44, taken: false }); }
    x += gap;
  }
  return items;
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Turkey body box used for hazard collision (slightly forgiving).
export function turkeyBox(t) {
  return { x: t.x + 8, y: t.y + 8, w: t.w - 16, h: t.h - 8 };
}

export function updateHazards(items, dt, time) {
  for (const it of items) {
    if (it.kind === 'knife') {
      // The carving knife slides back and forth across the path.
      it.x = it.baseX + Math.sin(time * 0.03 + it.phase) * 90;
    }
    if (it.kind === 'oven') {
      it.glow = 0.6 + Math.sin(time * 0.08 + it.x) * 0.4;
    }
  }
}

// Is the turkey close enough to a haystack/bush to hide in it?
export function nearHaystack(items, turkey, camX) {
  for (const it of items) {
    if (it.kind !== 'haystack') continue;
    const sx = it.x - camX;
    if (Math.abs(sx - turkey.x) < 90) return it;
  }
  return null;
}
