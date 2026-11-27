// turkey.js — the player: movement, jumping, dashing, hiding, lives.
// Physics and state only; drawing lives in render.js.
import { CONFIG } from './config.js';

export class Turkey {
  constructor() { this.reset(); }
  reset() {
    this.x = CONFIG.turkeyStartX;
    this.y = CONFIG.groundY - 64; // y is the top; feet stand on the ground line
    this.vx = 0;
    this.vy = 0;
    this.w = 56;
    this.h = 64;
    this.onGround = true;
    this.jumps = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.hidden = false;
    this.hideTimer = 0;
    this.invuln = 0;
    this.lives = CONFIG.lives;
    this.legPhase = 0;
    this.facing = 1;
  }
  get cx() { return this.x + this.w / 2; }
  get feetY() { return this.y + this.h; }

  update(input, audio, canHide) {
    if (this.invuln > 0) this.invuln--;
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.hideTimer > 0) this.hideTimer--;

    const wantHide = input.down('KeyH', 'ShiftLeft', 'ShiftRight') && this.onGround && canHide;
    if (wantHide) {
      if (!this.hidden) { this.hidden = true; this.hideTimer = 200; }
      this.vx = 0;
      this.legPhase += 0.02;
    } else {
      this.hidden = false;
      // Horizontal run: arrows / WASD. The turkey always drifts right;
      // holding left lets the player slow down or back off a hazard.
      let target = 1.4;
      if (input.down('ArrowRight', 'KeyD')) target = CONFIG.maxRunSpeed;
      if (input.down('ArrowLeft', 'KeyA')) target = -3.2;
      if (input.down('ArrowDown', 'KeyS')) target = 0.6;
      this.vx += (target - this.vx) * 0.18;
      if (Math.abs(this.vx) > 0.2) this.legPhase += Math.abs(this.vx) * 0.09;

      if (input.hit('Space', 'ArrowUp', 'KeyW')) {
        if (this.onGround || this.jumps < 2) {
          if (this.onGround) { this.vy = CONFIG.jumpVelocity; this.jumps = 1; }
          else { this.vy = CONFIG.doubleJumpVelocity; this.jumps = 2; }
          this.onGround = false;
          audio.jump();
        }
      }
      // Dash: Space is jump; dash is J / K, or click toward the pointer.
      if ((input.hit('KeyJ', 'KeyK') || input.mouse.clicked) && this.dashCooldown <= 0 && this.dashTimer <= 0) {
        this.dashTimer = CONFIG.dashTime;
        this.dashCooldown = CONFIG.dashCooldown;
        const dir = input.mouse.clicked && input.mouse.clickX < this.x ? -1 : 1;
        this.dashDir = dir;
        audio.dash();
      }
      if (this.dashTimer > 0) {
        this.dashTimer--;
        this.vx = (this.dashDir || 1) * CONFIG.dashSpeed;
      }
    }

    this.vy += CONFIG.gravity;
    if (this.vy > 16) this.vy = 16;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y >= CONFIG.groundY - this.h) {
      if (!this.onGround && this.vy > 6) audio.step();
      this.y = CONFIG.groundY - this.h; this.vy = 0; this.onGround = true; this.jumps = 0;
    }
    if (this.x < 40) this.x = 40;
    if (this.x > 900) this.x = 900;
    if (this.hidden && this.hideTimer <= 0) this.hidden = false;
  }

  hurt(audio) {
    if (this.invuln > 0) return false;
    this.lives--;
    this.invuln = CONFIG.invulnFrames;
    this.vx = -6;
    this.vy = -7;
    this.onGround = false;
    audio.hurt();
    return true;
  }
  get dead() { return this.lives <= 0; }
}
