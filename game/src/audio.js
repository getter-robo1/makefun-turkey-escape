// Turkey Trot — sound, synthesized with WebAudio. No audio files: every
// effect is a few oscillator notes, so the game ships no assets and plays
// with the network off. Audio starts only after a first key press or click.

const AudioSys = {
  ctx: null,
  muted: false,

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch (e) {
      this.ctx = null;
    }
  },

  tone(freq, seconds, type, volume, slideTo) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + seconds);
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  },

  jump() {
    this.tone(320, 0.16, 'square', 0.07, 640);
  },

  land() {
    this.tone(140, 0.08, 'triangle', 0.06, 90);
  },

  pickup() {
    this.tone(660, 0.09, 'sine', 0.11, 990);
  },

  feather() {
    this.tone(523, 0.12, 'sine', 0.11);
    setTimeout(() => this.tone(784, 0.14, 'sine', 0.11), 90);
    setTimeout(() => this.tone(1046, 0.18, 'sine', 0.10), 180);
  },

  nearMiss() {
    this.tone(880, 0.07, 'triangle', 0.08, 1320);
  },

  hit() {
    this.tone(220, 0.25, 'sawtooth', 0.14, 70);
    this.tone(110, 0.3, 'square', 0.09, 55);
  },

  stageUp() {
    this.tone(392, 0.12, 'triangle', 0.10);
    setTimeout(() => this.tone(523, 0.16, 'triangle', 0.10), 110);
  },

  caught() {
    [330, 262, 196, 131].forEach((f, i) => setTimeout(() => this.tone(f, 0.28, 'sawtooth', 0.10), i * 170));
  },

  escaped() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.11), i * 120));
  },

  click() {
    this.tone(700, 0.05, 'sine', 0.07, 900);
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
