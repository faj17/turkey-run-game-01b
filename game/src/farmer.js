// farmer.js — the farmer AI: chase, search, corner, spot meter.
// He starts behind the turkey, speeds up when he spots it, loses it
// when the turkey hides, then searches — and tries to cut it off.
export class Farmer {
  constructor() { this.reset(); }
  reset() {
    this.x = 60;
    this.y = 600 - 96; // y is the top; feet stand on the ground line
    this.w = 62;
    this.h = 96;
    this.speed = 0;
    this.spot = 0;          // 0..100 — at 100 he sprints
    this.state = 'stalk';   // stalk | chase | search | corner
    this.searchTimer = 0;
    this.searchDir = 1;
    this.legPhase = 0;
    this.alerted = false;
  }
  get cx() { return this.x + this.w / 2; }

  update(turkey, scrollSpeed, audio, dt) {
    const gap = turkey.x - this.x; // positive: turkey ahead
    const turkeyVisible = !turkey.hidden;
    const prevAlert = this.alerted;

    if (turkeyVisible) {
      // Spot meter rises faster the closer he is.
      const closeness = Math.max(0.4, 1 - Math.max(0, gap) / 600);
      this.spot += CONFIG_SPOT_RISE * closeness * dt;
    } else if (turkey.hidden) {
      this.spot -= 3.2 * dt;
    } else {
      this.spot -= 1.2 * dt;
    }
    if (this.spot > 100) this.spot = 100;
    if (this.spot < 0) this.spot = 0;
    this.alerted = this.spot > 55;
    if (this.alerted && !prevAlert) audio.alert();

    // State machine.
    if (this.alerted) {
      this.state = gap < 150 ? 'corner' : 'chase';
    } else if (this.spot < 15 && turkey.hidden) {
      this.state = 'search';
      this.searchTimer = 150;
    } else if (this.state === 'search') {
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) this.state = 'stalk';
    } else if (!this.alerted) {
      this.state = 'stalk';
    }

    let targetSpeed;
    if (this.state === 'chase') targetSpeed = 4.2 + this.spot / 70;
    else if (this.state === 'corner') targetSpeed = 5.6; // cuts across to trap the turkey
    else if (this.state === 'search') {
      this.searchDir = gap > 0 ? 1 : -1;
      targetSpeed = 1.6 * this.searchDir;
      this.x += targetSpeed;
      this.legPhase += 0.12;
      if (this.x > turkey.x - 30) this.x = turkey.x - 30;
      return;
    } else targetSpeed = 2.6;

    // He keeps pace with the scroll, then closes the gap when chasing.
    this.speed += (targetSpeed - this.speed) * 0.06;
    this.x += this.speed + scrollSpeed * 0.55;
    this.legPhase += Math.abs(this.speed) * 0.1;
    if (this.x < 10) this.x = 10;
    // Never run past the turkey: he stays on its heels until he grabs it.
    if (this.x > turkey.x - 30) this.x = turkey.x - 30;
  }
  get caughtTurkey() { return false; }
}
const CONFIG_SPOT_RISE = 0.55;
