// Procedural Web Audio API SFX + mobile haptic feedback engine
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;

    // Continuous flow loop nodes
    this.flowActive = false;
    this.flowGain = null;
    this.flowFilter = null;
    this.flowOsc = null;
    this.flowLfo = null;
    this.flowSource = null;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopFlowLoop();
    }
  }

  vibrate(pattern) {
    if (this.muted) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
    }
  }

  // Soft tactile click for UI / mechanical placement
  playTap(pitch = 420) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
    this.vibrate(12);
  }

  // Pulling tank / heavy thud placement
  playThud(freq = 150) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.13);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    this.vibrate(24);
  }

  // Plastic knob ratchet twist
  playKnobTwist(tighten = true) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = tighten ? [520, 640, 780] : [760, 600, 480];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.035);
    });
    this.vibrate([12, 24, 15]);
  }

  // Iconic "シュポッ" red bellows squeeze sound
  playBulbSqueeze(intensity = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Hollow rubber/plastic thump-pop
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(340 + intensity * 60, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.14);
    oscGain.gain.setValueAtTime(0.22, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // 2. Bellows air/liquid puff
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(700, now);
    bp.frequency.exponentialRampToValueAtTime(1500, now + 0.09);
    bp.Q.value = 2.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.16, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(bp).connect(nGain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.12);

    this.vibrate(22);
  }

  // Funny "プシュッ" airy leak when squeezing with knob open
  playAirLeak() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, now);
    hp.frequency.exponentialRampToValueAtTime(950, now + 0.22);
    hp.Q.value = 3.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(hp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.25);
    this.vibrate([18, 30, 18]);
  }

  // Crisp "シューーッ" air intake hiss when loosening knob to stop siphon
  playAirHiss() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(1350, now + 0.42);
    filter.Q.value = 1.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.48);
    this.vibrate([30, 20, 15]);
  }

  // Continuous resonant liquid-filling gurgle whose pitch rises as tank fills!
  startFlowLoop() {
    const ctx = this.ensureContext();
    if (!ctx || this.flowActive) return;
    this.flowActive = true;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 260;
    filter.Q.value = 6.5;

    // Gentle bubble LFO modulating resonance
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 9.5;
    lfoGain.gain.value = 48;
    lfo.connect(lfoGain).connect(filter.frequency);

    // Subtle tonal cavity resonance (gives clear pitch cue in Dim Genkan mode!)
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 220;
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.045;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.16);

    src.connect(filter).connect(masterGain);
    osc.connect(oscGain).connect(masterGain);
    masterGain.connect(ctx.destination);

    src.start();
    lfo.start();
    osc.start();

    this.flowSource = src;
    this.flowFilter = filter;
    this.flowLfo = lfo;
    this.flowOsc = osc;
    this.flowGain = masterGain;
  }

  updateFlowPitch(levelPercent, flowRate = 1) {
    if (!this.flowActive || !this.ctx || !this.flowFilter || !this.flowOsc || !this.flowGain) return;
    const clamped = Math.max(0, Math.min(100, levelPercent));
    // Non-linear rise near top (just like a real resonant tank cavity!)
    const t = clamped / 100;
    const resonantFreq = 230 + Math.pow(t, 1.55) * 560;
    const now = this.ctx.currentTime;
    this.flowFilter.frequency.setTargetAtTime(resonantFreq * 1.25, now, 0.06);
    this.flowOsc.frequency.setTargetAtTime(resonantFreq, now, 0.06);
    const vol = Math.max(0.03, Math.min(0.28, 0.22 * flowRate));
    this.flowGain.gain.setTargetAtTime(vol, now, 0.08);
  }

  stopFlowLoop() {
    if (!this.flowActive) return;
    this.flowActive = false;
    try {
      if (this.ctx && this.flowGain) {
        const now = this.ctx.currentTime;
        this.flowGain.gain.cancelScheduledValues(now);
        this.flowGain.gain.setTargetAtTime(0.0001, now, 0.04);
      }
      const src = this.flowSource;
      const lfo = this.flowLfo;
      const osc = this.flowOsc;
      setTimeout(() => {
        try { src && src.stop(); } catch (_) {}
        try { lfo && lfo.stop(); } catch (_) {}
        try { osc && osc.stop(); } catch (_) {}
      }, 150);
    } catch (_) {}
    this.flowSource = null;
    this.flowFilter = null;
    this.flowLfo = null;
    this.flowOsc = null;
    this.flowGain = null;
  }

  // Classic "ポタッ" oil drip bloop
  playDrip() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.075);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
    this.vibrate([25, 35, 25]);
  }

  // Overflow splash
  playSplash() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(320, now + 0.45);
    lp.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    src.connect(lp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.5);
    this.vibrate([60, 40, 80]);
  }

  // Tissue wipe "キュッ"
  playWipe() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.linearRampToValueAtTime(2400, now + 0.14);
    bp.Q.value = 2.0;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.17);
    this.vibrate(14);
  }

  // Satisfying mechanical "カチッ！" cap click
  playCapClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.055].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 1150 : 1680, now + offset);
      osc.frequency.exponentialRampToValueAtTime(420, now + offset + 0.035);
      gain.gain.setValueAtTime(0.24, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.045);
    });
    this.vibrate([18, 25, 32]);
  }

  // Gentle cozy Japanese chime chord for clear / low buzz for fail
  playResult(success = true) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = success ? [523.25, 659.25, 783.99, 1046.5] : [311.13, 277.18, 220];
    notes.forEach((freq, idx) => {
      const t = now + idx * (success ? 0.09 : 0.14);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = success ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }
}
