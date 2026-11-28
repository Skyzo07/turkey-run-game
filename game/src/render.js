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

  // Wing — flaps hard while airborne, tucked while running.
  const wingFlap = t.onGround ? 0 : Math.sin(time * 0.9) * 0.9;
  ctx.fillStyle = '#6b4423';
  ctx.save();
  ctx.translate(-2, 4);
  ctx.rotate(wingFlap);
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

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
  // Wattle — it wobbles as the turkey runs (animated, not painted on).
  const wobble = 1 + Math.sin(time * 0.5 + t.animT * 0.4) * 0.25;
  ctx.fillStyle = '#c1272d';
  ctx.beginPath();
  ctx.ellipse(28, -19, 3, 6 * wobble, 0.2, 0, Math.PI * 2);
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
  // Feather shield: a shimmering ring while it lasts.
  if (t.shield) {
    ctx.strokeStyle = `rgba(127,219,255,${0.55 + Math.sin(time / 8) * 0.25})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -2, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -2, 34, 0, Math.PI * 2);
    ctx.stroke();
  }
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

  // Head + straw hat — the hat is GONE for a while after a near miss
  // knocked it clean off (see particles.spawnHat).
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -36, 11, 0, Math.PI * 2);
  ctx.fill();
  if (!f.hatOff || f.hatOff <= 0) {
    ctx.fillStyle = '#f2b134';
    ctx.beginPath();
    ctx.ellipse(0, -44, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -48, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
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

// --- the farm dog: brown, floppy ears, wagging tail, all teeth when chasing ---
export function drawDog(ctx, d, time) {
  const running = d.state === 'chase';
  const bob = running ? Math.abs(Math.sin(d.animT * 0.5)) * 3 : 0;
  ctx.save();
  ctx.translate(d.x, d.y - bob);
  ctx.scale(d.dir, 1);
  // Tail (wagging faster when chasing).
  const wag = Math.sin(time * (running ? 1.2 : 0.4)) * 0.5;
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -14);
  ctx.quadraticCurveTo(-32, -26 + wag * 8, -28, -30 + wag * 10);
  ctx.stroke();
  // Back legs + front legs.
  const step = running ? Math.sin(d.animT * 0.5) * 9 : Math.sin(d.animT * 0.15) * 2;
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.lineTo(-14 + step, 12);
  ctx.moveTo(-6, 2);
  ctx.lineTo(-6 - step, 12);
  ctx.moveTo(12, 2);
  ctx.lineTo(12 - step, 12);
  ctx.moveTo(18, 2);
  ctx.lineTo(18 + step, 12);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -8, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(-4, -4, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head, snout, floppy ears.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(22, -20, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(30, -16, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b1f0e';
  ctx.beginPath();
  ctx.arc(37, -17, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(16, -26, 4, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Eye — and teeth when chasing.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(24, -23, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.arc(25, -23, 1.5, 0, Math.PI * 2);
  ctx.fill();
  if (running) {
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(28, -12, 8, 4);
  }
  ctx.restore();
  if (d.barkT > 0 && d.state === 'chase') {
    outlineText(ctx, 'WOOF!', d.x, d.y - 52, 22, '#ffd97d');
  } else if (d.state === 'eat') {
    outlineText(ctx, 'nom nom', d.x, d.y - 48, 16, '#fff3d6');
  }
}

// Golden corn: big score, loud gobble — greed has a price.
export function drawGoldenCorn(ctx, c, time) {
  const bobY = Math.sin(time / 18 + c.bob) * 3;
  const pulse = 0.5 + Math.sin(time / 10) * 0.3;
  ctx.save();
  ctx.translate(c.x, c.y + bobY);
  ctx.fillStyle = `rgba(255,217,125,${pulse * 0.5})`;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.ellipse(-7, 5, 4, 11, -0.5, 0, Math.PI * 2);
  ctx.ellipse(7, 5, 4, 11, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.ellipse(0, -2, 9, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(0, -2, 3, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  outlineText(ctx, '+50', c.x, c.y - 34 + bobY, 15, '#ffd700');
}

// Feather shield pickup: absorbs one hit.
export function drawShieldPickup(ctx, s, time) {
  const bobY = Math.sin(time / 18 + s.bob) * 3;
  ctx.save();
  ctx.translate(s.x, s.y + bobY);
  ctx.strokeStyle = `rgba(127,219,255,${0.6 + Math.sin(time / 10) * 0.3})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7bc96f';
  ctx.beginPath();
  ctx.ellipse(-2, -8, 2, 4, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  outlineText(ctx, 'SHIELD', s.x, s.y - 30 + bobY, 13, '#7fd8ff');
}

// Gravy slide pickup: a little boat of gravy — 8 seconds of slippery speed.
export function drawGravyPickup(ctx, gv, time) {
  const bobY = Math.sin(time / 18 + gv.bob) * 3;
  ctx.save();
  ctx.translate(gv.x, gv.y + bobY);
  const pulse = 0.5 + Math.sin(time / 10) * 0.3;
  ctx.fillStyle = `rgba(242,177,52,${pulse * 0.45})`;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  // The boat.
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -2, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // The gravy itself, glossy brown.
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(0, -3, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a05b';
  ctx.beginPath();
  ctx.ellipse(-3, -4, 4, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  outlineText(ctx, 'GRAVY!', gv.x, gv.y - 32 + bobY, 13, '#f2b134');
}

// --- THE CHEF: tall white toque, red neckerchief, white apron, cleaver ---
export function drawChef(ctx, c, time) {
  const winding = c.state === 'windup';
  const stunned = c.state === 'stunned';
  const walking = c.state === 'chase' || c.state === 'patrol';
  const bob = walking ? Math.abs(Math.sin(c.animT * 0.25)) * 3 : 0;
  ctx.save();
  // v8: outwitted — slumped down and tipped sideways, toque gone.
  ctx.translate(c.x, c.y - bob + (stunned ? 12 : 0));
  if (stunned) ctx.rotate(-0.28);
  ctx.scale(c.dir, 1);
  // Legs (checked trousers).
  const step = walking ? Math.sin(c.animT * 0.25) * 8 : 0;
  ctx.strokeStyle = '#3b3b4a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-8, 30);
  ctx.lineTo(-8 + step, 50);
  ctx.moveTo(8, 30);
  ctx.lineTo(8 - step, 50);
  ctx.stroke();
  // Apron over a white coat.
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(-20, -30, 40, 62);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(-16, -30, 32, 56);
  ctx.fillStyle = '#c1272d';
  ctx.fillRect(-20, -30, 40, 8);
  // Arms — the cleaver arm raises high during the wind-up; both arms
  // flail up when he trips (v8).
  const armUp = winding || stunned ? -1 : 0.4;
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-26, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -22);
  ctx.lineTo(14 + 16 * armUp, -22 - 26 * (winding ? 1 : 0.2));
  ctx.stroke();
  // The cleaver in his raised hand — dropped when he trips (v8: a
  // dazed Chef holds no cleaver).
  if (!stunned) {
    const hx = 14 + 16 * armUp;
    const hy = -22 - 26 * (winding ? 1 : 0.2);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(winding ? -0.5 : 0.5);
    ctx.fillStyle = '#cfd6dd';
    ctx.fillRect(-4, -26, 12, 22);
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(8, -4);
    ctx.lineTo(4, 6);
    ctx.lineTo(-4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b1f0e';
    ctx.fillRect(-4, -32, 12, 7);
    ctx.restore();
  }
  // Head + big white toque + red neckerchief.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -42, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c1272d';
  ctx.beginPath();
  ctx.moveTo(-8, -32);
  ctx.lineTo(8, -32);
  ctx.lineTo(0, -22);
  ctx.closePath();
  ctx.fill();
  // Moustache — he twirls it while you run.
  ctx.strokeStyle = '#3b1f0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(2, -38);
  ctx.quadraticCurveTo(8, -34, 12, -38);
  ctx.moveTo(12, -38);
  ctx.quadraticCurveTo(16, -34, 20, -38);
  ctx.stroke();
  // The toque — gone when he trips (v8: it is tumbling through the air
  // as a particle instead, see particles.spawnToque).
  if (!stunned) {
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(0, -58, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-10, -64, 10, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -64, 10, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-16, -52, 32, 6);
  }
  ctx.restore();
  if (stunned) {
    // v8: dazed — three gold stars circling his bare head, DAZED! above.
    for (let i = 0; i < 3; i++) {
      const a = time * 0.09 + (i * Math.PI * 2) / 3;
      outlineText(ctx, '★', c.x + Math.cos(a) * 30, c.y - 72 + Math.sin(a) * 10, 20, '#ffd97d');
    }
    outlineText(ctx, 'DAZED!', c.x, c.y - 106, 20, '#ffd97d');
  } else if (c.exclaimT > 0) {
    outlineText(ctx, winding ? '!' : '!', c.x, c.y - 96, winding ? 52 : 40, winding ? '#ff5a3c' : '#ffd97d');
  } else if (c.state === 'chase') {
    outlineText(ctx, 'GRR!', c.x, c.y - 92, 22, '#ff8a7a');
  }
  if (winding) {
    outlineText(ctx, 'CLEAVER INCOMING — JUMP!', c.x, c.y - 128, 18, '#ff5a3c');
  }
}

// A cleaver the Chef hurled: spinning steel, mid-flight.
export function drawChefKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.rot);
  ctx.fillStyle = '#cfd6dd';
  ctx.fillRect(-5, -20, 10, 26);
  ctx.beginPath();
  ctx.moveTo(-5, 6);
  ctx.lineTo(5, 6);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b1f0e';
  ctx.fillRect(-4, -28, 8, 9);
  ctx.restore();
}

// A thrown decoy kernel, sitting on the ground waiting for the dog.
export function drawDecoyCorn(ctx, d) {
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d99a1f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A falling dinner plate: white china, gold rim, spinning as it drops.
export function drawFallingPlate(ctx, p) {
  if (p.warn > 0) {
    if (Math.floor(p.warn / 4) % 2 === 0) {
      outlineText(ctx, '!', p.x, 70, 34, '#ff5a3c');
    }
    return;
  }
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2b134';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A hunter's vision cone on the floor: amber while patrolling, red when
// chasing. What the cone covers, the hunter can see.
export function drawVisionCone(ctx, x, y, dir, len, chasing) {
  const halfAngle = 0.38;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = chasing ? 'rgba(255,90,60,0.16)' : 'rgba(255,217,125,0.10)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const base = dir > 0 ? 0 : Math.PI;
  ctx.arc(0, 0, len, base - halfAngle, base + halfAngle);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = chasing ? 'rgba(255,90,60,0.35)' : 'rgba(255,217,125,0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(base - halfAngle) * len, Math.sin(base - halfAngle) * len);
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(base + halfAngle) * len, Math.sin(base + halfAngle) * len);
  ctx.stroke();
  ctx.restore();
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
  const cool = o.hot === false;
  ctx.save();
  // Heat glow on the floor — none while the oven is in its cool window.
  if (!cool) {
    const glow = ctx.createRadialGradient(
      o.x + o.w / 2, GROUND_Y, 10,
      o.x + o.w / 2, GROUND_Y, 130,
    );
    glow.addColorStop(0, 'rgba(255,120,30,0.5)');
    glow.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(o.x - 90, GROUND_Y - 90, o.w + 180, 90);
  }
  // Oven body.
  ctx.fillStyle = '#4a4a55';
  roundRect(ctx, o.x, o.y, o.w, o.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2e2e36';
  roundRect(ctx, o.x + 12, o.y + 34, o.w - 24, o.h - 46, 6);
  ctx.fill();
  if (cool) {
    // Cool window: dim embers, a COOL! sign — run straight across.
    ctx.fillStyle = '#5a4a55';
    roundRect(ctx, o.x + 20, o.y + 42, o.w - 40, o.h - 54, 6);
    ctx.fill();
    ctx.fillStyle = '#7fd8ff';
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2 - 14, o.y + o.h - 30, 5, 0, Math.PI * 2);
    ctx.arc(o.x + o.w / 2 + 12, o.y + o.h - 40, 4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'COOL!', o.x + o.w / 2, o.y + 18, 16, '#7fd8ff');
  } else {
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
  }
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
  const k = s.big ? 1.4 : 1;
  ctx.save();
  ctx.strokeStyle = '#3b1f0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s.pivotX, s.pivotY);
  ctx.lineTo(s.bladeX, s.bladeY);
  ctx.stroke();
  if (s.big) {
    // The chandelier itself, hanging above the blade.
    ctx.fillStyle = '#f2b134';
    ctx.beginPath();
    ctx.arc(s.pivotX, s.pivotY + 26, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd97d';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(s.pivotX + i * 18, s.pivotY + 18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.translate(s.bladeX, s.bladeY);
  ctx.rotate(s.angle);
  ctx.fillStyle = '#cfd6dd';
  ctx.beginPath();
  ctx.moveTo(-8 * k, -26 * k);
  ctx.lineTo(8 * k, -26 * k);
  ctx.lineTo(0, 26 * k);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-6 * k, -42 * k, 12 * k, 18 * k);
  ctx.restore();
}

export function drawGate(ctx, level) {
  const gx = level.gateX;
  const label =
    level.index === 3
      ? 'OPEN WINDOW — FREEDOM!'
      : level.index === 2
        ? 'DINING ROOM →'
        : 'FOREST GATE';
  ctx.save();
  if (level.index === 3) {
    // The finale's exit is an open window to the night, not a gate.
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(gx - 8, GROUND_Y - 190, 130, 190);
    ctx.fillStyle = '#1a2340';
    ctx.fillRect(gx + 4, GROUND_Y - 178, 106, 166);
    ctx.fillStyle = '#ffd97d';
    ctx.beginPath();
    ctx.arc(gx + 82, GROUND_Y - 140, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    for (const [sx, sy] of [[30, -160], [90, -120], [50, -100], [100, -160]]) {
      ctx.beginPath();
      ctx.arc(gx + sx, GROUND_Y + sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(gx + 57, GROUND_Y - 178);
    ctx.lineTo(gx + 57, GROUND_Y - 12);
    ctx.moveTo(gx + 4, GROUND_Y - 95);
    ctx.lineTo(gx + 110, GROUND_Y - 95);
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    roundRect(ctx, gx - 50, GROUND_Y - 240, 210, 34, 8);
    ctx.fill();
    text(ctx, label, gx + 55, GROUND_Y - 223, 13, '#3b1f0e', 'center', 'bold');
    ctx.restore();
    return;
  }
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

  // Sun (outdoors only) — parked clear of the title panel.
  if (level.index !== 2 && level.index !== 3) {
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(905, 64, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,125,0.35)';
    ctx.beginPath();
    ctx.arc(905, 64, 60, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parallax clouds drifting over the farmyard and barn (two depths).
  if (level.index === 0 || level.index === 1) {
    ctx.fillStyle = 'rgba(255,243,214,0.55)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 260 + 140 - camX * 0.12 - time * 0.08) % 1100 + 1100) % 1100 - 60;
      const cy = 70 + (i % 3) * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, cy + 4, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Far hills (outdoors only — the kitchen and dining room are interiors).
  if (level.index !== 2 && level.index !== 3) {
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
  } else if (level.index === 2) {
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
  } else {
    // Dining room: wainscot, and the long Thanksgiving table with its white
    // cloth, candles and one EMPTY platter — the main course has escaped.
    ctx.fillStyle = 'rgba(59,31,14,0.25)';
    ctx.fillRect(0, 330, VIEW_W, 10);
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(0, 430, VIEW_W, 14);
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(0, 444, VIEW_W, 26);
    ctx.fillStyle = '#e8dcc0';
    for (let tx = 20; tx < VIEW_W; tx += 120) {
      ctx.fillRect(tx, 444, 4, 26);
    }
    // Candles and place settings along the table.
    for (let tx = 70; tx < VIEW_W; tx += 150) {
      ctx.fillStyle = '#f2b134';
      ctx.fillRect(tx, 418, 5, 16);
      ctx.fillStyle = '#ffd97d';
      ctx.beginPath();
      ctx.arc(tx + 2, 414, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath();
      ctx.ellipse(tx + 34, 452, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // The empty platter in the middle of the table.
    ctx.fillStyle = '#cfd6dd';
    ctx.beginPath();
    ctx.ellipse(VIEW_W / 2, 456, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8a95';
    ctx.beginPath();
    ctx.ellipse(VIEW_W / 2, 456, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'EMPTY!', VIEW_W / 2, 428, 13, '#ffd97d');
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
    } else if (d.kind === 'painting') {
      // Framed painting of a very smug-looking roast turkey (ironic).
      ctx.fillStyle = '#f2b134';
      ctx.fillRect(sx - 42, 190, 94, 110);
      ctx.fillStyle = '#3b1f0e';
      ctx.fillRect(sx - 34, 198, 78, 94);
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.ellipse(sx + 5, 252, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a05b';
      ctx.beginPath();
      ctx.arc(sx + 24, 232, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c1272d';
      ctx.beginPath();
      ctx.ellipse(sx + 30, 240, 2, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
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
    // Big checkerboard tiles: they read at a glance when the screenshot is
    // shrunk, and they compress far better than a fine checker.
    ctx.fillStyle = 'rgba(255,243,214,0.16)';
    for (let ty = GROUND_Y; ty < VIEW_H; ty += 46) {
      for (let tx = ((ty / 46) % 2 === 0 ? 0 : 46) - 46; tx < VIEW_W; tx += 92) {
        ctx.fillRect(tx, ty, 46, 46);
      }
    }
  }
  if (level.index === 3) {
    // A red carpet runner down the dining room floor.
    ctx.fillStyle = '#8a2e2e';
    ctx.fillRect(0, GROUND_Y + 40, VIEW_W, 52);
    ctx.fillStyle = '#f2b134';
    ctx.fillRect(0, GROUND_Y + 40, VIEW_W, 4);
    ctx.fillRect(0, GROUND_Y + 88, VIEW_W, 4);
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
  text(
    ctx,
    `STAGE ${g.stageIndex + 1}/4${g.night > 1 ? ' · NIGHT ' + g.night : ''}`,
    VIEW_W - 20, 22, 18, '#fff3d6', 'right',
  );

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
  roundRect(ctx, 200, 38, 120, 10, 5);
  ctx.fill();
  ctx.fillStyle = g.turkey.stamina > 25 ? '#7bc96f' : '#e36414';
  roundRect(ctx, 200, 38, 120 * (g.turkey.stamina / 100), 10, 5);
  ctx.fill();
  text(ctx, 'SPRINT', 326, 44, 12, '#fff3d6', 'left');

  // Noise meter: loud turkeys get heard. Green quiet, red "he's coming".
  const noise = g.noise ? g.noise.level : 0;
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  roundRect(ctx, 380, 38, 90, 10, 5);
  ctx.fill();
  ctx.fillStyle = noise >= 70 ? '#c1272d' : noise >= 40 ? '#f2b134' : '#7bc96f';
  roundRect(ctx, 380, 38, 90 * Math.min(1, noise / 100), 10, 5);
  ctx.fill();
  text(ctx, 'NOISE', 476, 44, 12, '#fff3d6', 'left');

  // Dash cooldown.
  if (g.dash) {
    const ready = g.dash.ready;
    ctx.fillStyle = 'rgba(255,243,214,0.25)';
    roundRect(ctx, 540, 38, 60, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#7fd8ff';
    roundRect(ctx, 540, 38, 60 * (ready ? 1 : g.dash.recharge), 10, 5);
    ctx.fill();
    text(ctx, 'DASH (X)', 606, 44, 12, ready ? '#7fd8ff' : '#fff3d6', 'left');
  }
  if (g.pickups) {
    text(ctx, `DECOY x${g.pickups.count} (C)`, 690, 44, 12, '#ffd97d', 'left');
  }
  // Feather shield carried? Show it — one free hit in the pocket.
  if (g.turkey.shield) {
    text(ctx, 'SHIELD!', 690, 22, 12, '#7fd8ff', 'left');
  }

  // Combo badge.
  if (g.combo >= 2) {
    ctx.fillStyle = '#f2b134';
    roundRect(ctx, 800, 34, 110, 18, 9);
    ctx.fill();
    text(ctx, `COMBO x${g.combo}`, 855, 44, 13, '#3b1f0e');
  }

  // Context hints.
  if (g.turkey.hidden) {
    ctx.fillStyle = '#7bc96f';
    roundRect(ctx, VIEW_W / 2 - 90, 62, 180, 26, 13);
    ctx.fill();
    text(ctx, 'HIDDEN IN THE HAY!', VIEW_W / 2, 76, 15, '#1a3a1a');
  } else if (g.turkey.sliding) {
    ctx.fillStyle = '#f2b134';
    roundRect(ctx, VIEW_W / 2 - 100, 62, 200, 26, 13);
    ctx.fill();
    text(ctx, `GRAVY SLIDE! ${Math.ceil(g.turkey.slideT / 60)}s`, VIEW_W / 2, 76, 15, '#3b1f0e');
  } else if (g.chef && g.chef.active && g.chef.state === 'windup') {
    ctx.fillStyle = '#ff5a3c';
    roundRect(ctx, VIEW_W / 2 - 130, 62, 260, 26, 13);
    ctx.fill();
    text(ctx, 'THE CHEF IS THROWING! JUMP!', VIEW_W / 2, 76, 15, '#fff3d6');
  } else if (g.dog && g.dog.active && g.dog.state === 'chase') {
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, VIEW_W / 2 - 110, 62, 220, 26, 13);
    ctx.fill();
    text(ctx, 'DOG ON YOUR TAIL! (C = decoy)', VIEW_W / 2, 76, 15, '#fff3d6');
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
  drawTurkey(ctx, { ...g.turkey, x: 110, y: GROUND_Y - 26, vx: 0, facing: 1, onGround: true, animT: t, invuln: 0 }, t);
  drawFarmer(ctx, { ...g.farmer, x: 855, y: GROUND_Y - 42, dir: -1, state: 'patrol', animT: t, exclaimT: 0 }, t);
  drawCorn(ctx, { x: 700, y: 340, bob: 0 }, t);
  drawPumpkin(ctx, { x: 40, s: 26 });
  drawPumpkin(ctx, { x: 915, s: 22 });

  // Title block.
  ctx.fillStyle = 'rgba(26,15,8,0.55)';
  roundRect(ctx, 110, 56, 740, 190, 18);
  ctx.fill();
  outlineText(ctx, 'GOBBLE DASH', VIEW_W / 2, 118, 72, '#ffd97d');
  text(ctx, 'THE GREAT TURKEY ESCAPE', VIEW_W / 2, 172, 26, '#f2b134');
  text(ctx, 'Thanksgiving is coming. Do NOT be dinner.', VIEW_W / 2, 208, 19, '#fff3d6');
  if (g.best > 0) {
    text(ctx, `★ BEST ESCAPE: ${g.best} ★`, VIEW_W / 2, 234, 17, '#ffd97d');
  } else {
    text(ctx, '★ NEW: OUTWIT THE CHEF — DODGE 2 CLEAVERS, HE TRIPS! +500 ★', VIEW_W / 2, 234, 15, '#7fd8ff');
  }

  // Difficulty select: three buttons (click, or press 1 / 2 / 3).
  const diffs = ['farmhand', 'farmer', 'thanksgiving'];
  const labels = ['1 · FARMHAND', '2 · FARMER', '3 · THANKSGIVING DAY'];
  g.difficultyButtons = [];
  for (let i = 0; i < 3; i++) {
    const bw = 190;
    const bx = VIEW_W / 2 - 295 + i * 200;
    const by = 262;
    const selected = g.difficulty === diffs[i];
    ctx.fillStyle = selected ? '#c1272d' : 'rgba(26,15,8,0.65)';
    roundRect(ctx, bx, by, bw, 34, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97d' : 'rgba(255,243,214,0.5)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, bx, by, bw, 34, 10);
    ctx.stroke();
    text(ctx, labels[i], bx + bw / 2, by + 18, 14, selected ? '#fff3d6' : '#ffd97d');
    g.difficultyButtons.push({ x: bx, y: by, w: bw, h: 34, key: diffs[i] });
  }

  // Start button.
  const pulse = 1 + Math.sin(t / 12) * 0.04;
  ctx.save();
  ctx.translate(VIEW_W / 2, 330);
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
  g.startButton = { x: VIEW_W / 2 - 150, y: 302, w: 300, h: 56 };

  // How-to panel: dark strip behind the control lines so they read over the
  // barn, the fences and the sunset — plus the new moves.
  ctx.fillStyle = 'rgba(26,15,8,0.6)';
  roundRect(ctx, 150, 368, 660, 140, 14);
  ctx.fill();
  text(ctx, 'ARROWS / WASD — run     SPACE — jump     SHIFT — sprint', VIEW_W / 2, 388, 16, '#fff3d6');
  text(ctx, 'X — DASH (burst + i-frames)     C — throw corn decoy', VIEW_W / 2, 410, 16, '#7fd8ff');
  text(ctx, 'GRAVY = slippery speed slide     GOLDEN CORN +50 (but LOUD!)', VIEW_W / 2, 432, 16, '#f2b134');
  text(ctx, 'Hold DOWN in a haystack to hide — the dog smells you up close', VIEW_W / 2, 454, 16, '#fff3d6');
  text(ctx, 'Stage 4: dodge 2 of THE CHEF\u2019s cleavers and he TRIPS — CHEF OUTWITTED! +500', VIEW_W / 2, 476, 16, '#ff8a7a');
  text(ctx, 'P — pause     M — mute     Escape all 4 stages to live!', VIEW_W / 2, 498, 15, 'rgba(255,243,214,0.8)');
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
  text(ctx, `Best combo  x${g.bestCombo}     Stages cleared  ${g.stagesCleared}/4`, VIEW_W / 2, 326, 18, '#fff3d6');
  if (g.score >= g.best && g.score > 0) {
    text(ctx, '★ NEW BEST SCORE! ★', VIEW_W / 2, 352, 18, '#ffd97d');
  }
  if (escaped) {
    // Thanksgiving Eve: run it back, harder, for a bigger score.
    text(ctx, `Press N — NIGHT ${g.night + 1}: harder farmer, faster knives, score x${(1 + 0.5 * g.night).toFixed(1)}`, VIEW_W / 2, 392, 16, '#7fd8ff');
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
  // Vision cones on the floor — what the cone covers, the hunter can see.
  if (g.farmer) {
    drawVisionCone(ctx, g.farmer.x, GROUND_Y - 4, g.farmer.dir, 300, g.farmer.state === 'chase' || g.farmer.state === 'alert');
  }
  if (g.dog && g.dog.active) {
    drawVisionCone(ctx, g.dog.x, GROUND_Y - 4, g.dog.dir, 220, g.dog.state === 'chase');
  }
  for (const h of g.level.haystacks) drawHaystack(ctx, h);
  for (const c of g.level.obstacles) drawCrate(ctx, c);
  if (g.level.index !== 2 && g.level.index !== 3) {
    for (const p of g.level.pumpkins) drawPumpkin(ctx, p);
  }
  for (const o of g.hazards.ovens) drawKitchenOven(ctx, o, g.time);
  drawGate(ctx, g.level);
  for (const c of g.level.corns) if (!c.taken) drawCorn(ctx, c, g.time);
  for (const c of g.level.golden || []) if (!c.taken) drawGoldenCorn(ctx, c, g.time);
  for (const s of g.level.shields || []) if (!s.taken) drawShieldPickup(ctx, s, g.time);
  for (const gv of g.level.gravy || []) if (!gv.taken) drawGravyPickup(ctx, gv, g.time);
  if (g.pickups) for (const d of g.pickups.decoys) drawDecoyCorn(ctx, d);
  for (const k of g.hazards.falling) drawFallingKnife(ctx, k);
  for (const p of g.hazards.plates || []) drawFallingPlate(ctx, p);
  drawSwingKnife(ctx, g.hazards.swing);
  drawFarmer(ctx, g.farmer, g.time);
  if (g.dog && g.dog.active) drawDog(ctx, g.dog, g.time);
  if (g.chef && g.chef.active) {
    drawChef(ctx, g.chef, g.time);
    for (const k of g.chef.knives) drawChefKnife(ctx, k);
  }
  drawTurkey(ctx, g.turkey, g.time);
  g.particles.draw(ctx, camX);
  ctx.restore();

  // Red vignette while spotted or chased — the alarm you can see.
  // (Frozen screenshot states compose without it: it is a transient
  // full-screen tint, and it muddies a shrunk screenshot.)
  const hunted =
    !g.noVignette &&
    (g.farmer.state === 'chase' || g.farmer.state === 'alert' ||
      (g.dog && g.dog.active && g.dog.state === 'chase'));
  if (hunted) {
    const pulse = 0.22 + Math.sin(g.time / 9) * 0.08;
    const vg = ctx.createRadialGradient(
      VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.35,
      VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.75,
    );
    vg.addColorStop(0, 'rgba(193,39,45,0)');
    vg.addColorStop(1, `rgba(193,39,45,${pulse})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  drawHud(ctx, g);
  drawBanner(ctx, g.banner);

  // Near-miss slow-mo flash: a white beat that says "that was CLOSE".
  if (g.flash > 0) {
    ctx.fillStyle = `rgba(255,243,214,${Math.min(0.35, g.flash / 24)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  // Pause overlay: the game frozen, the how-to right there.
  if (g.paused) {
    ctx.fillStyle = 'rgba(26,15,8,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    outlineText(ctx, 'PAUSED', VIEW_W / 2, 170, 56, '#ffd97d');
    text(ctx, 'The turkey catches its breath.', VIEW_W / 2, 222, 20, '#fff3d6');
    ctx.fillStyle = 'rgba(26,15,8,0.6)';
    roundRect(ctx, VIEW_W / 2 - 260, 260, 520, 150, 14);
    ctx.fill();
    text(ctx, 'ARROWS / WASD — run     SPACE — jump     SHIFT — sprint', VIEW_W / 2, 284, 16, '#fff3d6');
    text(ctx, 'X — dash     C — throw corn decoy     GRAVY = speed slide', VIEW_W / 2, 308, 16, '#fff3d6');
    text(ctx, 'Golden corn pays +50 but it is LOUD — the farmer hears it', VIEW_W / 2, 332, 16, '#ffd97d');
    text(ctx, 'Stage 4: dodge 2 of THE CHEF\u2019s cleavers and he TRIPS — OUTWITTED! +500', VIEW_W / 2, 356, 16, '#ff8a7a');
    text(ctx, 'P / Esc — resume     M — mute', VIEW_W / 2, 380, 16, '#fff3d6');
  }
  ctx.restore();
}
