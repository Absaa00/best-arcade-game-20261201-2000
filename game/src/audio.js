// Synthesised sound effects (WebAudio oscillators only — no audio files, no network).
// SPDX-License-Identifier: MIT

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  blip(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  shoot() { this.blip(720, 0.07, 'square', 0.045, 240); }
  hit() { this.blip(180, 0.08, 'sawtooth', 0.07, 90); }
  kill() { this.blip(520, 0.16, 'triangle', 0.09, 60); }
  orb() { this.blip(980, 0.09, 'sine', 0.06, 1500); }
  relic() { this.blip(440, 0.22, 'sine', 0.09, 1320); }
  hurt() { this.blip(140, 0.3, 'sawtooth', 0.12, 40); }
  waveClear() {
    this.blip(523, 0.12, 'sine', 0.09);
    setTimeout(() => this.blip(659, 0.12, 'sine', 0.09), 110);
    setTimeout(() => this.blip(784, 0.2, 'sine', 0.09), 220);
  }
  bossWarn() { this.blip(98, 0.5, 'sawtooth', 0.11, 55); }
  gameOver() {
    this.blip(392, 0.25, 'triangle', 0.1, 330);
    setTimeout(() => this.blip(311, 0.25, 'triangle', 0.1, 262), 240);
    setTimeout(() => this.blip(233, 0.5, 'triangle', 0.1, 110), 480);
  }
}
