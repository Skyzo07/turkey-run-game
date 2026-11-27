// Gobble Dash — the noise meter: how loud the turkey is being.
// One job: track sound, and tell the hunters when they hear it. Sprinting,
// jumping, dashing and golden corn are loud; standing still is quiet. When
// the meter crosses the heard line, the farmer comes to investigate the
// turkey's position even without seeing it; at full blast he is alerted.
import {
  NOISE_ALARM,
  NOISE_DECAY,
  NOISE_HEARD,
  NOISE_MAX,
} from './config.js';

export class NoiseMeter {
  constructor() {
    this.level = 0;
    this.prev = 0;
  }

  reset() {
    this.level = 0;
    this.prev = 0;
  }

  add(n) {
    this.level = Math.min(NOISE_MAX, this.level + n);
  }

  // Decay every frame; returns 'heard' the first frame the meter crosses
  // the heard line, 'alarm' when it tops out, else null. Crossings are
  // judged against the previous frame's level, because the jumps that cause
  // them (a golden corn, a dash) happen in add() between updates.
  update() {
    const before = this.prev;
    this.level = Math.max(0, this.level - NOISE_DECAY);
    let event = null;
    if (this.level >= NOISE_ALARM && before < NOISE_ALARM) event = 'alarm';
    else if (this.level >= NOISE_HEARD && before < NOISE_HEARD) event = 'heard';
    this.prev = this.level;
    return event;
  }

  get heard() {
    return this.level >= NOISE_HEARD;
  }

  get alarm() {
    return this.level >= NOISE_ALARM;
  }
}
