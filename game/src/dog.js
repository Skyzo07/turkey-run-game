// Gobble Dash — the farm dog: a second hunter, faster than the farmer.
// One job: the dog's brain. It patrols, it chases on sight or smell, it
// CANNOT enter a haystack (it paces outside and barks), and a thrown corn
// decoy always wins over the turkey — it runs to the corn and eats it.
import {
  DOG_CATCH_RANGE,
  DOG_CHASE_SPEED,
  DOG_PATROL_SPEED,
  DOG_SMELL_RANGE,
  DOG_SPOT_RANGE,
  GROUND_Y,
} from './config.js';

export class Dog {
  constructor() {
    this.active = false;
    this.reset(1200);
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = 1200;
    this.patrolRange = 220;
    this.lastSeenX = 0;
    this.chaseT = 0;
    this.eatT = 0;
    this.barkT = 0;
    this.animT = 0;
    this.speed = DOG_PATROL_SPEED;
    this.chaseSpeed = DOG_CHASE_SPEED;
  }

  reset(x) {
    this.x = x;
    this.y = GROUND_Y - 26;
    this.w = 52;
    this.h = 40;
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = x;
    this.patrolRange = 220;
    this.lastSeenX = x;
    this.chaseT = 0;
    this.eatT = 0;
    this.barkT = 0;
    this.animT = 0;
  }

  // The dog sees the turkey in front of it, and SMELLS a hidden turkey that
  // gets too close — but it never steps inside a haystack.
  canSee(turkey, level) {
    if (turkey.hidden) {
      return Math.abs(turkey.x - this.x) < DOG_SMELL_RANGE;
    }
    const dx = turkey.x - this.x;
    if (Math.abs(dx) > DOG_SPOT_RANGE) return false;
    if (this.state === 'patrol' && Math.sign(dx) !== this.dir && Math.abs(dx) > 60) {
      return false;
    }
    return true;
  }

  turkeyInHaystack(turkey, level) {
    return level.haystacks.some(
      (h) => turkey.x > h.x - 24 && turkey.x < h.x + h.w + 24 && turkey.onGround,
    );
  }

  // Returns events for the caller: 'bark' | 'caught' | null.
  // decoys: the pickups manager's live thrown-corn list (may be empty).
  update(turkey, level, decoys) {
    if (!this.active) return null;
    const dx = turkey.x - this.x;
    const dist = Math.abs(dx);
    let event = null;
    if (this.barkT > 0) this.barkT -= 1;

    if (this.state === 'eat') {
      // Munching a decoy corn: totally distracted.
      this.eatT -= 1;
      this.dir = this.eatT % 24 < 12 ? 1 : -1;
      if (this.eatT <= 0) this.state = 'patrol';
      this.animT += 1;
      return null;
    }

    // A thrown corn on the ground beats any chase — the dog runs to it.
    let nearestDecoy = null;
    let nearestD = 500;
    for (const d of decoys) {
      if (d.landed) {
        const dd = Math.abs(d.x - this.x);
        if (dd < nearestD) { nearestD = dd; nearestDecoy = d; }
      }
    }
    if (nearestDecoy) {
      const ddx = nearestDecoy.x - this.x;
      if (Math.abs(ddx) > 14) {
        this.x += Math.sign(ddx) * this.chaseSpeed;
        this.dir = Math.sign(ddx) || 1;
      } else {
        nearestDecoy.eaten = true;
        this.state = 'eat';
        this.eatT = 240;
        event = 'distracted';
      }
      this.animT += 1;
      this.x = Math.max(20, Math.min(level.length - 40, this.x));
      return event;
    }

    if (this.state === 'patrol') {
      // Patrol bounds clamped to the level (same wall-stuck trap as the
      // farmer's: a reset near the left edge must not strand the dog there).
      const left = Math.max(20, this.homeX - this.patrolRange);
      const right = Math.min(level.length - 40, this.homeX + this.patrolRange);
      this.x += this.dir * this.speed;
      if (this.x < left) this.dir = 1;
      if (this.x > right) this.dir = -1;
      if (this.canSee(turkey, level)) {
        this.state = 'chase';
        this.chaseT = 150;
        this.barkT = 60;
        this.lastSeenX = turkey.x;
        event = 'bark';
      }
    } else if (this.state === 'chase') {
      this.chaseT -= 1;
      // A hidden turkey in a haystack: the dog knows something is in there,
      // paces outside it and barks — it never goes in.
      if (turkey.hidden && this.turkeyInHaystack(turkey, level)) {
        const hx = level.haystacks.find(
          (h) => turkey.x > h.x - 24 && turkey.x < h.x + h.w + 24,
        );
        const edgeX = this.x < turkey.x ? hx.x - 46 : hx.x + hx.w + 46;
        const edx = edgeX - this.x;
        if (Math.abs(edx) > 8) {
          this.x += Math.sign(edx) * this.speed * 1.6;
          this.dir = Math.sign(edx) || 1;
        }
        if (this.barkT <= 0) { this.barkT = 70; event = 'bark'; }
        if (this.chaseT <= 0) this.state = 'patrol';
      } else {
        this.x += Math.sign(dx) * this.chaseSpeed;
        this.dir = Math.sign(dx) || 1;
        this.lastSeenX = turkey.x;
        if (turkey.hidden || dist > 450 || this.chaseT <= 0) {
          this.state = 'patrol';
        }
        if (dist < DOG_CATCH_RANGE && turkey.invuln <= 0) event = 'caught';
      }
    }

    this.animT += 1;
    this.x = Math.max(20, Math.min(level.length - 40, this.x));
    return event;
  }
}
