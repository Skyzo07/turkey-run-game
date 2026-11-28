// Gobble Dash — THE CHEF: the Dining Room boss (stage 4 only).
// One job: the finale's set-piece hunter. He is big, slow and loud — he
// patrols the long table, chases at a walk the turkey can outrun, and every
// few seconds he winds up (cleaver raised, "!" over his toque) and HURLS a
// cleaver at the turkey's position. Jump or dash and the blade sails past
// underneath you; stand still and it is dinner time. He cannot be beaten —
// only dodged, outrun, and left behind at the Freedom Window. He never
// throws at a turkey hidden in a haystack (he can't see it), and a gravy
// slide outruns his throws outright.
import {
  CHEF_CATCH_RANGE,
  CHEF_CHASE_SPEED,
  CHEF_PATROL_SPEED,
  CHEF_SPOT_RANGE,
  CHEF_THROW_EVERY_FRAMES,
  CHEF_THROW_SPEED,
  CHEF_WINDUP_FRAMES,
  GROUND_Y,
} from './config.js';

export class Chef {
  constructor() {
    this.active = false;
    this.reset(2000, 1);
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = 2000;
    this.patrolRange = 320;
    this.throwTimer = 120;
    this.windupT = 0;
    this.exclaimT = 0;
    this.animT = 0;
    this.knives = [];
    this.throws = 0;
  }

  reset(x, farmerMul) {
    this.x = x;
    this.y = GROUND_Y - 52;
    this.w = 58;
    this.h = 104;
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = x;
    this.patrolRange = 320;
    this.throwTimer = 140;
    this.windupT = 0;
    this.exclaimT = 0;
    this.animT = 0;
    this.knives = [];
    this.throws = 0;
    this.patrolSpeed = CHEF_PATROL_SPEED * (farmerMul || 1);
    this.chaseSpeed = CHEF_CHASE_SPEED * (farmerMul || 1);
  }

  canSee(turkey) {
    if (turkey.hidden) return false;
    return Math.abs(turkey.x - this.x) < CHEF_SPOT_RANGE;
  }

  // Returns events for the caller: 'windup' | 'throw' | 'caught' | 'hit' | null.
  update(turkey, level) {
    if (!this.active) return null;
    const dx = turkey.x - this.x;
    const dist = Math.abs(dx);
    let event = null;
    if (this.exclaimT > 0) this.exclaimT -= 1;

    // Thrown cleavers keep flying (and spinning) whatever he does next.
    for (const k of this.knives) {
      k.x += k.vx;
      k.rot += k.vr;
      k.life -= 1;
      const overlap =
        Math.abs(turkey.x - k.x) < 28 &&
        Math.abs(turkey.y - k.y) < 40;
      if (overlap && turkey.invuln <= 0) {
        k.life = 0;
        event = 'hit';
      }
    }
    this.knives = this.knives.filter((k) => k.life > 0 && k.x > 0 && k.x < level.length);

    if (this.state === 'windup') {
      // Cleaver raised, shouting — the throw is coming, get moving.
      this.windupT -= 1;
      this.dir = Math.sign(dx) || 1;
      if (this.windupT <= 0) {
        this.state = this.canSee(turkey) ? 'chase' : 'patrol';
        this.throwTimer = CHEF_THROW_EVERY_FRAMES;
        this.throws += 1;
        const dir = Math.sign(dx) || 1;
        // v4: the cleaver is aimed at the turkey's height at the moment of
        // the throw — a grounded turkey must jump or dash, and a jumping
        // turkey sails clean over it. (Before, the blade flew at a fixed
        // height above a grounded turkey's head and could only hit jumpers.)
        this.knives.push({
          x: this.x + dir * 30,
          y: turkey.y,
          vx: dir * CHEF_THROW_SPEED,
          rot: 0,
          vr: 0.35,
          life: 300,
        });
        event = 'throw';
      }
    } else if (this.state === 'patrol') {
      const left = Math.max(20, this.homeX - this.patrolRange);
      const right = Math.min(level.length - 40, this.homeX + this.patrolRange);
      this.x += this.dir * this.patrolSpeed;
      if (this.x < left) this.dir = 1;
      if (this.x > right) this.dir = -1;
      this.throwTimer -= 1;
      if (this.canSee(turkey)) {
        this.state = 'chase';
        this.exclaimT = 40;
      } else if (this.throwTimer <= 0 && dist < CHEF_SPOT_RANGE) {
        this.state = 'windup';
        this.windupT = CHEF_WINDUP_FRAMES;
        this.exclaimT = CHEF_WINDUP_FRAMES;
        event = 'windup';
      }
    } else if (this.state === 'chase') {
      this.x += Math.sign(dx) * this.chaseSpeed;
      this.dir = Math.sign(dx) || 1;
      this.throwTimer -= 1;
      if (turkey.hidden || dist > CHEF_SPOT_RANGE + 120) {
        this.state = 'patrol';
        this.throwTimer = 90;
      } else if (this.throwTimer <= 0) {
        this.state = 'windup';
        this.windupT = CHEF_WINDUP_FRAMES;
        this.exclaimT = CHEF_WINDUP_FRAMES;
        event = 'windup';
      }
      if (dist < CHEF_CATCH_RANGE && turkey.invuln <= 0) event = 'caught';
    }

    this.animT += 1;
    this.x = Math.max(20, Math.min(level.length - 40, this.x));
    return event;
  }
}
