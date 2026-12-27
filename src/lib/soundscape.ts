/**
 * Bloomday Procedural Soundscape & Micro-Chime Engine (Web Audio API)
 * Zero external MP3 dependencies — works 100% offline with soft organic synthesis.
 */

export type AmbientPreset = 'rain' | 'forest' | 'hearth' | 'drone';

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private currentPreset: AmbientPreset = 'rain';
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playChime(kind: 'complete' | 'water' | 'bloom' = 'complete', enabled = true) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs =
      kind === 'bloom'
        ? [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6 warm chord
        : kind === 'water'
        ? [587.33, 880] // D5 -> A5 droplet
        : [523.25, 659.25, 783.99]; // C5 E5 G5 gentle triad

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.055 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.48);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.52);
    });
  }

  public playPenguinPeep(mood: 'hi' | 'happy' | 'remind' = 'hi', enabled = true) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes =
      mood === 'happy'
        ? [
            { f1: 740, f2: 980, t: 0, d: 0.09 },
            { f1: 880, f2: 1175, t: 0.11, d: 0.12 },
          ]
        : mood === 'remind'
        ? [
            { f1: 660, f2: 784, t: 0, d: 0.11 },
            { f1: 784, f2: 880, t: 0.14, d: 0.14 },
          ]
        : [
            { f1: 690, f2: 920, t: 0, d: 0.11 },
          ];

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f1, now + n.t);
      osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.t + n.d);

      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.045, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.05);
    });
  }

  public startAmbient(preset: AmbientPreset, volume = this.volume) {
    this.stopAmbient();
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentPreset = preset;
    this.volume = volume;
    this.isPlaying = true;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(Math.max(0.001, volume * 0.35), ctx.currentTime + 1.2);
    master.connect(ctx.destination);
    this.masterGain = master;
    this.activeNodes.push(master);

    if (preset === 'drone') {
      // Warm Cadd9 meditative harmonic pad
      const chord = [130.81, 196.0, 246.94, 293.66]; // C3, G3, B3, D4
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const voiceGain = ctx.createGain();

        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;

        lfo.type = 'sine';
        lfo.frequency.value = 0.08 + i * 0.03;
        lfoGain.gain.value = 0.06;

        voiceGain.gain.value = i === 0 ? 0.28 : 0.14;

        lfo.connect(lfoGain);
        lfoGain.connect(voiceGain.gain);
        osc.connect(voiceGain);
        voiceGain.connect(master);

        osc.start();
        lfo.start();
        this.activeNodes.push(osc, lfo, lfoGain, voiceGain);
      });
      return;
    }

    // Pink / Brown noise generator for Rain, Forest Wind, and Hearth
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    if (preset === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 0.45;
    } else if (preset === 'forest') {
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = 1.1;

      // Gentle wind breathing LFO on filter cutoff
      const windLfo = ctx.createOscillator();
      const windDepth = ctx.createGain();
      windLfo.frequency.value = 0.11;
      windDepth.gain.value = 240;
      windLfo.connect(windDepth);
      windDepth.connect(filter.frequency);
      windLfo.start();
      this.activeNodes.push(windLfo, windDepth);
    } else {
      // Hearth
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.7;
    }

    noise.connect(filter);
    filter.connect(master);
    noise.start();
    this.activeNodes.push(noise, filter);
  }

  public setVolume(volume: number) {
    this.volume = volume;
    if (this.masterGain && this.ctx && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(Math.max(0.001, volume * 0.35), this.ctx.currentTime, 0.15);
    }
  }

  public stopAmbient() {
    this.isPlaying = false;
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    this.activeNodes = [];
    this.masterGain = null;
  }

  public getState() {
    return {
      isPlaying: this.isPlaying,
      preset: this.currentPreset,
      volume: this.volume,
    };
  }
}

export const soundscape = new SoundscapeEngine();
