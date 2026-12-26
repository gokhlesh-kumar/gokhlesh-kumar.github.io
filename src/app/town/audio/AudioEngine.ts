// Tiny Web Audio synthesizer — no audio files, no npm package. Starts only
// on explicit user opt-in (browsers block autoplay-with-sound anyway).
class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientTimer: number | null = null;
  private footstepTimer: number | null = null;
  private enabled = false;
  private previousGain = 0.18;

  private ensureContext() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  isEnabled() {
    return this.enabled;
  }

  enable() {
    const ctx = this.ensureContext();
    if (ctx.state === "suspended") ctx.resume();
    this.enabled = true;
    this.master!.gain.setTargetAtTime(this.previousGain, ctx.currentTime, 0.2);
    this.startAmbientLoop();
  }

  disable() {
    if (!this.ctx || !this.master) return;
    this.enabled = false;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    this.stopAmbientLoop();
  }

  toggle() {
    if (this.enabled) this.disable();
    else this.enable();
    return this.enabled;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = "sine", gain = 0.12, delay = 0) {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = 0;
    osc.connect(g);
    g.connect(this.master);
    const start = ctx.currentTime + delay;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  private startAmbientLoop() {
    if (this.ambientTimer !== null) return;
    const pentatonic = [220, 261.6, 293.7, 329.6, 392, 440];
    const playNote = () => {
      if (!this.enabled) return;
      const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      this.playTone(freq, 1.8, "sine", 0.05);
      this.playTone(freq * 2, 1.4, "triangle", 0.02);
    };
    playNote();
    this.ambientTimer = window.setInterval(playNote, 2200);
  }

  private stopAmbientLoop() {
    if (this.ambientTimer !== null) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  footstep() {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const bufferSize = ctx.sampleRate * 0.05;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 500;
    const g = ctx.createGain();
    g.gain.value = 0.06;
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    noise.start();
  }

  startFootsteps() {
    if (this.footstepTimer !== null) return;
    this.footstepTimer = window.setInterval(() => this.footstep(), 320);
  }

  stopFootsteps() {
    if (this.footstepTimer !== null) {
      window.clearInterval(this.footstepTimer);
      this.footstepTimer = null;
    }
  }

  chime() {
    if (!this.enabled) return;
    this.playTone(523.25, 0.3, "triangle", 0.1);
    this.playTone(659.25, 0.4, "triangle", 0.1, 0.12);
  }
}

export const audioEngine = new AudioEngine();
