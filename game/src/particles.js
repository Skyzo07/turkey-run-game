// Gobble Dash — juice: feathers, dust, sparkles, drifting leaves, screen shake.
// One job: make every hit, pickup and narrow escape feel like something.
export class Particles {
  constructor() {
    this.list = [];
    this.shakeMag = 0;
  }

  addShake(mag) {
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  shakeOffset() {
    if (this.shakeMag < 0.3) return { x: 0, y: 0 };
    const x = (Math.random() - 0.5) * this.shakeMag;
    const y = (Math.random() - 0.5) * this.shakeMag;
    this.shakeMag *= 0.86;
    return { x, y };
  }

  spawnFeathers(x, y, n) {
    const colors = ['#8a5a2b', '#6b4423', '#d95d39', '#f2b134', '#fff3d6'];
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'feather',
        x,
        y,
        vx: (Math.random() - 0.5) * 4,
        vy: -Math.random() * 3 - 1,
        life: 50 + Math.random() * 30,
        size: 4 + Math.random() * 5,
        color: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
      });
    }
  }

  spawnDust(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'dust',
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -Math.random() * 0.8,
        life: 22 + Math.random() * 14,
        size: 3 + Math.random() * 5,
        color: '#d9b380',
        rot: 0,
        vr: 0,
      });
    }
  }

  spawnSparkle(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'sparkle',
        x,
        y,
        vx: (Math.random() - 0.5) * 2.4,
        vy: (Math.random() - 0.5) * 2.4,
        life: 18 + Math.random() * 10,
        size: 2 + Math.random() * 3,
        color: '#ffd97d',
        rot: 0,
        vr: 0,
      });
    }
  }

  // The farmer's straw hat, knocked clean off by a near miss.
  spawnHat(x, y) {
    this.list.push({
      kind: 'hat',
      x,
      y,
      vx: (Math.random() - 0.5) * 2 + 2,
      vy: -4 - Math.random() * 2,
      life: 70,
      size: 20,
      color: '#f2b134',
      rot: 0,
      vr: 0.25,
    });
  }

  // v8: the Chef's white toque, knocked clean off when he trips.
  spawnToque(x, y) {
    this.list.push({
      kind: 'toque',
      x,
      y,
      vx: 1 + Math.random() * 2,
      vy: -6 - Math.random() * 2,
      life: 110,
      size: 18,
      color: '#fff3d6',
      rot: 0,
      vr: 0.3,
    });
  }

  spawnLeaves(x, y, n) {
    const colors = ['#d95d39', '#f2b134', '#e36414', '#c1272d'];
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'leaf',
        x: x + Math.random() * 960,
        y,
        vx: -0.4 - Math.random() * 0.8,
        vy: 0.4 + Math.random() * 0.6,
        life: 400,
        size: 4 + Math.random() * 4,
        color: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.08,
      });
    }
  }

  update() {
    for (const p of this.list) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.kind === 'feather') p.vy += 0.05;
      if (p.kind === 'hat') p.vy += 0.25;
      if (p.kind === 'dust') p.vy -= 0.01;
      p.life -= 1;
    }
    this.list = this.list.filter((p) => p.life > 0 && p.y < 640);
  }

  draw(ctx, camX) {
    for (const p of this.list) {
      const a = Math.max(0, Math.min(1, p.life / 30));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x - camX, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'hat') {
        // A little straw hat, tumbling end over end.
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.ellipse(0, -p.size * 0.2, p.size * 0.5, p.size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'toque') {
        // v8: the Chef's tall white toque, tumbling through the air.
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-p.size * 0.5, -p.size * 0.4, p.size * 0.45, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.ellipse(p.size * 0.5, -p.size * 0.4, p.size * 0.45, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8dcc0';
        ctx.fillRect(-p.size * 0.8, -p.size * 0.1, p.size * 1.6, p.size * 0.3);
      } else if (p.kind === 'feather' || p.kind === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
