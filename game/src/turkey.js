// Gobble Dash — the turkey: movement, jumping, sprint stamina, hiding, animation.
// One job: how the player moves and what state the player is in.
import {
  DASH_SPEED,
  GRAVITY,
  GROUND_Y,
  JUMP_COST,
  JUMP_VELOCITY,
  SPRINT_DRAIN,
  SPRINT_SPEED,
  STAMINA_MAX,
  STAMINA_REGEN,
  WALK_SPEED,
} from './config.js';

export class Turkey {
  constructor() {
    this.reset(120, GROUND_Y);
    this.stamina = STAMINA_MAX;
    this.hidden = false;
    this.hideTimer = 0;
    this.invuln = 0;
    this.animT = 0;
    this.moving = false;
    this.sprinting = false;
    this.shield = false;
    this.dashFrames = 0;
    this.dashDir = 1;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.w = 46;
    this.h = 52;
    this.facing = 1;
    this.onGround = true;
    this.hidden = false;
    this.hideTimer = 0;
    this.invuln = 0;
    this.animT = 0;
    this.shield = false;
    this.dashFrames = 0;
    this.dashDir = 1;
  }

  get feetY() {
    return this.y + this.h / 2;
  }

  // Returns 'jump' when a jump starts, so the caller can play the sound.
  update(input, level) {
    this.moving = false;
    this.sprinting = false;
    let jumped = false;

    const wantSprint = input.sprint() && this.stamina > 12;
    const speed = wantSprint ? SPRINT_SPEED : WALK_SPEED;

    if (this.dashFrames > 0) {
      // Dashing: the burst owns the velocity — no steering, no sprint drain.
      this.dashFrames -= 1;
      this.vx = this.dashDir * DASH_SPEED;
      this.facing = this.dashDir;
      this.moving = true;
    } else if (input.left()) {
      this.vx = -speed;
      this.facing = -1;
      this.moving = true;
    } else if (input.right()) {
      this.vx = speed;
      this.facing = 1;
      this.moving = true;
    } else {
      this.vx *= 0.6;
      if (Math.abs(this.vx) < 0.1) this.vx = 0;
    }

    if (wantSprint && this.moving && this.onGround && this.dashFrames <= 0) {
      this.sprinting = true;
      this.stamina = Math.max(0, this.stamina - SPRINT_DRAIN);
    } else if (!wantSprint) {
      this.stamina = Math.min(STAMINA_MAX, this.stamina + STAMINA_REGEN);
    }

    if (input.jumpPressed() && this.onGround && this.stamina >= JUMP_COST) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.stamina -= JUMP_COST;
      jumped = true;
    }

    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;

    // Crates block the turkey on the ground: jump over them.
    for (const c of level.obstacles) {
      const overlapX = this.x + this.w / 2 > c.x && this.x - this.w / 2 < c.x + c.w;
      const feetAboveTop = this.feetY <= c.y + 8;
      if (overlapX && !feetAboveTop && this.vy >= 0 && this.feetY - this.vy <= c.y + 8) {
        this.y = c.y - this.h / 2;
        this.vy = 0;
        this.onGround = true;
      } else if (overlapX && this.feetY > c.y + 10 && this.onGround) {
        // Running into the side of a crate: stop.
        if (this.vx > 0) this.x = c.x - this.w / 2;
        if (this.vx < 0) this.x = c.x + c.w + this.w / 2;
      }
    }

    if (this.feetY >= GROUND_Y) {
      this.y = GROUND_Y - this.h / 2;
      this.vy = 0;
      this.onGround = true;
    }

    this.x = Math.max(30, Math.min(level.length - 60, this.x));

    // Hiding: stand in a haystack and hold Down for a beat.
    const inHay = level.haystacks.some(
      (h) => this.x > h.x - 10 && this.x < h.x + h.w + 10 && this.onGround,
    );
    if (inHay && input.hideHeld()) {
      this.hideTimer += 1;
      if (this.hideTimer >= 18) this.hidden = true;
    } else if (!inHay || this.moving || !this.onGround) {
      this.hideTimer = 0;
      this.hidden = false;
    }

    if (this.invuln > 0) this.invuln -= 1;
    this.animT += this.moving ? 1 : 0.3;
    return jumped;
  }
}
