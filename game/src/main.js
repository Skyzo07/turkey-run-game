// Gobble Dash — the loop and the state machine: title -> play -> end.
// One job: own the game state, run the frame, and wire every module together.
import {
  CATCH_RANGE,
  CHEF_DODGE_BONUS,
  CHEF_OUTWITTED_BONUS,
  COMBO_BONUS,
  COMBO_BONUS_EVERY,
  COMBO_WINDOW_FRAMES,
  CORN_SCORE,
  DECOY_START,
  DIFFICULTIES,
  DOG_CHASE_SPEED,
  ESCAPE_BONUS,
  FLAWLESS_STAGE_BONUS,
  GOLDEN_CORN_SCORE,
  GRAVY_SCORE,
  GRAVY_SLIDE_FRAMES,
  GROUND_Y,
  HIT_IFRAMES,
  NEAR_MISS_BONUS,
  NOISE_DASH,
  NOISE_GOLDEN,
  NOISE_JUMP,
  NOISE_SPRINT_PER_FRAME,
  NOISE_WALK_PER_FRAME,
  STAGE4_GRACE_FRAMES,
  STAGE4_HIT_IFRAMES,
  STAGES,
  STAGE_CLEAR_BONUS,
  VIEW_H,
  VIEW_W,
} from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Dog } from './dog.js';
import { Chef } from './chef.js';
import { Dash } from './dash.js';
import { NoiseMeter } from './noise.js';
import { Pickups } from './pickups.js';
import { Hazards } from './hazards.js';
import { buildStage } from './levels.js';
import { Particles } from './particles.js';
import {
  drawEndScreen,
  drawScene,
  drawTitleScreen,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '20261127', 10) || 20261127;
const shot = params.get('shot') || '';

export const sounds = new SoundBank();
export const input = new Input(canvas);
export const turkey = new Turkey();
export const farmer = new Farmer();
export const dog = new Dog();
export const chef = new Chef();
export const dash = new Dash();
export const noise = new NoiseMeter();
export const pickups = new Pickups();
export const hazards = new Hazards();
export const particles = new Particles();

export const G = {
  mode: 'title', // title | play | end
  result: null, // 'escaped' | 'caught'
  stageIndex: 0,
  level: buildStage(0, seed),
  score: 0,
  lives: DIFFICULTIES.farmer.lives,
  distance: 0,
  distanceTotal: 0,
  cornEaten: 0,
  golden: 0,
  combo: 0,
  comboTimer: 0,
  bestCombo: 0,
  stagesCleared: 0,
  best: 0,
  camX: 0,
  time: 0,
  lastNearMiss: -999,
  banner: null,
  frozen: false,
  paused: false,
  flash: 0,
  slowmo: 0,
  noVignette: false,
  difficulty: 'farmer',
  difficultyButtons: null,
  night: 1,
  scoreMult: 1,
  startButton: null,
  restartButton: null,
  turkey,
  farmer,
  dog,
  chef,
  dash,
  noise,
  pickups,
  hazards,
  particles,
};

function setBanner(text, sub, color) {
  G.banner = { text, sub: sub || '', color: color || '#ffd97d', t: 150 };
}

function loadStage(index) {
  G.stageIndex = index;
  G.level = buildStage(index, seed);
  const cfg = STAGES[index];
  // Difficulty + night scaling, kept off the shared STAGES table so a fresh
  // run always starts from the same numbers.
  const diff = DIFFICULTIES[G.difficulty];
  const nightChaseMul = 1 + 0.06 * (G.night - 1);
  const nightKnifeMul = Math.pow(0.92, G.night - 1);
  G.level.scaled = {
    ...cfg,
    farmerPatrol: cfg.farmerPatrol * diff.farmerMul,
    farmerChase: cfg.farmerChase * diff.farmerMul * nightChaseMul,
    knifeEveryFrames: Math.max(45, Math.round(cfg.knifeEveryFrames * diff.knifeMul * nightKnifeMul)),
    plateEveryFrames: Math.max(50, Math.round(cfg.plateEveryFrames * diff.knifeMul * nightKnifeMul)),
  };
  turkey.reset(120, GROUND_Y);
  farmer.reset(720 + index * 80, G.level.scaled);
  dog.active = !!cfg.dog;
  dog.reset(G.level.length * 0.55);
  dog.chaseSpeed = DOG_CHASE_SPEED * diff.farmerMul * nightChaseMul;
  chef.active = !!cfg.chef;
  chef.reset(G.level.length * 0.62, diff.farmerMul * nightChaseMul);
  G.chefDodgesSeen = 0;
  dash.reset();
  noise.reset();
  pickups.reset(G.level);
  hazards.reset(G.level.scaled, G.level, () => Math.random());
  G.camX = 0;
  // v3: the combo PERSISTS across a stage clear — a good run keeps paying.
  // Only a hit, a timeout or a fresh game resets it (see startGame/loseLife).
  // Stage-transition grace: 3 s of i-frames so the new stage never
  // kills you the instant you arrive. v5: the dining room gets 5 s —
  // the Chef is already winding up when you walk in, and the breather
  // corn at the gate is there to grab while the grace runs.
  turkey.invuln = index === 3 ? STAGE4_GRACE_FRAMES : 180;
  G.stageCornStart = G.cornEaten;
  G.stageDistStart = G.distance;
  G.stageDeaths = 0;
  particles.spawnLeaves(0, -10, 12);
  if (index === 3) {
    // The Chef gets his own introduction — you meet the boss before he
    // starts throwing, not mid-throw.
    setBanner('THE DINING ROOM', 'Stage 4 of 4 — THE CHEF! Dodge his cleavers, reach the window!', '#ffd97d');
  } else {
    setBanner(cfg.name, cfg.sub, '#ffd97d');
  }
  sounds.startMusic(index);
}

export function startGame() {
  sounds.ensure();
  G.score = 0;
  G.lives = DIFFICULTIES[G.difficulty].lives;
  G.distance = 0;
  G.distanceTotal = 0;
  G.cornEaten = 0;
  G.golden = 0;
  G.combo = 0;
  G.bestCombo = 0;
  G.stagesCleared = 0;
  G.result = null;
  G.paused = false;
  G.flash = 0;
  G.slowmo = 0;
  G.scoreMult = 1 + 0.5 * (G.night - 1);
  pickups.decoyCount = DECOY_START;
  G.mode = 'play';
  loadStage(0);
  if (G.night > 1) {
    setBanner(`NIGHT ${G.night} — THANKSGIVING EVE`, `Harder farmer, faster knives, score x${G.scoreMult.toFixed(1)}`, '#ff8a7a');
  }
  sounds.gobble();
}

// After an escape: run it back, harder, for a bigger score.
export function startNight(n) {
  G.night = n;
  startGame();
}

function endGame(result) {
  G.result = result;
  G.mode = 'end';
  G.endAt = G.time;
  G.endAtMs = Date.now();
  sounds.stopMusic();
  if (result === 'escaped') {
    G.score += Math.round(ESCAPE_BONUS * G.scoreMult);
    sounds.fanfare();
  } else {
    sounds.sting();
  }
  if (G.score > G.best) G.best = G.score;
  particles.spawnFeathers(turkey.x, turkey.y, result === 'escaped' ? 40 : 24);
}

function loseLife(sourceX) {
  // A feather shield absorbs exactly one hit, then shatters.
  if (turkey.shield) {
    turkey.shield = false;
    turkey.invuln = 90;
    turkey.vy = -7;
    turkey.onGround = false;
    particles.spawnFeathers(turkey.x, turkey.y, 18);
    particles.addShake(8);
    sounds.shieldBreak();
    setBanner('SHIELD!', 'The feather shield took that hit', '#7fd8ff');
    return;
  }
  if (turkey.invuln > 0) return;
  G.lives -= 1;
  G.combo = 0;
  G.stageDeaths = (G.stageDeaths || 0) + 1;
  // v5: a hit in the dining room costs 4 s of i-frames instead of 3 —
  // one cleaver or plate should not end a good run in the finale.
  turkey.invuln = G.stageIndex === 3 ? STAGE4_HIT_IFRAMES : HIT_IFRAMES;
  turkey.vy = -9;
  turkey.vx = sourceX !== undefined ? Math.sign(turkey.x - sourceX) * 6 : -6;
  turkey.onGround = false;
  particles.spawnFeathers(turkey.x, turkey.y, 26);
  particles.addShake(12);
  sounds.thud();
  if (G.lives <= 0) {
    endGame('caught');
  } else {
    // Last life: a feather shield appears — one more chance, on the house.
    if (G.lives === 1 && !turkey.shield) {
      turkey.shield = true;
      setBanner('LAST LIFE — SHIELD!', 'A feather shield appears. Make it count!', '#7fd8ff');
    } else {
      setBanner('OUCH!', 'A life lost — shake it off and run!', '#ff8a7a');
    }
  }
}

function collectCorn(c) {
  c.taken = true;
  G.cornEaten += 1;
  G.combo += 1;
  G.comboTimer = COMBO_WINDOW_FRAMES;
  if (G.combo > G.bestCombo) G.bestCombo = G.combo;
  let pts = CORN_SCORE;
  if (G.combo % COMBO_BONUS_EVERY === 0) {
    pts += COMBO_BONUS;
    setBanner(`COMBO x${G.combo}!`, `+${COMBO_BONUS} bonus corn`, '#f2b134');
  }
  G.score += Math.round(pts * G.scoreMult);
  particles.spawnSparkle(c.x, c.y, 8);
  sounds.pickup(G.combo);
}

// Golden corn: five times the score — and a gobble loud enough to be heard.
function collectGolden(c) {
  c.taken = true;
  G.golden += 1;
  G.cornEaten += 1;
  G.combo += 1;
  G.comboTimer = COMBO_WINDOW_FRAMES;
  if (G.combo > G.bestCombo) G.bestCombo = G.combo;
  G.score += Math.round(GOLDEN_CORN_SCORE * G.scoreMult);
  noise.add(NOISE_GOLDEN);
  particles.spawnSparkle(c.x, c.y, 16);
  sounds.golden();
  setBanner('GOLDEN CORN! +50', 'That gobble was LOUD — he heard it!', '#ffd700');
}

// Feather shield: one free hit, carried until it shatters.
function collectShield(s) {
  s.taken = true;
  turkey.shield = true;
  particles.spawnSparkle(s.x, s.y, 12);
  sounds.pickup(8);
  setBanner('FEATHER SHIELD!', 'One hit, on the house', '#7fd8ff');
}

// Gravy slide (power-up #5): 8 seconds of slippery speed — faster than
// any hunter, and the dog gives up the chase while you slide.
function collectGravy(g) {
  g.taken = true;
  turkey.slideT = GRAVY_SLIDE_FRAMES;
  G.score += Math.round(GRAVY_SCORE * G.scoreMult);
  particles.spawnSparkle(g.x, g.y, 14);
  sounds.gravy();
  setBanner('GRAVY SLIDE!', 'Too slippery to catch — 8 seconds of speed!', '#f2b134');
}

function updatePlay() {
  // Dash first: it owns the turkey's velocity while the burst lasts.
  if (dash.update(input, turkey, particles, sounds) === 'dashed') {
    noise.add(NOISE_DASH);
  }

  const jumped = turkey.update(input, G.level);
  if (jumped) {
    sounds.jump();
    noise.add(NOISE_JUMP);
    particles.spawnDust(turkey.x, turkey.feetY, 4);
  }

  // Noise: sprinting is loud, walking is quiet, standing still is silent.
  if (turkey.sprinting) noise.add(NOISE_SPRINT_PER_FRAME);
  else if (turkey.moving) noise.add(NOISE_WALK_PER_FRAME);
  const noiseEvent = noise.update();
  if (noiseEvent === 'heard') {
    farmer.hear(turkey, false);
    setBanner('HE HEARD YOU!', 'Too loud — the farmer is coming to look', '#ff8a7a');
  } else if (noiseEvent === 'alarm') {
    farmer.hear(turkey, true);
    sounds.alarm();
    setBanner('TOO LOUD!', 'The farmer knows exactly where you are!', '#ff5a3c');
  }

  // Decoy: toss a corn kernel — the dog cannot resist it.
  if (input.decoyPressed() && pickups.throwDecoy(turkey)) {
    sounds.tone(500, 0.08, 'sine', 0.1, 300);
  }
  pickups.update();

  // Camera follows the turkey.
  const targetCam = Math.max(
    0,
    Math.min(G.level.length - VIEW_W, turkey.x - VIEW_W * 0.38),
  );
  G.camX += (targetCam - G.camX) * 0.12;

  // Corn pickups.
  for (const c of G.level.corns) {
    if (c.taken) continue;
    const dx = turkey.x - c.x;
    const dy = turkey.y - c.y;
    if (Math.abs(dx) < 34 && Math.abs(dy) < 40) collectCorn(c);
  }

  // Golden corn + feather shields + gravy slides.
  for (const c of G.level.golden) {
    if (c.taken) continue;
    if (Math.abs(turkey.x - c.x) < 36 && Math.abs(turkey.y - c.y) < 44) collectGolden(c);
  }
  for (const s of G.level.shields) {
    if (s.taken) continue;
    if (Math.abs(turkey.x - s.x) < 36 && Math.abs(turkey.y - s.y) < 44) collectShield(s);
  }
  for (const gv of G.level.gravy) {
    if (gv.taken) continue;
    if (Math.abs(turkey.x - gv.x) < 36 && Math.abs(turkey.y - gv.y) < 44) collectGravy(gv);
  }
  // Gravy trail: slippery drips behind a sliding turkey.
  if (turkey.sliding && G.time % 6 === 0) {
    particles.spawnDust(turkey.x - turkey.facing * 20, turkey.feetY, 1);
  }

  // Combo decay.
  if (G.comboTimer > 0) {
    G.comboTimer -= 1;
    if (G.comboTimer === 0) G.combo = 0;
  }

  // Distance + score trickle from running right.
  const dist = Math.max(0, Math.floor((turkey.x - 120) / 50));
  if (dist > G.distance) {
    G.score += Math.round((dist - G.distance) * G.scoreMult);
    G.distance = dist;
  }

  // Farmer brain.
  const event = farmer.update(turkey, G.level, G.level.scaled);
  if (event === 'spotted') {
    sounds.alarm();
    particles.addShake(4);
    setBanner('SPOTTED!', 'The farmer is on to you — SPRINT!', '#ff8a7a');
  } else if (event === 'caught') {
    loseLife(farmer.x);
    if (G.mode !== 'end') {
      // Knocked back but alive: the farmer resets to patrol a little behind.
      farmer.state = 'patrol';
      farmer.homeX = Math.max(60, turkey.x - 320);
      farmer.x = farmer.homeX;
    }
  }

  // The farm dog: faster than the farmer, but bribable with corn — and it
  // gives up entirely on a turkey sliding past on gravy (too slippery).
  const dogEvent = dog.update(turkey, G.level, pickups.decoys);
  if (turkey.sliding && dog.state === 'chase') {
    dog.state = 'patrol';
    dog.homeX = dog.x;
    setBanner('TOO SLIPPERY!', 'The dog gives up — gravy beats teeth', '#f2b134');
  }
  if (dogEvent === 'bark') {
    sounds.bark();
    setBanner('WOOF!', 'The dog has your scent — run or throw a decoy (C)!', '#f2b134');
  } else if (dogEvent === 'distracted') {
    setBanner('THE DOG TOOK THE BAIT!', 'Corn beats turkey, every time', '#7bc96f');
  } else if (dogEvent === 'caught') {
    loseLife(dog.x);
    if (G.mode !== 'end') {
      dog.state = 'patrol';
      dog.homeX = Math.max(60, turkey.x - 320);
      dog.x = dog.homeX;
    }
  }

  // THE CHEF (stage 4 boss): dodge his hurled cleavers, outrun his chase.
  const chefEvent = chef.update(turkey, G.level);
  if (chefEvent === 'windup') {
    sounds.chefWindup();
    setBanner('THE CHEF WINDS UP!', 'A cleaver is coming — JUMP or DASH!', '#ff5a3c');
  } else if (chefEvent === 'throw') {
    sounds.chefThrow();
  } else if (chefEvent === 'caught') {
    loseLife(chef.x);
    if (G.mode !== 'end') {
      chef.state = 'patrol';
      chef.homeX = Math.max(60, turkey.x - 320);
      chef.x = chef.homeX;
    }
  } else if (chefEvent === 'hit') {
    loseLife(turkey.x + 40);
  }

  // v5: every cleaver dodged pays +150 — surviving the Chef is a score
  // event now, not just a near-death experience. The Chef counts dodges;
  // the award fires here whenever his counter moves.
  if (chef.dodges > (G.chefDodgesSeen || 0)) {
    const n = chef.dodges - (G.chefDodgesSeen || 0);
    G.chefDodgesSeen = chef.dodges;
    G.score += Math.round(CHEF_DODGE_BONUS * n * G.scoreMult);
    setBanner(`CHEF DODGED! +${CHEF_DODGE_BONUS * n}`, 'That cleaver missed — the Chef is furious!', '#7fd8ff');
    // v8: CHEF OUTWITTED! Two dodged cleavers in one stage-4 visit and
    // the Chef trips over his own feet — stunned ~1.7 s, toque in the
    // air, +500, once per visit. The stun only ever helps the turkey
    // (no throws, no catch while it lasts), and the counter resets with
    // the visit (chef.dodges resets in loadStage), so a fresh visit is
    // a fresh chance to outwit him. This replaces the dodge banner in
    // the same frame: the outwit IS the headline.
    if (chef.dodges >= 2 && chef.trip()) {
      G.score += Math.round(CHEF_OUTWITTED_BONUS * G.scoreMult);
      G.chefOutwittedTotal = (G.chefOutwittedTotal || 0) + 1;
      particles.spawnToque(chef.x, chef.y - 60);
      particles.spawnSparkle(chef.x, chef.y - 40, 16);
      particles.spawnFeathers(chef.x, chef.y - 30, 10);
      sounds.gobble();
      setBanner(`CHEF OUTWITTED! +${CHEF_OUTWITTED_BONUS}`, 'Two cleavers dodged — he tripped over his own feet!', '#7bc96f');
    }
  }

  // Hazards: oven + knives + plates.
  if (hazards.update(turkey, G.level.scaled, G.camX, Math.random)) {
    loseLife(turkey.x + 40);
  }

  // Near miss: the farmer brushes past without grabbing you — risk pays.
  // Comic timing: his hat flies off, the world slows for a beat, white flash.
  const fdist = Math.abs(farmer.x - turkey.x);
  if (
    farmer.state === 'chase' &&
    fdist > CATCH_RANGE &&
    fdist < 78 &&
    turkey.invuln <= 0 &&
    G.time - G.lastNearMiss > 180
  ) {
    G.lastNearMiss = G.time;
    G.score += Math.round(NEAR_MISS_BONUS * G.scoreMult);
    G.slowmo = 36;
    G.flash = 12;
    farmer.hatOff = 120;
    particles.spawnHat(farmer.x, farmer.y - 50);
    particles.spawnSparkle(turkey.x, turkey.y - 20, 10);
    setBanner('CLOSE ONE!', `+${NEAR_MISS_BONUS} — that was nearly dinner`, '#f2b134');
    sounds.gobble();
  }

  // Hiding feedback.
  if (turkey.hidden && farmer.state === 'chase') {
    sounds.hide();
  }

  // Reached the gate: next stage, or freedom. The banner breaks the
  // score down so every stage feels like it paid: corn + distance + bonus,
  // plus a flawless bonus for clearing without losing a life.
  if (turkey.x >= G.level.gateX - 20 && turkey.onGround) {
    G.stagesCleared += 1;
    const cornPts = (G.cornEaten - (G.stageCornStart || 0)) * CORN_SCORE;
    const distPts = G.distance - (G.stageDistStart || 0);
    const flawless = (G.stageDeaths || 0) === 0 ? FLAWLESS_STAGE_BONUS : 0;
    const clearPts = Math.round((STAGE_CLEAR_BONUS + flawless) * G.scoreMult);
    G.score += clearPts;
    G.distanceTotal += G.distance;
    pickups.earnDecoy();
    if (G.stageIndex >= STAGES.length - 1) {
      endGame('escaped');
    } else {
      sounds.jingle();
      particles.spawnFeathers(turkey.x, turkey.y, 30);
      const clearedStage = STAGES[G.stageIndex].name;
      loadStage(G.stageIndex + 1);
      setBanner(
        `STAGE CLEAR! +${clearPts}`,
        `${clearedStage} — corn +${cornPts} · run +${distPts} · bonus +${STAGE_CLEAR_BONUS}${flawless ? ' · FLAWLESS +100' : ''}`,
        '#7bc96f',
      );
    }
  }

  // Ambient leaves drifting past.
  if (G.time % 240 === 0) particles.spawnLeaves(G.camX, -10, 3);
}

function updateTitle() {
  // Difficulty select: 1 / 2 / 3 keys, or click a difficulty button.
  const diffKey = input.difficultyPressed();
  if (diffKey >= 0) {
    G.difficulty = ['farmhand', 'farmer', 'thanksgiving'][diffKey];
    sounds.ensure();
    sounds.pickup(2);
  }
  if (input.clicked && G.difficultyButtons) {
    for (const b of G.difficultyButtons) {
      if (
        input.mouseX >= b.x && input.mouseX <= b.x + b.w &&
        input.mouseY >= b.y && input.mouseY <= b.y + b.h
      ) {
        G.difficulty = b.key;
        sounds.ensure();
        sounds.pickup(2);
      }
    }
  }
  if (input.confirmPressed()) {
    G.night = 1;
    startGame();
    return;
  }
  if (input.clicked && G.startButton) {
    const b = G.startButton;
    if (
      input.mouseX >= b.x && input.mouseX <= b.x + b.w &&
      input.mouseY >= b.y && input.mouseY <= b.y + b.h
    ) {
      G.night = 1;
      startGame();
    }
  }
}

function updateEnd() {
  // Small real-time guard so a key still held from the run cannot instantly
  // restart the moment the end screen appears.
  if (Date.now() - (G.endAtMs || 0) <= 400) return;
  // N after an escape: Thanksgiving Eve — the next, harder night.
  if (G.result === 'escaped' && input.nextNightPressed()) {
    startNight(G.night + 1);
    return;
  }
  if (input.confirmPressed()) {
    G.night = 1;
    startGame();
    return;
  }
  if (input.clicked && G.restartButton) {
    const b = G.restartButton;
    if (
      input.mouseX >= b.x && input.mouseX <= b.x + b.w &&
      input.mouseY >= b.y && input.mouseY <= b.y + b.h
    ) {
      G.night = 1;
      startGame();
    }
  }
}

function frame() {
  requestAnimationFrame(frame);
  if (G.frozen) {
    // Screenshot states: render the composed frame, never advance it.
    drawFrame();
    input.endFrame();
    return;
  }
  G.time += 1;
  if (G.banner && G.banner.t > 0) G.banner.t -= 1;
  if (G.flash > 0) G.flash -= 1;
  if (input.mutePressed()) sounds.toggleMute();
  sounds.ensure();

  if (G.mode === 'title') updateTitle();
  else if (G.mode === 'play') {
    // Pause: P / Esc freezes the run (music stops; overlay shows the how-to).
    if (input.pausePressed()) {
      G.paused = !G.paused;
      if (G.paused) sounds.stopMusic();
      else sounds.startMusic(G.stageIndex);
    }
    if (!G.paused) {
      // Near-miss slow-mo: the world runs at half speed for a beat.
      if (G.slowmo > 0) {
        G.slowmo -= 1;
        if (G.slowmo % 2 === 1) updatePlay();
      } else {
        updatePlay();
      }
    }
  } else if (G.mode === 'end') updateEnd();

  if (!G.paused) particles.update();
  drawFrame();
  input.endFrame();
}

function drawFrame() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (G.mode === 'title') drawTitleScreen(ctx, G);
  else if (G.mode === 'end') drawEndScreen(ctx, G);
  else drawScene(ctx, G);
}

// --- deterministic screenshot states: ?shot=title|play|kitchen|end&seed=N ---
function applyShot() {
  if (!shot) return;
  G.frozen = true;
  if (shot === 'title') {
    G.mode = 'title';
    G.time = 40;
  } else if (shot === 'play') {
    startGame();
    G.mode = 'play';
    turkey.x = 520;
    turkey.y = GROUND_Y - 26 - 70;
    turkey.vy = -4;
    turkey.onGround = false;
    turkey.facing = 1;
    turkey.animT = 12;
    turkey.stamina = 72;
    farmer.x = 330;
    farmer.y = GROUND_Y - 42;
    farmer.state = 'chase';
    farmer.dir = 1;
    farmer.exclaimT = 50;
    farmer.animT = 20;
    dog.active = true;
    dog.x = 700;
    dog.y = GROUND_Y - 26;
    dog.state = 'chase';
    dog.dir = -1;
    dog.animT = 16;
    dog.barkT = 40;
    G.camX = 60;
    G.score = 120;
    G.distance = 86;
    G.combo = 4;
    G.time = 40;
    G.banner = null;
    G.noVignette = true;
    // Frozen shots compose without the spawn-protection blink.
    turkey.invuln = 0;
    // A gravy boat on the running line, ready to grab.
    if (G.level.gravy[0]) { G.level.gravy[0].x = 640; G.level.gravy[0].y = GROUND_Y - 66; }
    particles.spawnFeathers(520, 380, 6);
    particles.spawnDust(500, GROUND_Y, 5);
  } else if (shot === 'kitchen') {
    startGame();
    loadStage(2);
    G.mode = 'play';
    turkey.x = 640;
    turkey.y = GROUND_Y - 26 - 60;
    turkey.vy = -3;
    turkey.onGround = false;
    turkey.facing = 1;
    turkey.animT = 14;
    turkey.stamina = 55;
    farmer.x = 430;
    farmer.y = GROUND_Y - 42;
    farmer.state = 'chase';
    farmer.dir = 1;
    farmer.exclaimT = 50;
    farmer.animT = 24;
    G.camX = 180;
    G.score = 450;
    G.distance = 312;
    G.combo = 6;
    G.time = 40;
    G.banner = null;
    G.noVignette = true;
    turkey.invuln = 0;
    // Compose the kitchen dangers into frame, clear of any banner text:
    // the glowing oven big on the right, the swinging knife low mid-swing.
    if (G.hazards.ovens[0]) G.hazards.ovens[0].x = 700;
    if (G.hazards.ovens[1]) G.hazards.ovens[1].x = 1150;
    if (G.hazards.swing) {
      G.hazards.swing.pivotX = 560;
      G.hazards.swing.angle = 0.7;
      G.hazards.swing.bladeX = 560 + Math.sin(0.7) * 210;
      G.hazards.swing.bladeY = 64 + Math.cos(0.7) * 210;
    }
    G.hazards.falling.push({ x: 880, y: 120, vy: 2, warn: 0, stuck: 0 });
    // A gravy boat by the oven — slide straight across while it is cool.
    if (G.level.gravy[0]) { G.level.gravy[0].x = 820; G.level.gravy[0].y = GROUND_Y - 66; }
    particles.spawnSparkle(700, 380, 8);
  } else if (shot === 'dining') {
    startGame();
    loadStage(3);
    G.mode = 'play';
    turkey.x = 560;
    turkey.y = GROUND_Y - 26 - 70;
    turkey.vy = -4;
    turkey.onGround = false;
    turkey.facing = 1;
    turkey.animT = 14;
    turkey.stamina = 60;
    turkey.shield = true;
    farmer.x = 380;
    farmer.y = GROUND_Y - 42;
    farmer.state = 'chase';
    farmer.dir = 1;
    farmer.exclaimT = 50;
    farmer.animT = 24;
    dog.active = true;
    dog.x = 760;
    dog.y = GROUND_Y - 26;
    dog.state = 'chase';
    dog.dir = -1;
    dog.animT = 18;
    dog.barkT = 40;
    G.camX = 120;
    G.score = 980;
    G.distance = 640;
    G.combo = 8;
    G.time = 40;
    G.banner = null;
    G.noVignette = true;
    turkey.invuln = 0;
    // v8: THE CHEF, OUTWITTED — tripped over his own feet after two
    // dodged cleavers: dazed on the floor, toque in the air, stars
    // circling, the +500 banner up. The finale's money shot is now the
    // boss-beaten moment, not just the wind-up.
    chef.active = true;
    chef.x = 700;
    chef.y = GROUND_Y - 52;
    chef.state = 'stunned';
    chef.stunT = 80;
    chef.outwitted = true;
    chef.outwittedCount = 1;
    chef.exclaimT = 0;
    chef.dir = -1;
    chef.knives.push({ x: 600, y: 360, vx: -7, rot: 0.5, vr: 0.35, life: 200 });
    if (G.level.gravy[0]) { G.level.gravy[0].x = 620; G.level.gravy[0].y = GROUND_Y - 66; }
    // The finale composed: chandelier blade swinging low, plates falling,
    // a golden corn on the table's edge, the open window ahead.
    if (G.hazards.swing) {
      G.hazards.swing.pivotX = 480;
      G.hazards.swing.angle = 0.6;
      G.hazards.swing.bladeX = 480 + Math.sin(0.6) * 250;
      G.hazards.swing.bladeY = 64 + Math.cos(0.6) * 250;
    }
    G.hazards.plates.push({ x: 700, y: 100, vy: 2, rot: 0.4, vr: 0.12, warn: 0, stuck: 0 });
    G.hazards.plates.push({ x: 300, y: 60, vy: 1, rot: -0.3, vr: 0.12, warn: 0, stuck: 0 });
    particles.spawnSparkle(620, 380, 8);
    // v8: the outwit moment, frozen mid-beat — toque tumbling off the
    // dazed Chef, banner up.
    particles.spawnToque(chef.x + 46, chef.y - 90);
    particles.spawnSparkle(chef.x, chef.y - 60, 10);
    setBanner('CHEF OUTWITTED! +500', 'Two cleavers dodged — he tripped over his own feet!', '#7bc96f');
  } else if (shot === 'end') {
    startGame();
    loadStage(3);
    G.score = 1250;
    G.distance = 420;
    G.distanceTotal = 1240;
    G.cornEaten = 38;
    G.bestCombo = 9;
    G.stagesCleared = 4;
    G.best = 1250;
    G.time = 40;
    endGame('escaped');
    G.endAt = 0;
  }
  drawFrame();
}

// Small debug handle for headless play-testing (no cheats, just state).
window.GOBBLE = {
  state() {
    return {
      mode: G.mode,
      result: G.result,
      stage: G.stageIndex + 1,
      stageCount: STAGES.length,
      score: G.score,
      lives: G.lives,
      distance: G.distance,
      combo: G.combo,
      farmerState: farmer.state,
      farmerX: Math.round(farmer.x),
      dogState: dog.active ? dog.state : 'absent',
      dogX: Math.round(dog.x),
      chefState: chef.active ? chef.state : 'absent',
      chefX: Math.round(chef.x),
      chefThrows: chef.throws,
      chefDodges: chef.dodges,
      chefOutwitted: chef.outwittedCount,
      chefStunned: chef.state === 'stunned',
      sliding: turkey.sliding,
      slideT: turkey.slideT,
      gravyLeft: G.level.gravy ? G.level.gravy.filter((g) => !g.taken).length : 0,
      powerups: ['dash', 'decoy', 'golden corn', 'feather shield', 'gravy slide'],
      turkeyX: Math.round(turkey.x),
      turkeyY: Math.round(turkey.y),
      turkeyHidden: turkey.hidden,
      hiddenT: turkey.hiddenT,
      invuln: turkey.invuln,
      // v4: hazard positions for the smart escape probe — a falling blade
      // or plate directly overhead is dodgeable only if you can see it.
      knives: hazards.falling.map((k) => ({ x: Math.round(k.x), y: Math.round(k.y), warn: k.warn, stuck: k.stuck })),
      plates: hazards.plates.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y), warn: p.warn, stuck: p.stuck })),
      chefKnives: chef.knives.map((k) => ({ x: Math.round(k.x), vx: k.vx })),
      stamina: Math.round(turkey.stamina),
      dashReady: dash.ready,
      dashCooldown: dash.cooldown,
      decoys: pickups.count,
      noise: Math.round(noise.level),
      golden: G.golden,
      shield: turkey.shield,
      night: G.night,
      difficulty: G.difficulty,
      paused: G.paused,
      haystacks: G.level.haystacks.map((h) => ({ x: h.x, w: h.w })),
      crates: G.level.obstacles.map((c) => ({ x: c.x, w: c.w })),
      ovens: hazards.ovens.map((o) => ({ x: o.x, w: o.w, hot: o.hot })),
      gateX: G.level.gateX,
    };
  },
  start: startGame,
  // Test hook: force an end screen (caught/escaped) from headless play-tests.
  end: (result) => endGame(result),
  shot: () => shot,
};

if (!shot) {
  // Title screen over the farmyard; farmer idles in the distance.
  loadStage(0);
  farmer.reset(620, G.level.scaled);
}
// Shot states compose their own scene; applyShot must run LAST so nothing
// resets the turkey, the farmer or the stage after it.
applyShot();
requestAnimationFrame(frame);
