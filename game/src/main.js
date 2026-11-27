// Gobble Dash — the loop and the state machine: title -> play -> end.
// One job: own the game state, run the frame, and wire every module together.
import {
  CATCH_RANGE,
  COMBO_BONUS,
  COMBO_BONUS_EVERY,
  COMBO_WINDOW_FRAMES,
  CORN_SCORE,
  ESCAPE_BONUS,
  GROUND_Y,
  MAX_LIVES,
  STAGES,
  STAGE_CLEAR_BONUS,
  VIEW_H,
  VIEW_W,
} from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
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
export const hazards = new Hazards();
export const particles = new Particles();

export const G = {
  mode: 'title', // title | play | end
  result: null, // 'escaped' | 'caught'
  stageIndex: 0,
  level: buildStage(0, seed),
  score: 0,
  lives: MAX_LIVES,
  distance: 0,
  distanceTotal: 0,
  cornEaten: 0,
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
  startButton: null,
  restartButton: null,
  turkey,
  farmer,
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
  turkey.reset(120, GROUND_Y);
  farmer.reset(720, cfg);
  hazards.reset(cfg, G.level, () => Math.random());
  G.camX = 0;
  G.combo = 0;
  G.comboTimer = 0;
  particles.spawnLeaves(0, -10, 12);
  setBanner(cfg.name, cfg.sub, '#ffd97d');
}

export function startGame() {
  sounds.ensure();
  sounds.startMusic();
  G.score = 0;
  G.lives = MAX_LIVES;
  G.distance = 0;
  G.distanceTotal = 0;
  G.cornEaten = 0;
  G.combo = 0;
  G.bestCombo = 0;
  G.stagesCleared = 0;
  G.result = null;
  G.mode = 'play';
  loadStage(0);
  sounds.gobble();
}

function endGame(result) {
  G.result = result;
  G.mode = 'end';
  G.endAt = G.time;
  G.endAtMs = Date.now();
  sounds.stopMusic();
  if (result === 'escaped') {
    G.score += ESCAPE_BONUS;
    sounds.fanfare();
  } else {
    sounds.sting();
  }
  if (G.score > G.best) G.best = G.score;
  particles.spawnFeathers(turkey.x, turkey.y, result === 'escaped' ? 40 : 24);
}

function loseLife(sourceX) {
  if (turkey.invuln > 0) return;
  G.lives -= 1;
  G.combo = 0;
  turkey.invuln = 120;
  turkey.vy = -9;
  turkey.vx = sourceX !== undefined ? Math.sign(turkey.x - sourceX) * 6 : -6;
  turkey.onGround = false;
  particles.spawnFeathers(turkey.x, turkey.y, 26);
  particles.addShake(12);
  sounds.thud();
  if (G.lives <= 0) {
    endGame('caught');
  } else {
    setBanner('OUCH!', 'A life lost — shake it off and run!', '#ff8a7a');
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
  G.score += pts;
  particles.spawnSparkle(c.x, c.y, 8);
  sounds.pickup(G.combo);
}

function updatePlay() {
  const jumped = turkey.update(input, G.level);
  if (jumped) {
    sounds.jump();
    particles.spawnDust(turkey.x, turkey.feetY, 4);
  }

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

  // Combo decay.
  if (G.comboTimer > 0) {
    G.comboTimer -= 1;
    if (G.comboTimer === 0) G.combo = 0;
  }

  // Distance + score trickle from running right.
  const dist = Math.max(0, Math.floor((turkey.x - 120) / 50));
  if (dist > G.distance) {
    G.score += dist - G.distance;
    G.distance = dist;
  }

  // Farmer brain.
  const event = farmer.update(turkey, G.level, G.level.cfg);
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

  // Hazards: oven + knives.
  if (hazards.update(turkey, G.level.cfg, G.camX, Math.random)) {
    loseLife(turkey.x + 40);
  }

  // Near miss: the farmer brushes past without grabbing you — risk pays.
  const fdist = Math.abs(farmer.x - turkey.x);
  if (
    farmer.state === 'chase' &&
    fdist > CATCH_RANGE &&
    fdist < 78 &&
    turkey.invuln <= 0 &&
    G.time - G.lastNearMiss > 180
  ) {
    G.lastNearMiss = G.time;
    G.score += 25;
    particles.spawnSparkle(turkey.x, turkey.y - 20, 10);
    setBanner('CLOSE ONE!', '+25 — that was nearly dinner', '#f2b134');
    sounds.gobble();
  }

  // Hiding feedback.
  if (turkey.hidden && farmer.state === 'chase') {
    sounds.hide();
  }

  // Reached the gate: next stage, or freedom.
  if (turkey.x >= G.level.gateX - 20 && turkey.onGround) {
    G.stagesCleared += 1;
    G.score += STAGE_CLEAR_BONUS;
    G.distanceTotal += G.distance;
    if (G.stageIndex >= STAGES.length - 1) {
      endGame('escaped');
    } else {
      sounds.jingle();
      particles.spawnFeathers(turkey.x, turkey.y, 30);
      loadStage(G.stageIndex + 1);
      setBanner('STAGE CLEAR!', `+${STAGE_CLEAR_BONUS} — deeper into the escape`, '#7bc96f');
    }
  }

  // Ambient leaves drifting past.
  if (G.time % 240 === 0) particles.spawnLeaves(G.camX, -10, 3);
}

function updateTitle() {
  if (input.confirmPressed()) {
    startGame();
    return;
  }
  if (input.clicked && G.startButton) {
    const b = G.startButton;
    if (
      input.mouseX >= b.x && input.mouseX <= b.x + b.w &&
      input.mouseY >= b.y && input.mouseY <= b.y + b.h
    ) {
      startGame();
    }
  }
}

function updateEnd() {
  // Small real-time guard so a key still held from the run cannot instantly
  // restart the moment the end screen appears.
  if (input.confirmPressed() && Date.now() - (G.endAtMs || 0) > 400) {
    startGame();
    return;
  }
  if (input.clicked && G.restartButton) {
    const b = G.restartButton;
    if (
      input.mouseX >= b.x && input.mouseX <= b.x + b.w &&
      input.mouseY >= b.y && input.mouseY <= b.y + b.h
    ) {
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
  if (input.mutePressed()) sounds.toggleMute();
  sounds.ensure();

  if (G.mode === 'title') updateTitle();
  else if (G.mode === 'play') updatePlay();
  else if (G.mode === 'end') updateEnd();

  particles.update();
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
    G.camX = 60;
    G.score = 120;
    G.distance = 86;
    G.combo = 4;
    G.time = 40;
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
    // Compose the kitchen dangers into frame: oven right, swinging knife mid-swing.
    if (G.hazards.ovens[0]) G.hazards.ovens[0].x = 760;
    if (G.hazards.swing) {
      G.hazards.swing.pivotX = 560;
      G.hazards.swing.angle = 0.55;
      G.hazards.swing.bladeX = 560 + Math.sin(0.55) * 210;
      G.hazards.swing.bladeY = 64 + Math.cos(0.55) * 210;
    }
    G.hazards.falling.push({ x: 820, y: 120, vy: 2, warn: 0, stuck: 0 });
    particles.spawnSparkle(700, 380, 8);
  } else if (shot === 'end') {
    startGame();
    G.score = 1250;
    G.distance = 420;
    G.distanceTotal = 1240;
    G.cornEaten = 38;
    G.bestCombo = 9;
    G.stagesCleared = 3;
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
      score: G.score,
      lives: G.lives,
      distance: G.distance,
      combo: G.combo,
      farmerState: farmer.state,
      turkeyX: Math.round(turkey.x),
      turkeyHidden: turkey.hidden,
      stamina: Math.round(turkey.stamina),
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
  farmer.reset(620, STAGES[0]);
}
// Shot states compose their own scene; applyShot must run LAST so nothing
// resets the turkey, the farmer or the stage after it.
applyShot();
requestAnimationFrame(frame);
