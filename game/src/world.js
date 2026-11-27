// world.js — stage scrolling, level layout and distance tracking.
// The world scrolls left as the turkey runs right; stages change the
// scenery and the hazard mix from farmyard to barn to kitchen.
import { CONFIG, STAGES } from './config.js';
import { buildLevel } from './hazards.js';

export class World {
  constructor(seed) {
    this.seed = seed;
    this.reset(seed);
  }
  reset(seed) {
    this.seed = seed;
    this.camX = 0;
    this.distancePx = 0;
    this.stageIndex = 0;
    this.time = 0;
    // Total run length in px: sum of stage lengths in metres * 10 px/m.
    this.totalPx = STAGES.reduce((s, st) => s + st.length, 0) * 10;
    this.items = buildLevel(seed, this.totalPx);
    this.leaves = [];
    for (let i = 0; i < 40; i++) {
      this.leaves.push({ x: Math.random() * 1280, y: Math.random() * 300, s: 4 + Math.random() * 6, v: 0.5 + Math.random() });
    }
  }
  get stage() { return STAGES[this.stageIndex]; }
  get distanceM() { return Math.floor(this.distancePx / 10); }
  get progress() { return this.distancePx / this.totalPx; }
  get escaped() { return this.distancePx >= this.totalPx; }

  update(scrollSpeed, dt) {
    this.time += dt;
    this.distancePx += scrollSpeed * dt * 2.2;
    this.camX = this.distancePx;
    // Stage boundaries by distance.
    let acc = 0;
    for (let i = 0; i < STAGES.length; i++) {
      acc += STAGES[i].length * 10;
      if (this.distancePx < acc) { this.stageIndex = i; break; }
      this.stageIndex = STAGES.length - 1;
    }
    for (const l of this.leaves) {
      l.y += l.v; l.x -= 0.4;
      if (l.y > 620) { l.y = -10; l.x = Math.random() * 1280; }
    }
  }
  scrollSpeed() {
    const s = CONFIG.baseScroll + this.distancePx * CONFIG.scrollRamp;
    return Math.min(s, CONFIG.maxScroll);
  }
}
