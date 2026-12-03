/**
 * Eco Village – Web Audio API Sound Synthesizer
 * Generates crisp, pleasant sound effects without external audio file dependencies.
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.AudioManager = class AudioManager {
  constructor(storage) {
    this.storage = storage;
    this.ctx = null;
    this.masterGain = null;
    const settings = storage.data.settings;
    this.enabled = settings.soundEnabled !== false;
    this.volume = typeof settings.volume === "number" ? settings.volume : 0.75;
  }

  ensureContext() {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    this.storage.updateSettings({ soundEnabled: this.enabled });
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.02);
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    if (this.enabled) this.playClick();
    return this.enabled;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    this.storage.updateSettings({ volume: this.volume });
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.02);
    }
  }

  playTone({ freq = 440, endFreq = null, type = "sine", duration = 0.14, gain = 0.2, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone({ freq: 520, endFreq: 640, type: "triangle", duration: 0.06, gain: 0.14 });
  }

  playCollect() {
    this.playTone({ freq: 587, endFreq: 880, type: "sine", duration: 0.12, gain: 0.18 });
    this.playTone({ freq: 880, endFreq: 1175, type: "triangle", duration: 0.11, gain: 0.12, delay: 0.05 });
  }

  playDeliver() {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: "triangle", duration: 0.16, gain: 0.15, delay: idx * 0.055 });
    });
  }

  playActivate() {
    this.playTone({ freq: 330, endFreq: 660, type: "sine", duration: 0.16, gain: 0.18 });
    this.playTone({ freq: 987.77, type: "triangle", duration: 0.18, gain: 0.13, delay: 0.09 });
  }

  playPlant() {
    this.playTone({ freq: 180, endFreq: 120, type: "triangle", duration: 0.1, gain: 0.2 });
    this.playTone({ freq: 440, endFreq: 659, type: "sine", duration: 0.18, gain: 0.16, delay: 0.07 });
    this.playTone({ freq: 880, type: "sine", duration: 0.15, gain: 0.1, delay: 0.14 });
  }

  playClean() {
    this.playTone({ freq: 400, endFreq: 900, type: "sine", duration: 0.2, gain: 0.16 });
    this.playTone({ freq: 1046.5, type: "triangle", duration: 0.15, gain: 0.12, delay: 0.1 });
  }

  playHazard() {
    this.playTone({ freq: 170, endFreq: 85, type: "sawtooth", duration: 0.22, gain: 0.16 });
  }

  playOverflow() {
    this.playTone({ freq: 320, endFreq: 210, type: "triangle", duration: 0.16, gain: 0.14 });
  }

  playLevelComplete() {
    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((f, idx) => {
      this.playTone({
        freq: f,
        type: "triangle",
        duration: idx === melody.length - 1 ? 0.42 : 0.18,
        gain: 0.18,
        delay: idx * 0.1
      });
    });
  }

  playGameOver() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: "sine", duration: 0.25, gain: 0.16, delay: idx * 0.13 });
    });
  }
};
