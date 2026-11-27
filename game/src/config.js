// Gobble Dash — tuning and stage definitions.
// One job: every number the game balances on, in one place.
export const VIEW_W = 960;
export const VIEW_H = 600;
export const GROUND_Y = 508;
export const GRAVITY = 0.55;
export const WALK_SPEED = 3.4;
export const SPRINT_SPEED = 5.3;
export const JUMP_VELOCITY = -11.8;
export const MAX_LIVES = 3;
export const STAMINA_MAX = 100;
export const SPRINT_DRAIN = 0.95;
export const STAMINA_REGEN = 0.6;
export const JUMP_COST = 8;
export const CORN_SCORE = 10;
export const COMBO_WINDOW_FRAMES = 210;
export const COMBO_BONUS_EVERY = 5;
export const COMBO_BONUS = 25;
export const STAGE_CLEAR_BONUS = 500;
export const ESCAPE_BONUS = 1000;
export const SPOT_RANGE = 430;
export const CHASE_LOSE_RANGE = 650;
export const CATCH_RANGE = 36;
export const HIDE_HOLD_FRAMES = 18;

// Autumn palette — oranges, browns, golds, cream.
export const PALETTE = {
  skyTop: '#f7b267',
  skyMid: '#f4845f',
  skyLow: '#e36414',
  sun: '#ffd97d',
  hillFar: '#a05a2c',
  hillNear: '#7a3f16',
  ground: '#8a5a2b',
  groundDark: '#6b4423',
  grass: '#c98a2e',
  cream: '#fff3d6',
  ink: '#3b1f0e',
  red: '#c1272d',
  gold: '#f2b134',
  leaf: '#d95d39',
};

// One stage definition per stop on the escape: farmyard -> barn -> kitchen.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    sub: 'Stage 1 of 3 — outrun the farmer',
    length: 3600,
    farmerPatrol: 1.7,
    farmerChase: 4.35,
    fallingKnives: false,
    knifeEveryFrames: 9999,
    ovenCount: 0,
    swingKnife: false,
    crates: 4,
    haystacks: 2,
    sky: ['#f9c784', '#f4845f', '#e36414'],
    wall: null,
    floor: '#8a5a2b',
  },
  {
    name: 'THE BARN',
    sub: 'Stage 2 of 3 — knives rain from the loft',
    length: 4200,
    farmerPatrol: 2.0,
    farmerChase: 4.8,
    fallingKnives: true,
    knifeEveryFrames: 150,
    ovenCount: 0,
    swingKnife: false,
    crates: 6,
    haystacks: 3,
    sky: ['#e8a04c', '#c96f2e', '#8a4b1d'],
    wall: '#5d3a1a',
    floor: '#6e4520',
  },
  {
    name: 'THE KITCHEN',
    sub: 'Stage 3 of 3 — past the oven, out the back door',
    length: 4800,
    farmerPatrol: 2.3,
    farmerChase: 5.0,
    fallingKnives: true,
    knifeEveryFrames: 105,
    ovenCount: 2,
    swingKnife: true,
    crates: 5,
    haystacks: 1,
    sky: ['#f2c14e', '#e07b39', '#a34a1f'],
    wall: '#7c4a21',
    floor: '#9c6b3f',
  },
];

// mulberry32 — small deterministic RNG so ?shot=&seed= scenes are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
