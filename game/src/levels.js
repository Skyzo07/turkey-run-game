// Gobble Dash — stages: farmyard -> barn -> kitchen.
// One job: lay out each stage (corn arcs, haystacks, crates, pumpkins, the gate)
// deterministically from a seed, so ?shot=&seed= always shows the same run.
import { GROUND_Y, STAGES, makeRng } from './config.js';

export function buildStage(index, seed) {
  const cfg = STAGES[index];
  const rng = makeRng(seed * 31 + index * 101 + 7);
  const level = {
    index,
    cfg,
    length: cfg.length,
    gateX: cfg.length - 120,
    corns: [],
    golden: [],
    shields: [],
    gravy: [],
    haystacks: [],
    obstacles: [],
    pumpkins: [],
    fences: [],
    decor: [],
  };

  // Corn in little arcs: some on the ground, some in jump arcs over crates.
  let x = 420;
  while (x < cfg.length - 500) {
    const arc = rng() < 0.45;
    const n = 3 + ((rng() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const cx = x + i * 52;
      const cy = arc
        ? GROUND_Y - 66 - Math.sin((i / (n - 1)) * Math.PI) * 74
        : GROUND_Y - 66;
      level.corns.push({ x: cx, y: cy, taken: false, bob: rng() * Math.PI * 2 });
    }
    x += 380 + rng() * 420;
  }

  // Golden corn: two per stage, out in the open where grabbing them is a
  // choice — big score, loud gobble. One rides a jump arc, one sits low.
  const goldSpots = [
    { x: cfg.length * 0.45, arc: true },
    { x: cfg.length * 0.78, arc: false },
  ];
  for (const g of goldSpots) {
    level.golden.push({
      x: g.x + rng() * 80,
      y: g.arc ? GROUND_Y - 140 : GROUND_Y - 66,
      taken: false,
      bob: rng() * Math.PI * 2,
    });
  }

  // A corn trail that teaches the route: five kernels leading to the gate.
  for (let i = 0; i < 5; i++) {
    level.corns.push({
      x: cfg.length - 340 + i * 52,
      y: GROUND_Y - 66,
      taken: false,
      bob: rng() * Math.PI * 2,
    });
  }

  // Feather shield: one per stage from the very first — a free hit is a
  // lesson, not a reward for surviving to the barn.
  level.shields.push({
    x: cfg.length * 0.6 + rng() * 120,
    y: GROUND_Y - 66,
    taken: false,
    bob: rng() * Math.PI * 2,
  });

  // Gravy slide (power-up #5): two gravy boats per stage, right on the
  // running line — grab one and you outrun every hunter for 8 seconds.
  for (const f of [0.35, 0.72]) {
    level.gravy.push({
      x: cfg.length * f + rng() * 80,
      y: GROUND_Y - 66,
      taken: false,
      bob: rng() * Math.PI * 2,
    });
  }

  // Haystacks to hide in — spread through the stage, never near the gate.
  for (let i = 0; i < cfg.haystacks; i++) {
    const hx = 900 + i * ((cfg.length - 1600) / Math.max(1, cfg.haystacks)) + rng() * 200;
    level.haystacks.push({ x: hx, w: 96, h: 74 });
  }

  // v5: cover INSIDE the dining room. Stage 4 had a single haystack, early
  // in the stage — once the Chef was on you, there was nowhere to hide.
  // One more haystack sits in the Chef's patrol (his own table), one more
  // near the Freedom Window, so stage 4 has somewhere to wait out a chase.
  // (Crates placed below skip any spot within 160 px of a haystack.)
  if (index === 3) {
    level.haystacks.push({ x: cfg.length * 0.55 + rng() * 80, w: 96, h: 74 });
    level.haystacks.push({ x: cfg.length * 0.85 + rng() * 80, w: 96, h: 74 });
    // Breather corn at the stage-4 gate: free kernels the moment you
    // arrive from the kitchen, while the 5 s grace is still running.
    for (let i = 0; i < 5; i++) {
      level.corns.push({ x: 240 + i * 52, y: GROUND_Y - 66, taken: false, bob: rng() * Math.PI * 2 });
    }
  }

  // Crates to jump: low wooden boxes, never blocking a haystack or the gate.
  for (let i = 0; i < cfg.crates; i++) {
    const cx = 700 + i * ((cfg.length - 1400) / cfg.crates) + rng() * 160;
    const blocked = level.haystacks.some((h) => Math.abs(cx - h.x) < 160);
    if (!blocked && cx < cfg.length - 400) {
      level.obstacles.push({ x: cx, y: GROUND_Y - 52, w: 56, h: 52 });
    }
  }

  // Pumpkins and fence posts for the autumn look.
  for (let i = 0; i < 26; i++) {
    const px = 200 + rng() * (cfg.length - 400);
    level.pumpkins.push({ x: px, s: 14 + rng() * 14 });
  }
  for (let fx = 120; fx < cfg.length - 200; fx += 240) {
    level.fences.push({ x: fx });
  }

  // Background decor: trees, barn silhouettes, kitchen windows, dining
  // paintings — one kind per stage family, never near the gate.
  for (let i = 0; i < 14; i++) {
    level.decor.push({
      x: 100 + rng() * (cfg.length - 200),
      kind:
        index === 3
          ? rng() < 0.5
            ? 'window'
            : 'painting'
          : index === 2
            ? 'window'
            : rng() < 0.5
              ? 'tree'
              : 'barn',
      s: 0.8 + rng() * 0.7,
    });
  }

  return level;
}
