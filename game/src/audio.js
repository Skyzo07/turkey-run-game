// Gobble Dash — all sound is WebAudio oscillators. No audio files, no network.
// One job: gobbles, alarms, jingles and a little plucky tune.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Browsers only let audio start after a user gesture; call from any click/key.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  // A short tone with a pitch slide and a quick fade.
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // The turkey's signature: three quick descending clucks.
  gobble() {
    if (!this.ctx || this.muted) return;
    [520, 430, 340].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.09, 'square', 0.12, f * 0.7), i * 70);
    });
  }

  // Corn pickup blip — pitch climbs with the combo.
  pickup(combo) {
    const base = 620 + Math.min(combo, 12) * 35;
    this.tone(base, 0.09, 'triangle', 0.18, base * 1.4);
    this.tone(base * 2, 0.07, 'sine', 0.08, base * 2.2);
  }

  // Farmer spots you: two-note alarm.
  alarm() {
    this.tone(880, 0.14, 'sawtooth', 0.16, 880);
    setTimeout(() => this.tone(1108, 0.18, 'sawtooth', 0.16, 1108), 140);
  }

  // A hit: low thud plus a squawk.
  thud() {
    this.tone(140, 0.22, 'sine', 0.3, 55);
    this.tone(300, 0.12, 'square', 0.1, 140);
  }

  // Stage clear: rising major arpeggio.
  jingle() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.16, 'triangle', 0.18), i * 110);
    });
  }

  // Escaped: a little fanfare.
  fanfare() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.2, 'triangle', 0.2), i * 130);
    });
  }

  // Caught: a sad descending sting.
  sting() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.28, 'sawtooth', 0.12), i * 160);
    });
  }

  jump() {
    this.tone(280, 0.1, 'sine', 0.1, 520);
  }

  hide() {
    this.tone(500, 0.12, 'sine', 0.08, 240);
  }

  // The farm dog: two sharp barks.
  bark() {
    this.tone(320, 0.08, 'square', 0.14, 180);
    setTimeout(() => this.tone(300, 0.09, 'square', 0.14, 160), 110);
  }

  // Dash whoosh: air rushing past.
  dash() {
    this.tone(900, 0.18, 'sine', 0.16, 180);
    this.tone(1400, 0.1, 'triangle', 0.06, 500);
  }

  // Feather shield shattering: a bright metallic clink.
  shieldBreak() {
    this.tone(1250, 0.12, 'triangle', 0.2, 900);
    setTimeout(() => this.tone(830, 0.16, 'triangle', 0.16, 500), 90);
  }

  // Gravy slide: a slippery speed boost, 8 seconds of outrunning everyone.
  gravy() {
    [660, 880, 1108, 1320].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.1, 'triangle', 0.14, f * 1.3), i * 60);
    });
  }

  // The Chef hurls a cleaver: a descending whistle.
  chefThrow() {
    this.tone(1200, 0.3, 'sawtooth', 0.12, 300);
  }

  // The Chef winds up: a low warning grumble.
  chefWindup() {
    this.tone(180, 0.3, 'square', 0.12, 120);
  }
  golden() {
    [880, 1174, 1568].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.14, 'triangle', 0.18), i * 80);
    });
    this.gobble();
  }

  // A gentle plucky loop — a different motif per stage, so the farmyard,
  // the barn, the kitchen and the dining room each sound like themselves.
  startMusic(stageIndex) {
    this.stopMusic();
    if (!this.ctx) return;
    const motifs = [
      { notes: [262, 294, 330, 392, 440, 392, 330, 294], tempo: 300 },
      { notes: [220, 262, 294, 330, 392, 330, 294, 262], tempo: 260 },
      { notes: [262, 311, 330, 392, 466, 392, 330, 311], tempo: 220 },
      { notes: [330, 392, 440, 523, 440, 392, 330, 294], tempo: 240 },
    ];
    const motif = motifs[stageIndex] || motifs[0];
    this.musicStep = 0;
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const n = motif.notes[this.musicStep % motif.notes.length];
      this.tone(n, 0.22, 'triangle', 0.05);
      if (this.musicStep % 4 === 0) this.tone(n / 2, 0.3, 'sine', 0.05);
      this.musicStep += 1;
    }, motif.tempo);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
