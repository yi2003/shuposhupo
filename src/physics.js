// Realistic manual siphon pump & cartridge tank fluid physics
export class SiphonPhysics {
  constructor(mode = 'standard') {
    this.mode = mode;
    this.reset(mode);
  }

  reset(mode = this.mode) {
    this.mode = mode;
    this.knobTight = false;
    this.knobAnim = 0; // 0 = loose, 1 = tight

    this.bulbSquish = 0; // 0..1 visual compression
    this.bulbVelocity = 0;

    this.pumpCount = 0;
    this.primeProgress = 0; // 0..1 (0..0.55 = rigid tube up to bulb, 0.55..1.0 = over arch & down hose)
    this.siphonActive = false;
    this.everSiphoned = false;

    this.hoseFluid = 0; // 0..1 amount of liquid currently in downward flexible hose
    this.draining = false;
    this.drainComplete = false;

    // Tank fill 0..105 (%)
    this.tankLevel = 4; // Tiny residual bottom sheen (~4%)
    this.polyLevel = 88; // 18L tank starts ~88% full

    this.flowRate = 0; // Current instantaneous %/s entering cartridge tank
    this.flowAnimOffset = 0;

    // Surface ripple & visual juice
    this.waveAmp = 0;
    this.wavePhase = 0;

    // Floor stains & particles
    this.particles = []; // { type, x, y, vx, vy, r, life, maxLife, color }
    this.floorPuddles = []; // { x, y, rx, ry, alpha }
    this.rimDrop = 0; // 0..1 residual glistening drop on tank rim after pulling hose
    this.overflowed = false;

    // Speed tuning per mode
    this.baseGravityRate = mode === 'speed' ? 16.5 : 10.8; // % per second
    this.drainDuration = mode === 'speed' ? 1.25 : 1.75; // seconds to clear hose
  }

  tightenKnob() {
    if (this.knobTight) return false;
    this.knobTight = true;
    this.draining = false;
    this.drainComplete = false;
    return true;
  }

  loosenKnob() {
    if (!this.knobTight) return false;
    this.knobTight = false;
    const wasFlowing = this.siphonActive || this.hoseFluid > 0.12;
    this.siphonActive = false;
    if (wasFlowing) {
      this.draining = true;
      this.drainComplete = false;
    } else {
      this.primeProgress = Math.max(0, this.primeProgress - 0.35);
    }
    return wasFlowing;
  }

  // Returns { outcome: 'air_leak' | 'priming' | 'siphon_started' | 'boost' }
  squeezeBulb() {
    this.bulbSquish = 1.0;
    this.bulbVelocity = 0;

    if (!this.knobTight) {
      // Air escapes from top valve: liquid jumps briefly then collapses
      this.primeProgress = Math.min(0.24, this.primeProgress + 0.16);
      return { outcome: 'air_leak' };
    }

    this.pumpCount += 1;

    if (this.siphonActive) {
      // Gentle boost pulse while already flowing
      this.tankLevel = Math.min(104, this.tankLevel + 1.1);
      this.waveAmp = Math.min(8, this.waveAmp + 2.4);
      return { outcome: 'boost' };
    }

    // Add priming column height (3–5 pumps to clear peak & lock siphon)
    const stepGain = this.mode === 'speed' ? 0.31 : 0.27;
    this.primeProgress = Math.min(1.0, this.primeProgress + stepGain);
    this.hoseFluid = Math.max(this.hoseFluid, Math.max(0, (this.primeProgress - 0.5) * 2));

    if (this.primeProgress >= 0.99) {
      this.primeProgress = 1.0;
      this.siphonActive = true;
      this.everSiphoned = true;
      this.hoseFluid = 1.0;
      this.draining = false;
      this.drainComplete = false;
      this.waveAmp = 5.5;
      return { outcome: 'siphon_started' };
    }

    return { outcome: 'priming', progress: this.primeProgress };
  }

  spawnAirPuff(x, y, count = 6, upward = true) {
    for (let i = 0; i < count; i++) {
      const angle = upward
        ? -Math.PI / 2 + (Math.random() - 0.5) * 1.1
        : Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 48;
      this.particles.push({
        type: 'air',
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: 3 + Math.random() * 4,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.22,
      });
    }
  }

  spawnDrips(x, y, floorY, count = 3) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'drip',
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 75,
        vy: -30 - Math.random() * 55,
        r: 3.5 + Math.random() * 2,
        floorY,
        life: 0,
        maxLife: 1.4,
      });
    }
  }

  spawnOverflowSplash(x, y, floorY) {
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        type: 'drip',
        x: x + (Math.random() - 0.5) * 28,
        y: y,
        vx: (Math.random() - 0.5) * 140,
        vy: -55 - Math.random() * 90,
        r: 3.5 + Math.random() * 3,
        floorY,
        life: 0,
        maxLife: 1.5,
      });
    }
  }

  spawnSparkles(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 28 + Math.random() * 42;
      this.particles.push({
        type: 'sparkle',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 3 + Math.random() * 2.5,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.2,
      });
    }
  }

  // Advance physics by dt seconds; returns event flags
  update(dt) {
    const events = {
      overflowedNow: false,
      drainFinishedNow: false,
    };

    // Smooth knob animation
    const targetKnob = this.knobTight ? 1 : 0;
    this.knobAnim += (targetKnob - this.knobAnim) * Math.min(1, dt * 16);

    // Bulb spring recovery
    if (this.bulbSquish > 0.001) {
      this.bulbSquish = Math.max(0, this.bulbSquish - dt * 4.8);
    }

    // Fluid column physics
    if (this.siphonActive) {
      // Gravity-driven siphon flow with subtle head-height variation
      const headFactor = 1.05 - (this.tankLevel / 100) * 0.12;
      this.flowRate = this.baseGravityRate * headFactor;
      const delta = this.flowRate * dt;
      this.tankLevel = Math.min(104, this.tankLevel + delta);
      this.polyLevel = Math.max(40, this.polyLevel - delta * 0.24);
      this.hoseFluid = 1.0;
      this.flowAnimOffset += dt * (this.mode === 'speed' ? 140 : 95);
      this.waveAmp += (5.2 - this.waveAmp) * Math.min(1, dt * 5);
    } else if (this.draining) {
      // Air entered top valve: rigid tube drops back, downward hose drains into cartridge tank
      this.primeProgress = Math.max(0, this.primeProgress - dt * 1.4);
      const prevHose = this.hoseFluid;
      const drainSpeed = 1 / this.drainDuration;
      this.hoseFluid = Math.max(0, this.hoseFluid - drainSpeed * dt);
      const drainedFrac = prevHose - this.hoseFluid;

      // Realistic residual hose volume (~3.0% total inertia as it empties)
      const residualPct = drainedFrac * 3.1;
      this.tankLevel = Math.min(104, this.tankLevel + residualPct);
      this.flowRate = residualPct / Math.max(0.001, dt);
      this.flowAnimOffset += dt * 55 * this.hoseFluid;
      this.waveAmp += (1.8 * this.hoseFluid - this.waveAmp) * Math.min(1, dt * 4);

      if (this.hoseFluid <= 0.01 && !this.drainComplete) {
        this.hoseFluid = 0;
        this.draining = false;
        this.drainComplete = true;
        this.flowRate = 0;
        this.rimDrop = 1.0; // Ready for tissue wipe once pulled
        events.drainFinishedNow = true;
      }
    } else {
      // Not flowing & not draining: gentle gravity sag if partially primed
      this.flowRate = 0;
      if (this.primeProgress > 0) {
        const sagRate = this.knobTight ? 0.08 : 0.95;
        this.primeProgress = Math.max(0, this.primeProgress - sagRate * dt);
        this.hoseFluid = Math.max(0, (this.primeProgress - 0.55) * 2.2);
      }
      this.waveAmp *= Math.pow(0.08, dt);
    }

    // Surface ripple phase
    this.wavePhase += dt * (this.siphonActive ? 10 : 4.2);

    // Check overflow threshold (>= 98.5% spills out of rim)
    if (!this.overflowed && this.tankLevel >= 98.5) {
      this.overflowed = true;
      this.siphonActive = false;
      this.draining = false;
      events.overflowedNow = true;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.type === 'drip') {
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y >= p.floorY) {
          this.floorPuddles.push({
            x: p.x,
            y: p.floorY + (Math.random() - 0.5) * 6,
            rx: 8 + Math.random() * 8,
            ry: 3 + Math.random() * 2.5,
            alpha: 0.72,
          });
          if (this.floorPuddles.length > 26) {
            this.floorPuddles.shift();
          }
          this.particles.splice(i, 1);
          continue;
        }
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    return events;
  }
}
