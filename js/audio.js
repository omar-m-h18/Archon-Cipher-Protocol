/**
 * Cipher Protocol - Procedural Web Audio Engine
 * Zero external audio files (.mp3/.wav). Generated 100% via native Web Audio API.
 */
class CyberAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.3, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 0.3, this.ctx.currentTime);
    }
  }

  beep(freq, duration, type = 'sine', volume = 0.2, detune = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (detune !== 0) osc.detune.setValueAtTime(detune, this.ctx.currentTime);

      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 1. Tactile Key Clatter / Footstep
  playStep() {
    this.beep(110 + Math.random() * 30, 0.04, 'triangle', 0.08);
  }

  // 2. Mechanical Relay Switch Toggle (Dual click)
  playRelayClick(on = true) {
    const f1 = on ? 880 : 520;
    const f2 = on ? 1200 : 340;
    this.beep(f1, 0.02, 'square', 0.12);
    setTimeout(() => {
      this.beep(f2, 0.025, 'square', 0.1);
    }, 25);
  }

  // 3. Radio Frequency Dial Tuning (Caesar / Radio)
  playFrequencyDial(shift) {
    const freq = 220 + (shift * 28);
    this.beep(freq, 0.05, 'sine', 0.09);
  }

  // 4. Terminal Solved Chime
  playSuccess() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.beep(freq, 0.15, 'triangle', 0.18), idx * 80);
    });
  }

  // 5. Mission Victory Epic Fanfare
  playVictoryFanfare() {
    const melody = [
      { f: 523.25, d: 0.15, t: 0 },
      { f: 659.25, d: 0.15, t: 150 },
      { f: 783.99, d: 0.20, t: 300 },
      { f: 1046.50, d: 0.45, t: 480 },
      { f: 880.00, d: 0.20, t: 750 },
      { f: 1046.50, d: 0.60, t: 950 }
    ];
    melody.forEach(item => {
      setTimeout(() => this.beep(item.f, item.d, 'triangle', 0.22), item.t);
    });
  }

  // 6. Error Buzz
  playError() {
    this.beep(130, 0.18, 'sawtooth', 0.14);
    setTimeout(() => this.beep(98, 0.22, 'sawtooth', 0.14), 60);
  }

  // 7. Morse Code Beep
  playMorseBeep(isDash = false) {
    const duration = isDash ? 0.18 : 0.07;
    this.beep(750, duration, 'sine', 0.15);
  }

  // 8. Terminal Connect Chirp
  playConnect() {
    this.beep(600, 0.05, 'square', 0.1);
    setTimeout(() => this.beep(900, 0.08, 'square', 0.1), 40);
  }
}

// Global audio engine singleton
window.cyberAudio = new CyberAudioEngine();
