// Gobble Dash — the turkey: movement, jumping, sprint stamina, hiding, animation.
// One job: how the player moves and what state the player is in.
import {
  DASH_SPEED,
  GRAVITY,
  GRAVY_SPEED_MUL,
  GROUND_Y,
  HIDE_HOLD_FRAMES,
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
    this.hiddenT = 0;
    this.invuln = 0;
    this.animT = 0;
    this.moving = false;
    this.sprinting = false;
    this.shield = false;
    this.dashFrames = 0;
    this.dashDir = 1;
    this.slideT = 0;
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
    this.hiddenT = 0;
    this.invuln = 0;
    this.animT = 0;
    this.shield = false;
    this.dashFrames = 0;
    this.dashDir = 1;
    this.slideT = 0;
  }

  get sliding() {
    return this.slideT > 0;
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
    // Gravy slide: a slippery 1.35x on every step, and the slide carries
    // you — no sprint drain while it lasts.
    const slideMul = this.slideT > 0 ? GRAVY_SPEED_MUL : 1;
    const speed = (wantSprint ? SPRINT_SPEED : WALK_SPEED) * slideMul;
    if (this.slideT > 0) this.slideT -= 1;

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

    if (wantSprint && this.moving && this.onGround && this.dashFrames <= 0 && this.slideT <= 0) {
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

    // Crates block the turkey on the ground — jump over them, or scramble
    // over: running into a low crate hops you onto it instead of stopping
    // you dead (a stalled turkey is a caught turkey).
    for (const c of level.obstacles) {
      const overlapX = this.x + this.w / 2 > c.x && this.x - this.w / 2 < c.x + c.w;
      const feetAboveTop = this.feetY <= c.y + 8;
      if (overlapX && !feetAboveTop && this.vy >= 0 && this.feetY - this.vy <= c.y + 8) {
        this.y = c.y - this.h / 2;
        this.vy = 0;
        this.onGround = true;
      } else if (overlapX && this.feetY > c.y + 10 && this.onGround) {
        // Running into the side of a crate: scramble up onto it.
        this.vy = -8;
        this.onGround = false;
        this.y -= 2;
      }
    }

    if (this.feetY >= GROUND_Y) {
      this.y = GROUND_Y - this.h / 2;
      this.vy = 0;
      this.onGround = true;
    }

    this.x = Math.max(30, Math.min(level.length - 60, this.x));

    // Hiding: stand in a haystack and hold Down for a beat. The margin is
    // generous on purpose — a turkey at the haystack's edge is IN the hay.
    // Ducking plants you: horizontal momentum is killed the moment you
    // hold Down in the hay, so a sprint (or a dash) cannot carry you
    // sliding out of the haystack before the 6-frame hold completes —
    // two smart-probe runs died standing at the hay's edge, never hidden.
    const inHay = level.haystacks.some(
      (h) => this.x > h.x - 24 && this.x < h.x + h.w + 24 && this.onGround,
    );
    if (inHay && input.hideHeld()) {
      this.vx = 0;
      this.hideTimer += 1;
      if (this.hideTimer >= HIDE_HOLD_FRAMES) this.hidden = true;
    } else if (!inHay || this.moving || !this.onGround) {
      // Slipping out of the hay after a real hide: a long beat of cover
      // while you get moving again, so the farmer parked next to the
      // haystack does not grab you the instant you emerge. v4: 150
      // frames (2.5 s) — at sprint speed that is ~850 px of daylight,
      // enough to break any chase the hide did not already end.
      if (this.hidden && this.hiddenT >= 60 && this.invuln < 150) {
        this.invuln = 150;
      }
      this.hideTimer = 0;
      this.hidden = false;
      this.hiddenT = 0;
    }
    if (this.hidden) this.hiddenT += 1;

    if (this.invuln > 0) this.invuln -= 1;
    this.animT += this.moving ? 1 : 0.3;
    return jumped;
  }
}
