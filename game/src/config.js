// Gobble Dash — tuning and stage definitions.
// One job: every number the game balances on, in one place.
export const VIEW_W = 960;
export const VIEW_H = 600;
export const GROUND_Y = 508;
export const GRAVITY = 0.55;
export const WALK_SPEED = 3.8;
export const SPRINT_SPEED = 5.7;
export const JUMP_VELOCITY = -11.8;
export const MAX_LIVES = 3;
export const STAMINA_MAX = 180;
export const SPRINT_DRAIN = 0.45;
export const STAMINA_REGEN = 1.6;
export const JUMP_COST = 5;
// Dash: a burst of speed with i-frames, on a cooldown (distinct from sprint).
export const DASH_SPEED = 11;
export const DASH_ACTIVE_FRAMES = 12;
export const DASH_COOLDOWN_FRAMES = 120;
export const DASH_IFRAMES = 24;
// Gravy slide: a slippery speed boost — outruns every hunter, and the farm
// dog gives up the chase entirely while you slide (too slippery to catch).
export const GRAVY_SLIDE_FRAMES = 480;
export const GRAVY_SPEED_MUL = 1.35;
export const GRAVY_SCORE = 25;
// v6: the Chef is much harder to slip past even for a perfect sprint —
// he spots the turkey from 800 px out (was 520), so his greeting throw
// fires while the turkey is still ~800 px away and his chase throws keep
// coming while the turkey crosses his table: most visits now meet TWO
// cleavers (greeting + one chase throw) instead of sometimes just one.
// Honest limit (measured): the fastest dash-heavy crossing can still
// slip past on one throw — the turkey outruns the 800 px release range
// before the second wind-up releases. The fight stays fair: wind-up
// 60 frames, visible telegraph, throws still slow (6 px/frame) and
// aimed, chase 4.0 still slower than a sprint (5.7), and the chase
// still breaks at spot range + 120 once you pull clear.
export const CHEF_PATROL_SPEED = 1.6;
export const CHEF_CHASE_SPEED = 4.0;
export const CHEF_SPOT_RANGE = 800;
export const CHEF_CATCH_RANGE = 36;
// v11: PREDICTIVE (LEAD) AIM — the Chef aims at where the turkey WILL
// be: targetX = turkey.x + turkey.vx * (dist / bladeSpeed) * leadFactor,
// clamped to the level bounds, and the turkey's predicted HEIGHT at
// intercept (a jumping turkey has landed by then, so the blade flies at
// ground level instead of at the height the turkey happened to be at
// release, where it used to sail harmlessly over a landed turkey and
// even count as a free dodge). 0.7 is the starting value (tune 0.5–1.0
// if the first value is too weak or too deadly). Aim only: throw speed
// 6 px/f, blade life 300 frames, wind-up 60, interval 120, chase 4.0
// are all untouched — a chase blade still cannot catch a continuous
// sprinter (closing 0.3 px/f), so the lead threatens turkeys that
// jump at release or slow down mid-flight, not sprinters outright.
export const CHEF_LEAD_FACTOR = 0.7;
// v6 (step 2): the chase throw comes sooner — every 120 frames (was
// 150), so the second cleaver is in the air 180 frames after the
// greeting throw instead of 210. A dash-heavy turkey crosses the Chef's
// zone in ~200–300 frames, so at 150 the second throw only just missed
// the fastest crossings; at 120 it lands inside them. The fight stays
// fair: wind-up still 60 frames, throws still 6 px/frame and aimed,
// dodge windows unchanged — there are simply more of them to dodge.
// Measured: the throw average stayed 1.6/visit (same as range-only) —
// the 800 px release range, not the interval, is now the binding
// constraint; see v6-measure-v6.md §2.
export const CHEF_THROW_EVERY_FRAMES = 120;
export const CHEF_WINDUP_FRAMES = 60;
export const CHEF_THROW_SPEED = 6;
export const CHEF_DODGE_BONUS = 150;
// v9: a dodge is counted by INTENT — a jump or a dash while a cleaver
// is closing within this range marks the blade, and the dodge pays
// when that blade then passes the turkey's line without hitting. 200 px
// is ~33 frames of blade flight at 6 px/frame: the probe's reactions
// land at 118–157 px, a human's deliberate jump/dash lands inside it
// too, and a blade that never comes this close to a jumping/dashing
// turkey counts nothing. Difficulty is untouched: no new hazards, no
// stat changes — only what counts as a dodge.
// v10: the same 200 px is now the THREAT range for the survival rule —
// a cleaver that comes within it in ANY turkey state (jumping,
// dashing, hiding, invulnerable, grounded) and then passes or leaves
// play without hitting is a dodge. Intent is a subset of threat, so
// every v9 dodge still counts; the intent-free passes count too.
export const CHEF_DODGE_INTENT_RANGE = 200;
// v8: the Chef can be OUTWITTED. Dodge 2 cleavers in a single stage-4
// visit and he trips over his own feet: stunned ~100 frames (about
// 1.7 s at 60 fps — he stops moving and throwing entirely, his toque
// flies off, stars circle his head), a big banner, and +500. The stun
// only ever helps the turkey: no throws, no catch, while it lasts, and
// the counter resets every time the dining room is entered, so each
// visit is a fresh chance to outwit him. A third blade is still not
// chased — the payoff rewards the two dodges that already happen
// (v7: 2 dodges in 3 of 5 smart visits), it never punishes normal play.
export const CHEF_STUN_FRAMES = 100;
export const CHEF_OUTWITTED_BONUS = 500;
// v5: stage 4 is survivable on purpose — a longer grace at the dining-room
// gate (5 s) and longer i-frames after a hit there (4 s vs 3 s elsewhere),
// so one cleaver or plate does not end a good run.
export const STAGE4_GRACE_FRAMES = 300;
export const STAGE4_HIT_IFRAMES = 240;
// A hit now costs less of the run: longer i-frames after a hit, and a
// grace period after every stage transition (set in main.js via invuln).
export const HIT_IFRAMES = 180;
// Noise: sprinting, jumping, dashing and golden corn make sound; the farmer
// hears loud turkeys and comes to investigate even without line of sight.
export const NOISE_MAX = 100;
export const NOISE_HEARD = 60;
export const NOISE_ALARM = 100;
export const NOISE_SPRINT_PER_FRAME = 0.6;
export const NOISE_WALK_PER_FRAME = 0.08;
export const NOISE_JUMP = 6;
export const NOISE_DASH = 12;
export const NOISE_GOLDEN = 35;
export const NOISE_DECAY = 0.3;
// The farm dog: faster than the farmer, but it cannot enter haystacks and it
// will always abandon a chase for a thrown corn decoy.
export const DOG_PATROL_SPEED = 2.6;
export const DOG_CHASE_SPEED = 4.3;
export const DOG_SPOT_RANGE = 300;
export const DOG_CATCH_RANGE = 30;
export const DOG_SMELL_RANGE = 90;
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
export const STAGE_CLEAR_BONUS = 750;
export const FLAWLESS_STAGE_BONUS = 100;
export const ESCAPE_BONUS = 1000;
export const NEAR_MISS_BONUS = 40;
export const SPOT_RANGE = 380;
// v4: a chase ends sooner — 400 px of daylight instead of 520. The old
// number outlasted a full stamina bar (520 px at a 1.0 px/frame gap =
// 520 frames of sprint vs 360 frames of stamina), so a chase that started
// was a death sentence unless a haystack intervened. Now a clean sprint
// breaks a chase with stamina to spare.
export const CHASE_LOSE_RANGE = 400;
export const CATCH_RANGE = 30;
export const HIDE_HOLD_FRAMES = 6;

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
    length: 3200,
    farmerPatrol: 1.4,
    farmerChase: 3.9,
    fallingKnives: false,
    knifeEveryFrames: 9999,
    fallingPlates: false,
    plateEveryFrames: 9999,
    ovenCount: 0,
    swingKnife: false,
    chef: false,
    dog: true,
    crates: 4,
    haystacks: 3,
    sky: ['#f9c784', '#f4845f', '#e36414'],
    wall: null,
    floor: '#8a5a2b',
  },
  {
    name: 'THE BARN',
    sub: 'Stage 2 of 4 — knives rain from the loft',
    length: 3800,
    farmerPatrol: 1.7,
    farmerChase: 4.2,
    fallingKnives: true,
    knifeEveryFrames: 170,
    fallingPlates: false,
    plateEveryFrames: 9999,
    ovenCount: 0,
    swingKnife: false,
    chef: false,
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
    length: 4400,
    farmerPatrol: 2.0,
    farmerChase: 4.2,
    fallingKnives: true,
    knifeEveryFrames: 170,
    fallingPlates: false,
    plateEveryFrames: 9999,
    ovenCount: 2,
    swingKnife: true,
    chef: false,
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
    length: 4400,
    farmerPatrol: 2.2,
    farmerChase: 4.3,
    fallingKnives: false,
    knifeEveryFrames: 9999,
    fallingPlates: true,
    plateEveryFrames: 170,
    ovenCount: 0,
    swingKnife: true,
    chef: true,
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
