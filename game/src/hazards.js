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
    this.spawnTimer = 90;
    this.plateTimer = 120;
    const usable = level.length - 1900;
    for (let i = 0; i < stageCfg.ovenCount; i++) {
      const x = Math.min(1100 + rng() * usable + i * 700, level.length - 340);
      this.ovens.push({ x, w: 150, y: GROUND_Y - 92, h: 92 });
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

    // Oven floor: glowing hot zone — touching it burns.
    for (const o of this.ovens) {
      const overlap =
        turkey.x + 18 > o.x &&
        turkey.x - 18 < o.x + o.w &&
        turkey.feetY > o.y + 14;
      if (overlap && turkey.invuln <= 0) hit = true;
    }

    // Falling carving knives: a warning flash, then the blade drops.
    if (stageCfg.fallingKnives) {
      this.spawnTimer -= 1;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = stageCfg.knifeEveryFrames;
        const x = camX + 200 + rng() * 560;
        this.falling.push({ x, y: -40, vy: 0, warn: 20, stuck: 0 });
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
      if (overlap && turkey.invuln <= 0 && k.stuck < 40) hit = true;
    }
    this.falling = this.falling.filter((k) => k.stuck < 90);

    // Falling dinner plates (dining room): the table is set, the china flies.
    // Plates spin as they fall and shatter on the floor — same dodge, new look.
    if (stageCfg.fallingPlates) {
      this.plateTimer -= 1;
      if (this.plateTimer <= 0) {
        this.plateTimer = stageCfg.plateEveryFrames;
        const x = camX + 200 + rng() * 560;
        this.plates.push({ x, y: -30, vy: 0, rot: 0, vr: 0.12, warn: 20, stuck: 0 });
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
      if (overlap && turkey.invuln <= 0 && p.stuck < 40) hit = true;
    }
    this.plates = this.plates.filter((p) => p.stuck < 90);

    // The swinging carving knife over the kitchen floor (or the chandelier
    // blade over the dining table).
    if (this.swing) {
      const s = this.swing;
      s.vel += -0.0016 * Math.sin(s.angle);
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
