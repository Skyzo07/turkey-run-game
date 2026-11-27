// Gobble Dash — every pixel the player sees, drawn in code.
// One job: canvas art (turkey, farmer, farm, kitchen), HUD, menus, banners.
// Autumn palette throughout; big type so a shrunk screenshot still reads.
import { GROUND_Y, PALETTE, VIEW_H, VIEW_W } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function outlineText(ctx, str, x, y, size, color, align) {
  ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = size / 6;
  ctx.strokeStyle = 'rgba(59,31,14,0.9)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// --- the turkey: brown body, fanned tail, red wattle, worried eye ---
export function drawTurkey(ctx, t, time) {
  const bob = t.onGround && Math.abs(t.vx) > 0.2 ? Math.sin(t.animT * 0.55) * 2 : 0;
  const blink = t.invuln > 0 && Math.floor(time / 4) % 2 === 0;
  ctx.save();
  ctx.translate(t.x, t.y + bob * 0.3);
  ctx.scale(t.facing, 1);
  if (blink) ctx.globalAlpha = 0.35;

  // Tail fan.
  const fanColors = ['#8a5a2b', '#a06a35', '#d95d39', '#f2b134', '#c1272d'];
  for (let i = -2; i <= 2; i++) {
    const a = -Math.PI / 2 + i * 0.42;
    ctx.save();
    ctx.translate(-14, -6);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = fanColors[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -22, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(0, -30, 3, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 4, 24, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(2, 8, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-2, 4, 13, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Legs (running).
  const step = t.onGround ? Math.sin(t.animT * 0.55) * 7 : 4;
  ctx.strokeStyle = '#e8a04c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 20);
  ctx.lineTo(-6 + step * 0.5, 30);
  ctx.moveTo(6, 20);
  ctx.lineTo(6 - step * 0.5, 30);
  ctx.stroke();

  // Neck + head.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(16, -14, 7, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a05b';
  ctx.beginPath();
  ctx.arc(20, -28, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.moveTo(28, -30);
  ctx.lineTo(40, -26);
  ctx.lineTo(28, -22);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c1272d';
  ctx.beginPath();
  ctx.ellipse(28, -19, 3, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye — wide and worried when the farmer is close.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(22, -31, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.arc(23, -31, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- the farmer: straw hat, red shirt, blue overalls, pitchfork ---
export function drawFarmer(ctx, f, time) {
  const walking = f.state === 'chase' || f.state === 'patrol' || f.state === 'search';
  const bob = walking ? Math.abs(Math.sin(f.animT * 0.3)) * 3 : 0;
  ctx.save();
  ctx.translate(f.x, f.y - bob);
  ctx.scale(f.dir, 1);

  // Legs.
  const step = walking ? Math.sin(f.animT * 0.3) * 8 : 0;
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, 22);
  ctx.lineTo(-6 + step, 40);
  ctx.moveTo(6, 22);
  ctx.lineTo(6 - step, 40);
  ctx.stroke();

  // Overalls + shirt.
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-14, -6, 28, 30);
  ctx.fillStyle = '#c1272d';
  ctx.fillRect(-15, -26, 30, 22);
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-12, -26, 5, 22);
  ctx.fillRect(7, -26, 5, 22);

  // Arms + pitchfork.
  ctx.strokeStyle = '#c1272d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -18);
  ctx.lineTo(24, 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -34);
  ctx.lineTo(24, 10);
  ctx.stroke();
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 2;
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(24 + dx, -34);
    ctx.lineTo(24 + dx, -46);
    ctx.stroke();
  }

  // Head + straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -36, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.ellipse(0, -44, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -48, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry eyes.
  ctx.strokeStyle = '#1a0f08';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -38);
  ctx.lineTo(8, -36);
  ctx.moveTo(16, -38);
  ctx.lineTo(10, -36);
  ctx.stroke();

  // Alert / search marks.
  ctx.restore();
  if (f.exclaimT > 0) {
    outlineText(ctx, '!', f.x, f.y - 78, 44, '#ffd97d');
  } else if (f.state === 'search') {
    outlineText(ctx, '?', f.x, f.y - 78, 36, '#fff3d6');
  }
}

export function drawCorn(ctx, c, time) {
  const bobY = Math.sin(time / 18 + c.bob) * 3;
  ctx.save();
  ctx.translate(c.x, c.y + bobY);
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.ellipse(-6, 4, 4, 10, -0.5, 0, Math.PI * 2);
  ctx.ellipse(6, 4, 4, 10, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.ellipse(0, -2, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d99a1f';
  for (let r = -1; r <= 1; r++) {
    ctx.beginPath();
    ctx.ellipse(r * 4, -2, 1.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHaystack(ctx, h) {
  ctx.save();
  ctx.translate(h.x + h.w / 2, GROUND_Y);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-h.w / 2, 0);
  ctx.quadraticCurveTo(-h.w / 2, -h.h, 0, -h.h - 6);
  ctx.quadraticCurveTo(h.w / 2, -h.h, h.w / 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a8761f';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 14, -8);
    ctx.quadraticCurveTo(i * 16, -h.h / 2, i * 10, -h.h - 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCrate(ctx, c) {
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 3;
  ctx.strokeRect(c.x, c.y, c.w, c.h);
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x + c.w, c.y + c.h);
  ctx.moveTo(c.x + c.w, c.y);
  ctx.lineTo(c.x, c.y + c.h);
  ctx.stroke();
}

export function drawPumpkin(ctx, p) {
  ctx.save();
  ctx.translate(p.x, GROUND_Y - p.s * 0.7);
  ctx.fillStyle = '#e36414';
  ctx.beginPath();
  ctx.ellipse(0, 0, p.s, p.s * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d95d39';
  ctx.beginPath();
  ctx.ellipse(-p.s * 0.4, 0, p.s * 0.4, p.s * 0.75, 0, 0, Math.PI * 2);
  ctx.ellipse(p.s * 0.4, 0, p.s * 0.4, p.s * 0.75, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(-2, -p.s * 0.9, 4, p.s * 0.4);
  ctx.restore();
}

export function drawKitchenOven(ctx, o, time) {
  const flicker = Math.sin(time / 6) * 4;
  ctx.save();
  // Heat glow on the floor.
  const glow = ctx.createRadialGradient(
    o.x + o.w / 2, GROUND_Y, 10,
    o.x + o.w / 2, GROUND_Y, 130,
  );
  glow.addColorStop(0, 'rgba(255,120,30,0.5)');
  glow.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(o.x - 90, GROUND_Y - 90, o.w + 180, 90);
  // Oven body.
  ctx.fillStyle = '#4a4a55';
  roundRect(ctx, o.x, o.y, o.w, o.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2e2e36';
  roundRect(ctx, o.x + 12, o.y + 34, o.w - 24, o.h - 46, 6);
  ctx.fill();
  // Fire in the door window.
  const fire = ctx.createLinearGradient(0, o.y + 40, 0, o.y + o.h - 12);
  fire.addColorStop(0, '#ffd97d');
  fire.addColorStop(0.5, '#f4842f');
  fire.addColorStop(1, '#c1272d');
  ctx.fillStyle = fire;
  roundRect(ctx, o.x + 20, o.y + 42, o.w - 40, o.h - 54, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2 - 14 + flicker, o.y + o.h - 16);
  ctx.quadraticCurveTo(o.x + o.w / 2 - 22, o.y + o.h - 44, o.x + o.w / 2 + flicker, o.y + o.h - 52);
  ctx.quadraticCurveTo(o.x + o.w / 2 + 22, o.y + o.h - 40, o.x + o.w / 2 + 14, o.y + o.h - 16);
  ctx.closePath();
  ctx.fill();
  // HOT! sign.
  text(ctx, 'HOT!', o.x + o.w / 2, o.y + 18, 16, '#ffd97d');
  // Danger stripes on the floor edge.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#f2b134' : '#c1272d';
    ctx.fillRect(o.x + i * 30, GROUND_Y - 4, 30, 4);
  }
  ctx.restore();
}

export function drawFallingKnife(ctx, k) {
  if (k.warn > 0) {
    // Telegraph: flashing marker where the blade will drop.
    if (Math.floor(k.warn / 4) % 2 === 0) {
      outlineText(ctx, '!', k.x, 70, 34, '#ff5a3c');
    }
    return;
  }
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.fillStyle = '#cfd6dd';
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);
  ctx.lineTo(0, 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-5, -16, 10, 18);
  ctx.restore();
}

export function drawSwingKnife(ctx, s) {
  if (!s || s.bladeX === undefined) return;
  ctx.save();
  ctx.strokeStyle = '#3b1f0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s.pivotX, s.pivotY);
  ctx.lineTo(s.bladeX, s.bladeY);
  ctx.stroke();
  ctx.translate(s.bladeX, s.bladeY);
  ctx.rotate(s.angle);
  ctx.fillStyle = '#cfd6dd';
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(8, -26);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-6, -42, 12, 18);
  ctx.restore();
}

export function drawGate(ctx, level) {
  const gx = level.gateX;
  const label = level.index === 2 ? 'BACK DOOR — FREEDOM!' : 'FOREST GATE';
  ctx.save();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(gx - 8, GROUND_Y - 170, 16, 170);
  ctx.fillRect(gx + 96, GROUND_Y - 170, 16, 170);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(gx - 16, GROUND_Y - 178, 136, 18);
  ctx.fillStyle = '#2e7d32';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(gx + 12 + i * 20, GROUND_Y - 186, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  roundRect(ctx, gx - 30, GROUND_Y - 240, 180, 34, 8);
  ctx.fill();
  text(ctx, label, gx + 60, GROUND_Y - 223, 13, '#3b1f0e', 'center', 'bold');
  ctx.restore();
}

// --- background: sky, sun, hills, decor, ground ---
export function drawBackground(ctx, level, camX, time) {
  const cfg = level.cfg;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, cfg.sky[0]);
  sky.addColorStop(0.55, cfg.sky[1]);
  sky.addColorStop(1, cfg.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun (outdoors only).
  if (level.index !== 2) {
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(820, 90, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,125,0.35)';
    ctx.beginPath();
    ctx.arc(820, 90, 60, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills (outdoors only — the kitchen is an interior).
  if (level.index !== 2) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 420);
    for (let x = 0; x <= VIEW_W; x += 40) {
      ctx.lineTo(x, 400 + Math.sin((x + camX * 0.2) / 160) * 26);
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
  } else {
    // Kitchen wall: wainscot line and a row of hanging pots.
    ctx.fillStyle = 'rgba(59,31,14,0.25)';
    ctx.fillRect(0, 320, VIEW_W, 10);
    for (let px = 90; px < VIEW_W; px += 130) {
      ctx.strokeStyle = '#3b1f0e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, 96);
      ctx.lineTo(px, 118);
      ctx.stroke();
      ctx.fillStyle = '#4a4a55';
      ctx.beginPath();
      ctx.arc(px, 138, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e2e36';
      ctx.beginPath();
      ctx.arc(px, 138, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Decor silhouettes (trees / barn / kitchen windows).
  for (const d of level.decor) {
    const sx = d.x - camX * 0.55;
    if (sx < -120 || sx > VIEW_W + 120) continue;
    if (d.kind === 'tree') {
      ctx.fillStyle = '#8a4b1d';
      ctx.fillRect(sx - 5, 380, 10, 60);
      ctx.fillStyle = '#c96f2e';
      ctx.beginPath();
      ctx.arc(sx, 360, 42 * d.s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d95d39';
      ctx.beginPath();
      ctx.arc(sx - 22, 372, 22 * d.s, 0, Math.PI * 2);
      ctx.arc(sx + 24, 368, 20 * d.s, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.kind === 'barn') {
      ctx.fillStyle = '#7a2e1d';
      ctx.fillRect(sx - 60, 330, 120, 110);
      ctx.beginPath();
      ctx.moveTo(sx - 70, 330);
      ctx.lineTo(sx, 280);
      ctx.lineTo(sx + 70, 330);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8d9a0';
      ctx.fillRect(sx - 18, 380, 36, 60);
    } else {
      // Kitchen window with warm light.
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(sx - 40, 180, 90, 120);
      ctx.fillStyle = '#ffd97d';
      ctx.fillRect(sx - 30, 192, 70, 96);
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx + 5, 192);
      ctx.lineTo(sx + 5, 288);
      ctx.moveTo(sx - 30, 240);
      ctx.lineTo(sx + 40, 240);
      ctx.stroke();
    }
  }

  // Ground: dirt outdoors, checkerboard tile in the kitchen.
  ctx.fillStyle = cfg.floor;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  if (level.index === 2) {
    ctx.fillStyle = 'rgba(255,243,214,0.16)';
    for (let ty = GROUND_Y; ty < VIEW_H; ty += 23) {
      for (let tx = ((ty / 23) % 2 === 0 ? 0 : 23) - 23; tx < VIEW_W; tx += 46) {
        ctx.fillRect(tx, ty, 23, 23);
      }
    }
  }
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = 'rgba(59,31,14,0.25)';
  for (let x = -((camX % 90) + 90); x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 46, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fence posts along the farmyard.
  if (level.index === 0) {
    ctx.fillStyle = '#6b4423';
    for (const f of level.fences) {
      const sx = f.x - camX;
      if (sx < -20 || sx > VIEW_W + 20) continue;
      ctx.fillRect(sx, GROUND_Y - 46, 8, 46);
      ctx.fillRect(sx + 40, GROUND_Y - 46, 8, 46);
      ctx.fillRect(sx - 6, GROUND_Y - 40, 60, 6);
      ctx.fillRect(sx - 6, GROUND_Y - 22, 60, 6);
    }
  }
}

// --- HUD: score, distance, lives, stage, stamina, combo ---
export function drawHud(ctx, g) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,15,8,0.72)';
  roundRect(ctx, 0, 0, VIEW_W, 56, 0);
  ctx.fill();

  text(ctx, `SCORE ${g.score}`, 20, 22, 22, '#ffd97d', 'left');
  text(ctx, `${g.distance}m`, 250, 22, 22, '#fff3d6', 'left');
  text(ctx, g.level.cfg.name, VIEW_W / 2, 22, 20, '#f2b134');
  text(ctx, `STAGE ${g.stageIndex + 1}/3`, VIEW_W - 20, 22, 18, '#fff3d6', 'right');

  // Lives as little red hearts.
  for (let i = 0; i < g.lives; i++) {
    const x = 30 + i * 30;
    ctx.fillStyle = '#c1272d';
    ctx.beginPath();
    ctx.arc(x, 44, 7, 0, Math.PI * 2);
    ctx.arc(x + 12, 44, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 6, 46);
    ctx.lineTo(x + 6, 60);
    ctx.lineTo(x + 18, 46);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, 'LIVES', 130, 46, 12, '#fff3d6', 'left');

  // Stamina bar.
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  roundRect(ctx, 250, 38, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = g.turkey.stamina > 25 ? '#7bc96f' : '#e36414';
  roundRect(ctx, 250, 38, 150 * (g.turkey.stamina / 100), 10, 5);
  ctx.fill();
  text(ctx, 'SPRINT', 408, 44, 12, '#fff3d6', 'left');

  // Combo badge.
  if (g.combo >= 2) {
    ctx.fillStyle = '#f2b134';
    roundRect(ctx, 500, 34, 110, 18, 9);
    ctx.fill();
    text(ctx, `COMBO x${g.combo}`, 555, 44, 13, '#3b1f0e');
  }

  // Context hints.
  if (g.turkey.hidden) {
    ctx.fillStyle = '#7bc96f';
    roundRect(ctx, VIEW_W / 2 - 90, 62, 180, 26, 13);
    ctx.fill();
    text(ctx, 'HIDDEN IN THE HAY!', VIEW_W / 2, 76, 15, '#1a3a1a');
  } else if (g.farmer.state === 'chase' || g.farmer.state === 'alert') {
    ctx.fillStyle = '#c1272d';
    roundRect(ctx, VIEW_W / 2 - 90, 62, 180, 26, 13);
    ctx.fill();
    text(ctx, 'SPOTTED! RUN!', VIEW_W / 2, 76, 15, '#fff3d6');
  }
  ctx.restore();
}

export function drawBanner(ctx, banner) {
  if (!banner || banner.t <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, banner.t / 20);
  outlineText(ctx, banner.text, VIEW_W / 2, 180, 44, banner.color || '#ffd97d');
  if (banner.sub) text(ctx, banner.sub, VIEW_W / 2, 224, 20, '#fff3d6');
  ctx.restore();
}

// --- title screen ---
export function drawTitleScreen(ctx, g) {
  const t = g.time;
  drawBackground(ctx, g.level, 0, t);
  // Big decorative turkey + farmer facing off, kept to the edges so the
  // control lines in the middle stay readable.
  drawTurkey(ctx, { ...g.turkey, x: 170, y: GROUND_Y - 26, vx: 0, facing: 1, onGround: true, animT: t, invuln: 0 }, t);
  drawFarmer(ctx, { ...g.farmer, x: 800, y: GROUND_Y - 42, dir: -1, state: 'patrol', animT: t, exclaimT: 0 }, t);
  drawCorn(ctx, { x: 560, y: GROUND_Y - 66, bob: 0 }, t);
  drawPumpkin(ctx, { x: 90, s: 26 });
  drawPumpkin(ctx, { x: 880, s: 22 });

  // Title block.
  ctx.fillStyle = 'rgba(26,15,8,0.55)';
  roundRect(ctx, 110, 56, 740, 190, 18);
  ctx.fill();
  outlineText(ctx, 'GOBBLE DASH', VIEW_W / 2, 118, 72, '#ffd97d');
  text(ctx, 'THE GREAT TURKEY ESCAPE', VIEW_W / 2, 172, 26, '#f2b134');
  text(ctx, 'Thanksgiving is coming. Do NOT be dinner.', VIEW_W / 2, 208, 19, '#fff3d6');

  // Start button.
  const pulse = 1 + Math.sin(t / 12) * 0.04;
  ctx.save();
  ctx.translate(VIEW_W / 2, 300);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c1272d';
  roundRect(ctx, -150, -28, 300, 56, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd97d';
  ctx.lineWidth = 3;
  roundRect(ctx, -150, -28, 300, 56, 14);
  ctx.stroke();
  text(ctx, '▶  START THE ESCAPE', 0, 2, 24, '#fff3d6');
  ctx.restore();
  g.startButton = { x: VIEW_W / 2 - 150, y: 272, w: 300, h: 56 };

  text(ctx, 'ARROWS / WASD — run     SPACE — jump     SHIFT — sprint', VIEW_W / 2, 356, 17, '#fff3d6');
  text(ctx, 'Hold DOWN in a haystack to hide', VIEW_W / 2, 382, 17, '#fff3d6');
  text(ctx, 'Grab corn for combos — dodge knives and the oven', VIEW_W / 2, 408, 17, '#ffd97d');
  text(ctx, 'Reach the forest gate to escape!', VIEW_W / 2, 434, 17, '#ffd97d');
  text(ctx, 'M — mute', VIEW_W - 16, VIEW_H - 16, 13, 'rgba(255,243,214,0.7)', 'right');
}

// --- end screen: escaped or caught ---
export function drawEndScreen(ctx, g) {
  const escaped = g.result === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(46,125,50,0.82)' : 'rgba(90,20,20,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawBackground(ctx, g.level, g.camX, g.time);
  ctx.fillStyle = escaped ? 'rgba(20,60,25,0.78)' : 'rgba(60,10,10,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (escaped) {
    drawTurkey(ctx, { ...g.turkey, x: 220, y: GROUND_Y - 26, vx: 0, facing: 1, onGround: true, animT: g.time, invuln: 0 }, g.time);
    outlineText(ctx, 'YOU ESCAPED!', VIEW_W / 2, 130, 64, '#ffd97d');
    text(ctx, 'The turkey lives to gobble another day.', VIEW_W / 2, 190, 22, '#fff3d6');
  } else {
    drawFarmer(ctx, { ...g.farmer, x: 220, y: GROUND_Y - 42, dir: 1, state: 'patrol', animT: g.time, exclaimT: 0 }, g.time);
    outlineText(ctx, 'CAUGHT!', VIEW_W / 2, 130, 64, '#ff8a7a');
    text(ctx, 'The farmer got his Thanksgiving dinner…', VIEW_W / 2, 190, 22, '#fff3d6');
  }

  ctx.fillStyle = 'rgba(26,15,8,0.6)';
  roundRect(ctx, VIEW_W / 2 - 210, 220, 420, 150, 14);
  ctx.fill();
  text(ctx, `FINAL SCORE  ${g.score}`, VIEW_W / 2, 258, 26, '#ffd97d');
  text(ctx, `Distance run  ${g.distanceTotal}m     Corn eaten  ${g.cornEaten}`, VIEW_W / 2, 296, 18, '#fff3d6');
  text(ctx, `Best combo  x${g.bestCombo}     Stages cleared  ${g.stagesCleared}/3`, VIEW_W / 2, 326, 18, '#fff3d6');
  if (g.score >= g.best && g.score > 0) {
    text(ctx, '★ NEW BEST SCORE! ★', VIEW_W / 2, 352, 18, '#ffd97d');
  }

  const pulse = 1 + Math.sin(g.time / 12) * 0.04;
  ctx.save();
  ctx.translate(VIEW_W / 2, 430);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c1272d';
  roundRect(ctx, -150, -28, 300, 56, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd97d';
  ctx.lineWidth = 3;
  roundRect(ctx, -150, -28, 300, 56, 14);
  ctx.stroke();
  text(ctx, '↻  RUN AGAIN  (R)', 0, 2, 24, '#fff3d6');
  ctx.restore();
  g.restartButton = { x: VIEW_W / 2 - 150, y: 402, w: 300, h: 56 };
}

// --- full play scene ---
export function drawScene(ctx, g) {
  const camX = g.camX;
  const shake = g.particles.shakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawBackground(ctx, g.level, camX, g.time);

  // World-space entities.
  ctx.save();
  ctx.translate(-camX, 0);
  for (const h of g.level.haystacks) drawHaystack(ctx, h);
  for (const c of g.level.obstacles) drawCrate(ctx, c);
  if (g.level.index !== 2) {
    for (const p of g.level.pumpkins) drawPumpkin(ctx, p);
  }
  for (const o of g.hazards.ovens) drawKitchenOven(ctx, o, g.time);
  drawGate(ctx, g.level);
  for (const c of g.level.corns) if (!c.taken) drawCorn(ctx, c, g.time);
  for (const k of g.hazards.falling) drawFallingKnife(ctx, k);
  drawSwingKnife(ctx, g.hazards.swing);
  drawFarmer(ctx, g.farmer, g.time);
  drawTurkey(ctx, g.turkey, g.time);
  g.particles.draw(ctx, camX);
  ctx.restore();

  drawHud(ctx, g);
  drawBanner(ctx, g.banner);
  ctx.restore();
}
