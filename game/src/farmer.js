// Gobble Dash — the farmer: patrol, spot, chase, search, corner.
// One job: the hunter's brain. He is slow to notice, fast once he does,
// and he loses you when you break line of sight or hide in the hay.
import { CHASE_LOSE_RANGE, CATCH_RANGE, GROUND_Y, SPOT_RANGE } from './config.js';

export class Farmer {
  constructor() {
    this.reset(420, 0);
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = 420;
    this.patrolRange = 160;
    this.lastSeenX = 0;
    this.searchT = 0;
    this.alertT = 0;
    this.exclaimT = 0;
    this.speed = 1.7;
  }

  reset(x, stageCfg) {
    this.x = x;
    this.y = GROUND_Y - 42;
    this.w = 44;
    this.h = 84;
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = x;
    this.patrolRange = 300;
    this.lastSeenX = x;
    this.searchT = 0;
    this.alertT = 0;
    this.exclaimT = 0;
    this.speed = stageCfg.farmerPatrol;
    this.chaseSpeed = stageCfg.farmerChase;
    this.animT = 0;
  }

  canSee(turkey, level) {
    if (turkey.hidden) return false;
    const dx = turkey.x - this.x;
    if (Math.abs(dx) > SPOT_RANGE) return false;
    // He only looks the way he is facing while patrolling; once chasing he sees all.
    if (this.state === 'patrol' && Math.sign(dx) !== this.dir && Math.abs(dx) > 60) {
      return false;
    }
    // A haystack between the two blocks his view.
    for (const h of level.haystacks) {
      const between =
        (this.x < h.x && h.x < turkey.x) || (turkey.x < h.x && h.x < this.x);
      if (between && turkey.x > h.x - 30 && turkey.x < h.x + h.w + 30) return false;
    }
    return true;
  }

  // Returns events for the caller: 'spotted' | 'caught' | null.
  update(turkey, level, stageCfg) {
    const dx = turkey.x - this.x;
    const dist = Math.abs(dx);
    let event = null;

    if (this.exclaimT > 0) this.exclaimT -= 1;

    if (this.state === 'patrol') {
      this.x += this.dir * this.speed;
      if (this.x < this.homeX - this.patrolRange) this.dir = 1;
      if (this.x > this.homeX + this.patrolRange) this.dir = -1;
      if (this.canSee(turkey, level)) {
        this.state = 'alert';
        this.alertT = 36;
        this.lastSeenX = turkey.x;
        this.exclaimT = 50;
        event = 'spotted';
      }
    } else if (this.state === 'alert') {
      this.alertT -= 1;
      this.dir = Math.sign(dx) || 1;
      if (this.alertT <= 0) this.state = 'chase';
    } else if (this.state === 'chase') {
      const nearGate = turkey.x > level.length - 300;
      const speed = nearGate ? this.chaseSpeed + 0.55 : this.chaseSpeed;
      this.x += Math.sign(dx) * speed;
      this.dir = Math.sign(dx) || 1;
      this.lastSeenX = turkey.x;
      if (turkey.hidden) {
        this.state = 'search';
        this.searchT = 150;
      } else if (dist > CHASE_LOSE_RANGE) {
        this.state = 'search';
        this.searchT = 150;
      }
      if (dist < CATCH_RANGE && turkey.invuln <= 0) event = 'caught';
    } else if (this.state === 'search') {
      // Walk to where he last saw you, look around, then give up.
      const sdx = this.lastSeenX - this.x;
      if (Math.abs(sdx) > 12) {
        this.x += Math.sign(sdx) * this.speed * 1.4;
        this.dir = Math.sign(sdx) || 1;
      } else {
        this.searchT -= 1;
        this.dir = Math.sin(this.searchT / 12) > 0 ? 1 : -1;
      }
      if (this.canSee(turkey, level)) {
        this.state = 'alert';
        this.alertT = 30;
        this.exclaimT = 50;
        event = 'spotted';
      } else if (this.searchT <= 0) {
        this.state = 'patrol';
        this.homeX = this.x;
      }
    }

    this.animT += 1;
    this.x = Math.max(20, Math.min(level.length - 40, this.x));
    return event;
  }
}
