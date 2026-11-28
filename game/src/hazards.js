// Gobble Dash — hazards: the oven's hot floor and the carving knives.
// One job: everything that can hurt the turkey besides the farmer.
import { GROUND_Y, VIEW_H } from './config.js';

export class Hazards {
  constructor() {
    this.ovens = [];
    this.falling = [];
    this.plates = [];
    this.swing = null;
    this.spawnTimer = 0;
    this.plateTimer = 0;
  }

  reset(stageCfg, level, rng) {
    this.ovens = [];
    this.falling = [];
    this.plates = [];
    this.spawnTimer = 200;
    this.plateTimer = 200;
    const usable = level.length - 1900;
    for (let i = 0; i < stageCfg.ovenCount; i++) {
      const x = Math.min(1100 + rng() * usable + i * 700, level.length - 340);
      // Ovens cycle HOT / COOL: 170 frames burning, then 130 frames cool —
      // a visible safe window to dash across. cycle starts staggered.
      this.ovens.push({ x, w: 90, y: GROUND_Y - 92, h: 92, cycle: (i * 150 + rng() * 120) | 0, hot: true });
    }
    if (stageCfg.swingKnife) {
      this.swing = {
        pivotX: level.length * (level.index === 3 ? 0.5 : 0.62),
        pivotY: 64,
        len: level.index === 3 ? 250 : 210,
        angle: -0.5,
        vel: 0,
        // The dining room's blade hangs from the chandelier: bigger, meaner.
        big: level.index === 3,
      };
    } else {
      this.swing = null;
    }
  }

  // Returns 'hit' when a hazard touches the turkey.
  update(turkey, stageCfg, camX, rng) {
    let hit = false;

    // Oven floor: glowing hot zone — touching it burns, but only while
    // it is HOT. In its cool window the turkey can run straight across.
    for (const o of this.ovens) {
      o.cycle = (o.cycle + 1) % 300;
      o.hot = o.cycle < 170;
      const overlap =
        turkey.x + 18 > o.x &&
        turkey.x - 18 < o.x + o.w &&
        turkey.feetY > o.y + 14;
      if (o.hot && overlap && turkey.invuln <= 0) hit = true;
    }

    // v4: the telegraph lasts 60 frames and the blade falls FAST once it
    // drops — a steadily running turkey now passes under every knife
    // during its warning window, even at full gravy-slide speed, and a
    // walking turkey arrives at the far zone only after the blade has
    // stuck (the old slow fall met a walking turkey exactly at the far
    // spawn zone — two v4 probe deaths). A turkey that stops dead under
    // a blade still gets cut: the rain punishes stopping, not running.
    // Spawn zones dodge the turkey's arrival window: knives fall either
    // close (the turkey passes under during the warning — safe) or far
    // (they stick in the floor before the turkey arrives — safe), never
    // in the band where a steadily running turkey meets the falling blade.
    // A running turkey threads the rain; a turkey that stops gets caught.
    if (stageCfg.fallingKnives) {
      this.spawnTimer -= 1;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = stageCfg.knifeEveryFrames;
        const x = rng() < 0.5
          ? camX + 180 + rng() * 220
          : camX + 830 + rng() * 60;
        this.falling.push({ x, y: -40, vy: 0, warn: 60, stuck: 0 });
      }
    }
    for (const k of this.falling) {
      if (k.warn > 0) {
        k.warn -= 1;
        continue;
      }
      k.vy += 0.5;
      k.y += k.vy;
      if (k.y > GROUND_Y - 26) {
        k.y = GROUND_Y - 26;
        k.stuck += 1;
      }
      const overlap =
        Math.abs(turkey.x - k.x) < 26 &&
        turkey.y + turkey.h / 2 > k.y - 10 &&
        turkey.y - turkey.h / 2 < k.y + 46;
      // A blade still falling can kill you; once it is stuck in the floor
      // it is just scenery — dodge the fall, not the aftermath. And a
      // turkey hidden in a haystack is under cover: the blade sticks in
      // the hay, not the turkey.
      if (overlap && turkey.invuln <= 0 && k.stuck === 0 && !turkey.hidden) hit = true;
    }
    this.falling = this.falling.filter((k) => k.stuck < 90);

    // Falling dinner plates (dining room): the table is set, the china flies.
    // Plates spin as they fall and shatter on the floor — same dodge, new look.
    // Same safe spawn zones as the knives (see above).
    if (stageCfg.fallingPlates) {
      this.plateTimer -= 1;
      if (this.plateTimer <= 0) {
        this.plateTimer = stageCfg.plateEveryFrames;
        const x = rng() < 0.5
          ? camX + 180 + rng() * 220
          : camX + 830 + rng() * 60;
        this.plates.push({ x, y: -30, vy: 0, rot: 0, vr: 0.12, warn: 60, stuck: 0 });
      }
    }
    for (const p of this.plates) {
      if (p.warn > 0) {
        p.warn -= 1;
        continue;
      }
      p.vy += 0.42;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > GROUND_Y - 14) {
        p.y = GROUND_Y - 14;
        p.stuck += 1;
      }
      const overlap =
        Math.abs(turkey.x - p.x) < 32 &&
        turkey.y + turkey.h / 2 > p.y - 8 &&
        turkey.y - turkey.h / 2 < p.y + 16;
      // Same rule as the knives: a falling plate hurts, a shattered one
      // on the floor does not — and a hidden turkey is under cover.
      if (overlap && turkey.invuln <= 0 && p.stuck === 0 && !turkey.hidden) hit = true;
    }
    this.plates = this.plates.filter((p) => p.stuck < 90);

    // The swinging carving knife over the kitchen floor (or the chandelier
    // blade over the dining table). v3: it swings slower — a visible
    // wind-up you can time your run under.
    if (this.swing) {
      const s = this.swing;
      s.vel += -0.0011 * Math.sin(s.angle);
      s.vel *= 0.995;
      s.angle += s.vel;
      const bx = s.pivotX + Math.sin(s.angle) * s.len;
      const by = s.pivotY + Math.cos(s.angle) * s.len;
      const overlap =
        Math.abs(turkey.x - bx) < 30 &&
        Math.abs(turkey.y - by) < 44;
      if (overlap && turkey.invuln <= 0) hit = true;
      s.bladeX = bx;
      s.bladeY = by;
    }

    return hit;
  }
}
