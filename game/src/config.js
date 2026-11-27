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
export const STAMINA_MAX = 140;
export const SPRINT_DRAIN = 0.7;
export const STAMINA_REGEN = 0.85;
export const JUMP_COST = 8;
// Dash: a burst of speed with i-frames, on a cooldown (distinct from sprint).
export const DASH_SPEED = 11;
export const DASH_ACTIVE_FRAMES = 12;
export const DASH_COOLDOWN_FRAMES = 150;
export const DASH_IFRAMES = 18;
// Noise: sprinting, jumping, dashing and golden corn make sound; the farmer
// hears loud turkeys and comes to investigate even without line of sight.
export const NOISE_MAX = 100;
export const NOISE_HEARD = 60;
export const NOISE_ALARM = 100;
export const NOISE_SPRINT_PER_FRAME = 0.9;
export const NOISE_WALK_PER_FRAME = 0.08;
export const NOISE_JUMP = 6;
export const NOISE_DASH = 12;
export const NOISE_GOLDEN = 35;
export const NOISE_DECAY = 0.3;
// The farm dog: faster than the farmer, but it cannot enter haystacks and it
// will always abandon a chase for a thrown corn decoy.
export const DOG_PATROL_SPEED = 2.6;
export const DOG_CHASE_SPEED = 4.8;
export const DOG_SPOT_RANGE = 340;
export const DOG_CATCH_RANGE = 34;
export const DOG_SMELL_RANGE = 120;
export const GOLDEN_CORN_SCORE = 50;
export const DECOY_START = 3;
export const DECOY_MAX = 5;

// Difficulty select on the title screen (1 / 2 / 3 or click).
export const DIFFICULTIES = {
  farmhand: {
    label: 'FARMHAND', lives: 4, farmerMul: 0.85, knifeMul: 1.3,
    desc: 'A gentle stroll — slower farmer, kinder knives',
  },
  farmer: {
    label: 'FARMER', lives: 3, farmerMul: 1.0, knifeMul: 1.0,
    desc: 'The classic escape — as the farmer intended',
  },
  thanksgiving: {
    label: 'THANKSGIVING DAY', lives: 2, farmerMul: 1.18, knifeMul: 0.8,
    desc: 'Dinner is TODAY — fast farmer, raining knives',
  },
};
export const DIFFICULTY_ORDER = ['farmhand', 'farmer', 'thanksgiving'];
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

// One stage definition per stop on the escape: farmyard -> barn -> kitchen
// -> dining room (the Thanksgiving table itself, then out the window).
export const STAGES = [
  {
    name: 'THE FARMYARD',
    sub: 'Stage 1 of 4 — outrun the farmer',
    length: 3600,
    farmerPatrol: 1.7,
    farmerChase: 4.35,
    fallingKnives: false,
    knifeEveryFrames: 9999,
    fallingPlates: false,
    plateEveryFrames: 9999,
    ovenCount: 0,
    swingKnife: false,
    dog: true,
    crates: 4,
    haystacks: 2,
    sky: ['#f9c784', '#f4845f', '#e36414'],
    wall: null,
    floor: '#8a5a2b',
  },
  {
    name: 'THE BARN',
    sub: 'Stage 2 of 4 — knives rain from the loft',
    length: 4200,
    farmerPatrol: 2.0,
    farmerChase: 4.8,
    fallingKnives: true,
    knifeEveryFrames: 150,
    fallingPlates: false,
    plateEveryFrames: 9999,
    ovenCount: 0,
    swingKnife: false,
    dog: true,
    crates: 6,
    haystacks: 3,
    sky: ['#e8a04c', '#c96f2e', '#8a4b1d'],
    wall: '#5d3a1a',
    floor: '#6e4520',
  },
  {
    name: 'THE KITCHEN',
    sub: 'Stage 3 of 4 — past the oven, out the back door',
    length: 4800,
    farmerPatrol: 2.3,
    farmerChase: 5.0,
    fallingKnives: true,
    knifeEveryFrames: 105,
    fallingPlates: false,
    plateEveryFrames: 9999,
    ovenCount: 2,
    swingKnife: true,
    dog: false,
    crates: 5,
    haystacks: 1,
    sky: ['#f2c14e', '#e07b39', '#a34a1f'],
    wall: '#7c4a21',
    floor: '#9c6b3f',
  },
  {
    name: 'THE DINING ROOM',
    sub: 'Stage 4 of 4 — the table is set. YOU are the main course. RUN!',
    length: 4800,
    farmerPatrol: 2.5,
    farmerChase: 5.2,
    fallingKnives: false,
    knifeEveryFrames: 9999,
    fallingPlates: true,
    plateEveryFrames: 120,
    ovenCount: 0,
    swingKnife: true,
    dog: true,
    crates: 5,
    haystacks: 1,
    sky: ['#f7d774', '#e0913f', '#8a3b1d'],
    wall: '#6e3b1c',
    floor: '#7c4a21',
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
