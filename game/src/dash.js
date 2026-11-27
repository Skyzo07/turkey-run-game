// Gobble Dash — the dash: a burst of speed with i-frames, on a cooldown.
// One job: the dash move (X / K). It is NOT the sprint: a short, sharp burst
// that carries the turkey through a knife, past the farmer, or over an oven,
// then needs a breather. A feather burst marks every dash.
import {
  DASH_ACTIVE_FRAMES,
  DASH_COOLDOWN_FRAMES,
  DASH_IFRAMES,
} from './config.js';

export class Dash {
  constructor() {
    this.cooldown = 0;
    this.dir = 1;
  }

  reset() {
    this.cooldown = 0;
    this.dir = 1;
  }

  get ready() {
    return this.cooldown <= 0;
  }

  // Fraction 0..1 of the cooldown that has recharged (for the HUD bar).
  get recharge() {
    return 1 - this.cooldown / DASH_COOLDOWN_FRAMES;
  }

  // Call once per frame, before the turkey moves. Returns 'dashed' on the
  // frame the dash fires so the caller can play the whoosh + feather burst.
  // The burst itself is consumed by the turkey (dashFrames / dashDir): the
  // dash owns the cooldown, the turkey owns the motion.
  update(input, turkey, particles, sounds) {
    if (this.cooldown > 0) this.cooldown -= 1;
    if (input.dashPressed() && this.cooldown <= 0 && !turkey.hidden) {
      this.cooldown = DASH_COOLDOWN_FRAMES;
      this.dir = turkey.facing;
      turkey.dashFrames = DASH_ACTIVE_FRAMES;
      turkey.dashDir = this.dir;
      if (turkey.invuln < DASH_IFRAMES) turkey.invuln = DASH_IFRAMES;
      particles.spawnFeathers(turkey.x, turkey.y, 10);
      particles.spawnDust(turkey.x, turkey.feetY, 4);
      sounds.dash();
      return 'dashed';
    }
    return null;
  }
}
