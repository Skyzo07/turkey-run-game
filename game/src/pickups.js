// Gobble Dash — pickups with real choices.
// One job: everything the turkey can grab or throw besides plain corn.
//  - Golden corn: worth 5x, but the gobble is LOUD — it spikes the noise
//    meter and can bring the farmer running. Greed has a price.
//  - Feather shield: a pickup that absorbs exactly one hit, then shatters.
//  - Thrown-corn decoys (C): toss a kernel ahead. The farm dog cannot resist
//    it — it abandons any chase to go and eat it. Decoys are scarce: you
//    start with 3, earn 1 per stage cleared, never more than 5.
import { DECOY_MAX, GRAVITY, GROUND_Y } from './config.js';

export class Pickups {
  constructor() {
    this.golden = [];
    this.shields = [];
    this.gravy = [];
    this.decoys = [];
    this.decoyCount = 3;
    this.throwCooldown = 0;
  }

  reset(level) {
    this.golden = level.golden || [];
    this.shields = level.shields || [];
    this.gravy = level.gravy || [];
    this.decoys = [];
    this.throwCooldown = 0;
  }

  get count() {
    return this.decoyCount;
  }

  // Throw a decoy kernel in the direction the turkey faces. Returns true
  // when one actually leaves the wing.
  throwDecoy(turkey) {
    if (this.decoyCount <= 0 || this.throwCooldown > 0) return false;
    this.decoyCount -= 1;
    this.throwCooldown = 45;
    this.decoys.push({
      x: turkey.x + turkey.facing * 44,
      y: turkey.y - 10,
      vx: turkey.facing * 5.5,
      vy: -7,
      landed: false,
      life: 480,
      eaten: false,
    });
    return true;
  }

  earnDecoy() {
    this.decoyCount = Math.min(DECOY_MAX, this.decoyCount + 1);
  }

  update() {
    if (this.throwCooldown > 0) this.throwCooldown -= 1;
    for (const d of this.decoys) {
      if (!d.landed) {
        d.vy += GRAVITY;
        d.x += d.vx;
        d.y += d.vy;
        if (d.y >= GROUND_Y - 12) {
          d.y = GROUND_Y - 12;
          d.landed = true;
          d.vx = 0;
          d.vy = 0;
        }
      }
      d.life -= 1;
    }
    this.decoys = this.decoys.filter((d) => d.life > 0 && !d.eaten);
  }
}
