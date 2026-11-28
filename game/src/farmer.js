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
    this.searchPhase = 0;
    this.sweepX = 0;
    this.alertT = 0;
    this.exclaimT = 0;
    this.hatOff = 0;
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
    this.searchPhase = 0;
    this.sweepX = x;
    this.alertT = 0;
    this.exclaimT = 0;
    this.hatOff = 0;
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

  // Hearing: a loud turkey draws the farmer even with no line of sight.
  // 'heard' sends him searching toward the sound; 'alarm' (full noise)
  // alerts him outright. A chasing farmer is already coming — no change.
  hear(turkey, loud) {
    if (this.state === 'chase' || this.state === 'alert') return;
    this.lastSeenX = turkey.x;
    if (loud) {
      this.state = 'alert';
      this.alertT = 30;
      this.exclaimT = 50;
    } else {
      this.state = 'search';
      this.searchT = 200;
      this.searchPhase = 0;
      this.exclaimT = 40;
    }
  }

  // Cornered prey: if the turkey is boxed in by a crate, a wall or the
  // level edge, the farmer smells it and rushes the corner.
  turkeyCornered(turkey, level) {
    if (turkey.x < 180 || turkey.x > level.length - 260) return true;
    for (const c of level.obstacles) {
      const ahead = turkey.facing > 0
        ? c.x - turkey.x
        : turkey.x - (c.x + c.w);
      if (ahead > -10 && ahead < 130) return true;
    }
    return false;
  }

  // Returns events for the caller: 'spotted' | 'caught' | null.
  update(turkey, level, stageCfg) {
    const dx = turkey.x - this.x;
    const dist = Math.abs(dx);
    let event = null;

    if (this.exclaimT > 0) this.exclaimT -= 1;
    if (this.hatOff > 0) this.hatOff -= 1;

    if (this.state === 'patrol') {
      // Patrol between bounds clamped to the level: without the clamp, a
      // reset near the left edge leaves the left bound below the wall and
      // the farmer walks into the wall and stays there, harmless, forever.
      const left = Math.max(20, this.homeX - this.patrolRange);
      const right = Math.min(level.length - 40, this.homeX + this.patrolRange);
      this.x += this.dir * this.speed;
      if (this.x < left) this.dir = 1;
      if (this.x > right) this.dir = -1;
      if (this.canSee(turkey, level)) {
        this.state = 'alert';
        this.alertT = 48;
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
      const cornered = this.turkeyCornered(turkey, level);
      // v3: the corner rush and the near-gate surge are gentler — a chase
      // should feel scary, not inescapable.
      let speed = this.chaseSpeed + (nearGate ? 0.25 : 0) + (cornered ? 0.3 : 0);
      this.x += Math.sign(dx) * speed;
      this.dir = Math.sign(dx) || 1;
      this.lastSeenX = turkey.x;
      if (turkey.hidden) {
        this.state = 'search';
        this.searchT = 150;
        this.searchPhase = 0;
      } else if (dist > CHASE_LOSE_RANGE) {
        this.state = 'search';
        this.searchT = 150;
        this.searchPhase = 0;
      }
      if (dist < CATCH_RANGE && turkey.invuln <= 0) event = 'caught';
    } else if (this.state === 'search') {
      // Sweep pattern: walk to where he last saw you, then sweep toward
      // the gate, then back — a real search, not a shrug.
      let target = this.lastSeenX;
      if (this.searchPhase === 1) target = this.sweepX;
      const sdx = target - this.x;
      if (Math.abs(sdx) > 12) {
        this.x += Math.sign(sdx) * this.speed * 1.4;
        this.dir = Math.sign(sdx) || 1;
      } else if (this.searchPhase === 0) {
        this.searchPhase = 1;
        this.sweepX = Math.min(this.lastSeenX + 170, level.length - 120);
        this.searchT -= 1;
      } else if (this.searchPhase === 1) {
        this.searchPhase = 2;
        this.sweepX = Math.max(this.lastSeenX - 170, 60);
        this.searchT -= 1;
      } else {
        this.searchT -= 1;
        this.dir = Math.sin(this.searchT / 12) > 0 ? 1 : -1;
      }
      if (this.canSee(turkey, level)) {
        this.state = 'alert';
        this.alertT = 36;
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
