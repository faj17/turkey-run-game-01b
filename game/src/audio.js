// audio.js — synthesized WebAudio sounds and a light music loop.
// No audio files: every sound is built from oscillators and noise.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
  tone(freq, dur, type, vol, slideTo, delay) {
    if (this.muted) return;
    const ctx = this.ensure(); if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.15, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  noise(dur, vol, delay) {
    if (this.muted) return;
    const ctx = this.ensure(); if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const g = ctx.createGain(); g.gain.value = vol || 0.12;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t0);
  }
  gobble() {
    this.tone(320, 0.09, 'square', 0.12, 180);
    this.tone(300, 0.09, 'square', 0.12, 170, 0.1);
    this.tone(340, 0.12, 'square', 0.12, 190, 0.2);
  }
  jump() { this.tone(280, 0.18, 'sine', 0.14, 620); }
  dash() { this.noise(0.18, 0.14); this.tone(500, 0.15, 'sawtooth', 0.06, 900); }
  coin() { this.tone(880, 0.09, 'sine', 0.14); this.tone(1320, 0.16, 'sine', 0.14, null, 0.08); }
  hurt() { this.tone(220, 0.25, 'sawtooth', 0.16, 90); this.noise(0.2, 0.12); }
  alert() {
    this.tone(660, 0.12, 'square', 0.14);
    this.tone(660, 0.12, 'square', 0.14, null, 0.14);
    this.tone(880, 0.2, 'square', 0.14, null, 0.28);
  }
  caught() {
    [392, 311, 233, 175].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.16, null, i * 0.22));
  }
  escape() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.16, null, i * 0.14));
    this.tone(1319, 0.5, 'sine', 0.12, null, 0.6);
  }
  step() { this.noise(0.05, 0.05); }
  startMusic() {
    if (this.musicTimer || this.muted) return;
    const notes = [262, 330, 392, 330, 294, 392, 440, 392];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const f = notes[this.musicStep % notes.length];
      this.tone(f, 0.22, 'triangle', 0.045);
      this.musicStep++;
    }, 240);
  }
  stopMusic() { if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; } }
}
