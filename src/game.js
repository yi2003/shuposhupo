import { createI18n } from './i18n.js';
import { SoundEngine } from './audio.js';
import { SiphonPhysics } from './physics.js';
import { SceneRenderer } from './renderer.js';
import { renderShareCardCanvas, exportOrShareCard } from './shareCard.js';

const SAVE_KEY = 'shuposhupo_save_v1';

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {
    unlockedSpecial: false,
    clears: 0,
    bestTime: null,
    bestLevelDiff: null,
  };
}

function writeSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (_) {}
}

class ShupoGame {
  constructor() {
    this.i18n = createI18n('ja');
    this.sound = new SoundEngine();
    this.physics = new SiphonPhysics('standard');
    this.save = loadSave();

    this.dom = {
      screenTitle: document.getElementById('screen-title'),
      screenGame: document.getElementById('screen-game'),
      screenResult: document.getElementById('screen-result'),
      btnHome: document.getElementById('btn-home'),
      btnSound: document.getElementById('btn-sound'),
      iconSoundOn: document.getElementById('icon-sound-on'),
      iconSoundOff: document.getElementById('icon-sound-off'),
      hudPills: document.getElementById('hud-pills'),
      hudTimer: document.getElementById('hud-timer'),
      hudDrips: document.getElementById('hud-drips'),
      modeCards: Array.from(document.querySelectorAll('.mode-card')),
      modeSpeed: document.getElementById('mode-speed'),
      modeDark: document.getElementById('mode-dark'),
      btnStart: document.getElementById('btn-start'),
      titleToast: document.getElementById('title-toast'),
      bestRecordLine: document.getElementById('best-record-line'),
      stepDots: Array.from(document.querySelectorAll('.step-dot')),
      stepLabel: document.getElementById('step-label'),
      stepInstruction: document.getElementById('step-instruction'),
      stageWrap: document.getElementById('stage-wrap'),
      canvas: document.getElementById('game-canvas'),
      feedbackToast: document.getElementById('feedback-toast'),
      darkModeHint: document.getElementById('dark-mode-hint'),
      dockButtons: document.getElementById('dock-buttons'),
      resultCardView: document.getElementById('result-card-view'),
      resultModeBadge: document.getElementById('result-mode-badge'),
      resultRankStamp: document.getElementById('result-rank-stamp'),
      resultTitle: document.getElementById('result-title'),
      resultSubtitle: document.getElementById('result-subtitle'),
      resultGaugeFill: document.getElementById('result-gauge-fill'),
      resultGaugeMarker: document.getElementById('result-gauge-marker'),
      statLevelVal: document.getElementById('stat-level-val'),
      statTimeVal: document.getElementById('stat-time-val'),
      statDripsVal: document.getElementById('stat-drips-val'),
      unlockBanner: document.getElementById('unlock-banner'),
      btnRetry: document.getElementById('btn-retry'),
      btnShareCard: document.getElementById('btn-share-card'),
      btnCopyShare: document.getElementById('btn-copy-share'),
      btnBackTitle: document.getElementById('btn-back-title'),
      shareCanvas: document.getElementById('share-canvas'),
      langBtns: Array.from(document.querySelectorAll('.lang-btn')),
    };

    this.renderer = new SceneRenderer(this.dom.canvas, this.i18n);

    this.selectedMode = 'standard';
    this.activeScreen = 'title';
    this.toastTimer = null;
    this.lastResult = null;
    this.lastFrameTime = 0;
    this.rafId = null;

    this.state = this.createInitialState('standard');

    this.bindEvents();
    this.syncLanguageButtons();
    this.i18n.applyDom();
    this.refreshModeCards();
    this.showScreen('title');
  }

  syncLanguageButtons() {
    const currentLang = this.i18n.getLang();
    this.dom.langBtns.forEach((btn) => {
      const lang = btn.getAttribute('data-lang');
      btn.classList.toggle('active', lang === currentLang);
    });
  }

  createInitialState(mode) {
    const startAtStep3 = mode === 'quick' || mode === 'speed' || mode === 'dark';
    return {
      mode,
      step: startAtStep3 ? 3 : 1,
      elapsed: 0,
      drips: 0,
      ended: false,

      // Step 1 animations
      step1Sub: 'extract', // 'extract' -> 'unscrew'
      step1ExtractAnim: 0,
      step1Extracting: false,
      step1CapAnim: 0,
      step1Unscrewing: false,

      // Step 2 animations
      step2Sub: 'lift', // 'lift' -> 'insertRigid' -> 'insertHose'
      step2LiftAnim: 0,
      step2Lifting: false,
      step2RigidAnim: 0,
      step2InsertingRigid: false,
      step2HoseAnim: 0,
      step2InsertingHose: false,

      // Step 6 states
      step6HosePulled: false,
      step6PullAnim: 0,
      step6Wiped: false,
      step6CapPlaced: false,
      step6CapTightness: 0, // 0..1 (needs 2 twists or 1 click)
      step6CapClicked: false,

      // Floating visual text effects
      floaters: [],
    };
  }

  bindEvents() {
    // Language switcher
    this.dom.langBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        this.i18n.setLang(lang);
        this.syncLanguageButtons();
        this.refreshModeCards();
        if (this.activeScreen === 'game') {
          this.syncStepUI();
        } else if (this.activeScreen === 'result' && this.lastResult) {
          this.renderResultScreen(this.lastResult, false);
        }
      });
    });

    // Sound toggle
    this.dom.btnSound.addEventListener('click', () => {
      const next = !this.sound.muted;
      this.sound.setMuted(next);
      this.dom.btnSound.setAttribute('aria-pressed', String(next));
      this.dom.iconSoundOn.classList.toggle('hidden', next);
      this.dom.iconSoundOff.classList.toggle('hidden', !next);
      if (!next) this.sound.playTap(520);
    });

    // Home button
    this.dom.btnHome.addEventListener('click', () => {
      this.stopRun();
      this.sound.playTap(380);
      this.showScreen('title');
    });

    // Mode selection cards
    this.dom.modeCards.forEach((card) => {
      card.addEventListener('click', () => {
        const mode = card.getAttribute('data-mode');
        if (card.classList.contains('locked')) {
          this.sound.playTap(220);
          card.animate(
            [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }],
            { duration: 220 }
          );
          if (this.dom.titleToast) {
            this.dom.titleToast.textContent = `🔒 ${this.i18n.t('toasts.lockedHint')}`;
            this.dom.titleToast.classList.remove('hidden');
            clearTimeout(this.titleToastTimer);
            this.titleToastTimer = setTimeout(() => this.dom.titleToast.classList.add('hidden'), 2600);
          }
          return;
        }
        this.sound.playTap(480);
        this.selectedMode = mode;
        this.dom.modeCards.forEach((c) => c.classList.toggle('active', c === card));
      });
    });

    // Start button
    this.dom.btnStart.addEventListener('click', () => {
      this.sound.ensureContext();
      this.sound.playTap(560);
      this.startRun(this.selectedMode);
    });

    // Result screen actions
    this.dom.btnRetry.addEventListener('click', () => {
      this.sound.playTap(560);
      this.startRun(this.selectedMode);
    });

    this.dom.btnBackTitle.addEventListener('click', () => {
      this.sound.playTap(380);
      this.showScreen('title');
    });

    this.dom.btnShareCard.addEventListener('click', async () => {
      if (!this.lastResult) return;
      this.sound.playTap(520);
      renderShareCardCanvas(this.dom.shareCanvas, this.lastResult, this.i18n);
      const outcome = await exportOrShareCard(this.dom.shareCanvas);
      if (outcome === 'downloaded' || outcome === 'shared') {
        const prev = this.dom.btnShareCard.textContent;
        this.dom.btnShareCard.textContent = `✓ ${this.i18n.t('savedToast')}`;
        setTimeout(() => {
          this.dom.btnShareCard.textContent = prev;
        }, 1800);
      }
    });

    this.dom.btnCopyShare.addEventListener('click', async () => {
      if (!this.lastResult) return;
      this.sound.playTap(520);
      const text = this.i18n.t('shareTemplate')({
        title: this.lastResult.title,
        level: this.lastResult.level,
        time: this.lastResult.timeStr,
        drips: this.lastResult.drips,
        mode: this.i18n.t(`modeNames.${this.lastResult.mode}`),
      });
      try {
        await navigator.clipboard.writeText(text);
        const prev = this.dom.btnCopyShare.textContent;
        this.dom.btnCopyShare.textContent = `✓ ${this.i18n.t('copiedToast')}`;
        setTimeout(() => {
          this.dom.btnCopyShare.textContent = prev;
        }, 1800);
      } catch (_) {
        prompt('Copy:', text);
      }
    });

    // Canvas pointer interactions (unified mouse + touch, zero pull-to-refresh conflict)
    const getCanvasPos = (ev) => {
      const rect = this.dom.canvas.getBoundingClientRect();
      return {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top,
      };
    };

    this.dom.canvas.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      this.sound.ensureContext();
      const pt = getCanvasPos(ev);
      if (this.state.mode === 'dark') {
        this.renderer.setFlashlight(pt.x, pt.y, true);
      }
      this.handleCanvasTap(pt.x, pt.y);
    });

    this.dom.canvas.addEventListener('pointermove', (ev) => {
      if (this.state.mode === 'dark' && (ev.buttons > 0 || ev.pointerType === 'touch')) {
        const pt = getCanvasPos(ev);
        this.renderer.setFlashlight(pt.x, pt.y, true);
      }
    });

    this.dom.canvas.addEventListener('pointerup', () => {
      if (this.state.mode === 'dark') {
        this.renderer.lightActive = false;
      }
    });

    window.addEventListener('resize', () => {
      this.renderer.resize();
    });
  }

  refreshModeCards() {
    const unlocked = this.save.unlockedSpecial;
    [this.dom.modeSpeed, this.dom.modeDark].forEach((card) => {
      card.classList.toggle('locked', !unlocked);
      const lockIcon = card.querySelector('.mode-lock');
      if (lockIcon) lockIcon.classList.toggle('hidden', unlocked);
    });

    // Update locked/unlocked descriptions dynamically
    const speedDesc = this.dom.modeSpeed.querySelector('.mode-desc');
    const darkDesc = this.dom.modeDark.querySelector('.mode-desc');
    if (speedDesc) {
      speedDesc.textContent = unlocked ? this.i18n.t('modeSpeedDesc') : this.i18n.t('modeSpeedLocked');
    }
    if (darkDesc) {
      darkDesc.textContent = unlocked ? this.i18n.t('modeDarkDesc') : this.i18n.t('modeDarkLocked');
    }

    if (this.save.bestTime !== null) {
      this.dom.bestRecordLine.classList.remove('hidden');
      const lang = this.i18n.getLang();
      let clearsText = '';
      if (lang === 'en') {
        clearsText = this.save.clears === 1 ? this.i18n.t('unitClears') : this.i18n.t('unitClearsPlural');
      } else {
        clearsText = this.i18n.t('unitClears');
      }
      this.dom.bestRecordLine.textContent = `🏆 ${this.i18n.t('bestRecordPrefix')}: ${this.save.bestTime.toFixed(1)}${this.i18n.t('unitSec')} (${this.save.clears} ${clearsText})`;
    } else {
      this.dom.bestRecordLine.classList.add('hidden');
    }
  }

  showScreen(name) {
    this.activeScreen = name;
    this.dom.screenTitle.classList.toggle('hidden', name !== 'title');
    this.dom.screenGame.classList.toggle('hidden', name !== 'game');
    this.dom.screenResult.classList.toggle('hidden', name !== 'result');

    this.dom.btnHome.classList.toggle('hidden', name === 'title');
    this.dom.hudPills.classList.toggle('hidden', name !== 'game');

    if (name === 'title') {
      this.refreshModeCards();
    }
  }

  startRun(mode) {
    this.stopRun();
    this.selectedMode = mode;
    this.state = this.createInitialState(mode);
    this.physics.reset(mode);

    this.showScreen('game');
    this.hideToast();
    this.dom.darkModeHint.classList.toggle('hidden', mode !== 'dark');

    // Resize canvas now that game screen is visible
    requestAnimationFrame(() => {
      this.renderer.resize();
      this.syncStepUI();
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    });
  }

  stopRun() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.sound.stopFlowLoop();
  }

  showToast(text, tone = 'info', duration = 2600) {
    clearTimeout(this.toastTimer);
    this.dom.feedbackToast.textContent = text;
    this.dom.feedbackToast.className = `feedback-toast ${tone}`;
    this.toastTimer = setTimeout(() => {
      this.hideToast();
    }, duration);
  }

  hideToast() {
    clearTimeout(this.toastTimer);
    this.dom.feedbackToast.classList.add('hidden');
  }

  addFloater(x, y, text, color = '#D93829') {
    this.state.floaters.push({
      x,
      y,
      text,
      color,
      life: 0,
      maxLife: 0.9,
    });
  }

  // =========================================================================
  // MAIN ANIMATION & PHYSICS LOOP
  // =========================================================================
  loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrameTime) / 1000));
    this.lastFrameTime = ts;

    if (!this.state.ended) {
      this.state.elapsed += dt;
      this.updateStepAnimations(dt);
      const events = this.physics.update(dt);

      // Update continuous gurgle pitch while flowing or draining
      if (this.physics.siphonActive) {
        this.sound.startFlowLoop();
        this.sound.updateFlowPitch(this.physics.tankLevel, this.state.mode === 'speed' ? 1.2 : 1.0);
      } else if (this.physics.draining && this.physics.hoseFluid > 0.08) {
        this.sound.updateFlowPitch(this.physics.tankLevel, this.physics.hoseFluid * 0.45);
      } else {
        this.sound.stopFlowLoop();
      }

      if (events.drainFinishedNow) {
        this.sound.playTap(660);
        this.syncStepUI();
      }

      if (events.overflowedNow) {
        const L = this.renderer.getLayout();
        this.physics.spawnOverflowSplash(L.tankMouthX, L.tankMouthY, L.floorY);
        this.sound.stopFlowLoop();
        this.sound.playSplash();
        this.addFloater(L.tankMouthX, L.tankMouthY - 24, 'あふれた！', '#D93829');
        this.state.ended = true;
        setTimeout(() => {
          this.finishGame('overflow');
        }, 780);
      }
    }

    // Update floaters
    for (let i = this.state.floaters.length - 1; i >= 0; i--) {
      const f = this.state.floaters[i];
      f.life += dt;
      f.y -= 28 * dt;
      if (f.life >= f.maxLife) this.state.floaters.splice(i, 1);
    }

    // Update top HUD pills
    this.dom.hudTimer.textContent = `${this.state.elapsed.toFixed(1)}s`;
    this.dom.hudDrips.textContent = `${this.state.drips}${this.i18n.t('unitDrip')}`;
    this.dom.hudDrips.classList.toggle('has-drips', this.state.drips > 0);

    // Render scene
    this.renderer.render(this.state, this.physics, dt);

    if (this.activeScreen === 'game') {
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
  }

  updateStepAnimations(dt) {
    const s = this.state;

    // Step 1 animations
    if (s.step === 1) {
      if (s.step1Extracting) {
        s.step1ExtractAnim = Math.min(1, s.step1ExtractAnim + dt * 2.1);
        if (s.step1ExtractAnim >= 1) {
          s.step1Extracting = false;
          s.step1Sub = 'unscrew';
          this.sound.playThud(145);
          this.syncStepUI();
        }
      }
      if (s.step1Unscrewing) {
        s.step1CapAnim = Math.min(1, s.step1CapAnim + dt * 2.4);
        if (s.step1CapAnim >= 1) {
          s.step1Unscrewing = false;
          this.sound.playTap(540);
          s.step = 2;
          this.syncStepUI();
        }
      }
    }

    // Step 2 animations
    if (s.step === 2) {
      if (s.step2Lifting) {
        s.step2LiftAnim = Math.min(1, s.step2LiftAnim + dt * 2.3);
        if (s.step2LiftAnim >= 1) {
          s.step2Lifting = false;
          s.step2Sub = 'insertRigid';
          this.sound.playThud(130);
          this.syncStepUI();
        }
      }
      if (s.step2InsertingRigid) {
        s.step2RigidAnim = Math.min(1, s.step2RigidAnim + dt * 2.8);
        if (s.step2RigidAnim >= 1) {
          s.step2InsertingRigid = false;
          s.step2Sub = 'insertHose';
          this.sound.playTap(440);
          this.syncStepUI();
        }
      }
      if (s.step2InsertingHose) {
        s.step2HoseAnim = Math.min(1, s.step2HoseAnim + dt * 2.8);
        if (s.step2HoseAnim >= 1) {
          s.step2InsertingHose = false;
          this.sound.playTap(520);
          s.step = 3;
          this.syncStepUI();
        }
      }
    }

    // Step 6 hose retraction
    if (s.step === 6 && s.step6HosePulled && s.step6PullAnim < 1) {
      s.step6PullAnim = Math.min(1, s.step6PullAnim + dt * 3.4);
    }
  }

  // =========================================================================
  // CANVAS HIT-TESTING & ACTIONS
  // =========================================================================
  handleCanvasTap(x, y) {
    if (this.state.ended) return;
    const targets = this.renderer.getHitTargets();

    const hit = (key) => {
      const t = targets[key];
      if (!t) return false;
      return Math.hypot(x - t.x, y - t.y) <= t.r;
    };

    const s = this.state;

    if (s.step === 1) {
      if (s.step1Sub === 'extract' && hit('heaterTank')) {
        this.actionStep1Extract();
      } else if (s.step1Sub === 'unscrew') {
        if (hit('cap')) {
          this.actionStep1Unscrew();
        } else {
          this.showToast(this.i18n.t('toasts.needUnscrew'), 'warn');
        }
      }
      return;
    }

    if (s.step === 2) {
      if (s.step2Sub === 'lift') {
        if (hit('polyLift')) {
          this.actionStep2Lift();
        } else {
          this.showToast(this.i18n.t('toasts.needHeight'), 'warn');
        }
      } else if (s.step2Sub === 'insertRigid' && (hit('insertRigid') || hit('insertRigidAlt'))) {
        this.actionStep2InsertRigid();
      } else if (s.step2Sub === 'insertHose' && (hit('insertHose') || hit('insertHoseAlt'))) {
        this.actionStep2InsertHose();
      }
      return;
    }

    // Steps 3–5
    if (s.step >= 3 && s.step <= 5) {
      if (hit('knob')) {
        this.actionToggleKnob();
      } else if (hit('bulb')) {
        this.actionSqueezeBulb();
      } else if (s.step === 5 && hit('hose')) {
        this.actionYankHoseWhileFlowing();
      }
      return;
    }

    // Step 6
    if (s.step === 6) {
      if (!s.step6HosePulled) {
        if (hit('hose')) {
          this.actionStep6PullHose();
        } else if (hit('knob')) {
          // Allow topping up if player stopped early!
          this.actionToggleKnob();
        }
      } else if (!s.step6Wiped && hit('wipe')) {
        this.actionStep6Wipe();
      } else if (!s.step6CapPlaced && (hit('capTray') || hit('capMouth'))) {
        this.actionStep6PlaceCap();
      } else if (s.step6CapPlaced && !s.step6CapClicked && hit('capTighten')) {
        this.actionStep6TightenCap();
      }
    }
  }

  // ---- Individual Step Actions (callable from both Canvas tap & One-Hand Dock!) ----

  actionStep1Extract() {
    if (this.state.step !== 1 || this.state.step1Sub !== 'extract' || this.state.step1Extracting) return;
    this.state.step1Extracting = true;
    this.sound.playTap(380);
  }

  actionStep1Unscrew() {
    if (this.state.step !== 1 || this.state.step1Sub !== 'unscrew' || this.state.step1Unscrewing) return;
    this.state.step1Unscrewing = true;
    this.sound.playKnobTwist(false);
  }

  actionStep2Lift() {
    if (this.state.step !== 2 || this.state.step2Sub !== 'lift' || this.state.step2Lifting) return;
    this.state.step2Lifting = true;
    this.sound.playTap(320);
  }

  actionStep2InsertRigid() {
    if (this.state.step !== 2 || this.state.step2Sub !== 'insertRigid' || this.state.step2InsertingRigid) return;
    this.state.step2InsertingRigid = true;
    this.sound.playTap(440);
  }

  actionStep2InsertHose() {
    if (this.state.step !== 2 || this.state.step2Sub !== 'insertHose' || this.state.step2InsertingHose) return;
    this.state.step2InsertingHose = true;
    this.sound.playTap(500);
  }

  actionToggleKnob() {
    if (this.state.ended) return;
    const L = this.renderer.getLayout();

    if (!this.physics.knobTight) {
      // Tighten clockwise
      this.physics.tightenKnob();
      this.sound.playKnobTwist(true);
      this.addFloater(L.knobX, L.knobY - 18, 'キュッ ↻', '#2E9E6B');
      if (this.state.step === 3 || (this.state.step === 6 && !this.state.step6HosePulled)) {
        this.state.step = 4;
        this.showToast(this.i18n.t('toasts.knobTightened'), 'ok', 2200);
      }
      this.syncStepUI();
    } else {
      // Loosen counter-clockwise -> break siphon!
      const wasFlowing = this.physics.loosenKnob();
      this.sound.playKnobTwist(false);
      if (wasFlowing) {
        this.sound.playAirHiss();
        this.physics.spawnAirPuff(L.knobX, L.knobY - 8, 9, true);
        this.addFloater(L.knobX, L.knobY - 22, 'シューッ！', '#3C8DAD');
        this.state.step = 6;
        if (this.physics.tankLevel < 74) {
          this.showToast(this.i18n.t('toasts.stoppedEarly'), 'info', 2800);
        } else {
          this.showToast(this.i18n.t('toasts.knobLoosened'), 'ok', 2200);
        }
      } else {
        this.state.step = 3;
      }
      this.syncStepUI();
    }
  }

  actionSqueezeBulb() {
    if (this.state.ended) return;
    const L = this.renderer.getLayout();
    const res = this.physics.squeezeBulb();

    if (res.outcome === 'air_leak') {
      // Authentic teaching moment: knob is open!
      this.sound.playAirLeak();
      this.physics.spawnAirPuff(L.knobX, L.knobY - 8, 7, true);
      this.addFloater(L.knobX, L.knobY - 20, 'プシュッ！', '#D93829');
      this.showToast(this.i18n.t('toasts.airLeak'), 'warn', 2800);
      return;
    }

    this.sound.playBulbSqueeze(this.physics.primeProgress);
    this.addFloater(L.bulbX + 26, L.bulbY - 8, 'シュポッ!', '#D93829');

    if (res.outcome === 'siphon_started') {
      this.state.step = 5;
      this.sound.startFlowLoop();
      this.showToast(this.i18n.t('toasts.siphonStarted'), 'ok', 2200);
      this.syncStepUI();
    }
  }

  actionYankHoseWhileFlowing() {
    if (this.state.ended) return;
    const L = this.renderer.getLayout();
    this.state.drips += 5;
    this.physics.siphonActive = false;
    this.sound.stopFlowLoop();
    this.sound.playSplash();
    this.physics.spawnOverflowSplash(L.tankMouthX, L.tankMouthY, L.floorY);
    this.showToast(this.i18n.t('toasts.yankWhileFlow'), 'warn', 3200);
    this.state.ended = true;
    setTimeout(() => {
      this.finishGame('spill');
    }, 820);
  }

  actionStep6PullHose() {
    if (this.state.step !== 6 || this.state.step6HosePulled || this.state.ended) return;
    const L = this.renderer.getLayout();

    if (this.physics.draining && this.physics.hoseFluid > 0.08) {
      // Pulled too soon -> oil drops fling onto the floor!
      const dropCount = this.physics.hoseFluid > 0.45 ? 3 : 2;
      this.state.drips += dropCount;
      this.physics.draining = false;
      this.physics.hoseFluid = 0;
      this.physics.rimDrop = 1.0;
      this.sound.stopFlowLoop();
      this.sound.playDrip();
      this.physics.spawnDrips(L.tankMouthX, L.tankMouthY, L.floorY, dropCount + 1);
      this.addFloater(L.tankMouthX, L.tankMouthY - 22, 'ポタッ…!', '#D93829');
      this.showToast(this.i18n.t('toasts.yankEarlyDrip'), 'warn', 2800);
    } else {
      this.sound.playTap(600);
      this.physics.spawnSparkles(L.tankMouthX, L.tankMouthY - 10, 6);
      this.showToast(this.i18n.t('toasts.cleanPull'), 'ok', 1800);
    }

    this.state.step6HosePulled = true;
    this.syncStepUI();
  }

  actionStep6Wipe() {
    if (this.state.step !== 6 || !this.state.step6HosePulled || this.state.step6Wiped) return;
    const L = this.renderer.getLayout();
    this.state.step6Wiped = true;
    this.physics.rimDrop = 0;
    this.sound.playWipe();
    this.physics.spawnSparkles(L.tankMouthX + 6, L.tankMouthY - 2, 8);
    this.addFloater(L.tankMouthX + 12, L.tankMouthY - 18, 'キュッ ✨', '#2E9E6B');
    this.showToast(this.i18n.t('toasts.wipedClean'), 'ok', 1600);
    this.syncStepUI();
  }

  actionStep6PlaceCap() {
    if (this.state.step !== 6 || !this.state.step6Wiped || this.state.step6CapPlaced) return;
    this.state.step6CapPlaced = true;
    this.sound.playTap(460);
    this.syncStepUI();
  }

  actionStep6TightenCap() {
    if (this.state.step !== 6 || !this.state.step6CapPlaced || this.state.step6CapClicked) return;
    const L = this.renderer.getLayout();
    this.state.step6CapTightness = Math.min(1, this.state.step6CapTightness + 0.55);

    if (this.state.step6CapTightness >= 1) {
      this.state.step6CapClicked = true;
      this.sound.playCapClick();
      this.physics.spawnSparkles(L.tankMouthX, L.tankMouthY - 6, 12);
      this.addFloater(L.tankMouthX, L.tankMouthY - 26, 'カチッ！', '#2E9E6B');
      this.showToast(this.i18n.t('toasts.capClicked'), 'ok', 1800);
      this.syncStepUI();
      this.state.ended = true;
      setTimeout(() => {
        this.finishGame('complete');
      }, 620);
    } else {
      this.sound.playKnobTwist(true);
      this.addFloater(L.tankMouthX, L.tankMouthY - 20, 'ギュッ ↻', '#645A52');
      this.syncStepUI();
    }
  }

  actionTryFinishEarly() {
    if (!this.state.step6CapClicked) {
      this.sound.playAirLeak();
      this.showToast(this.i18n.t('toasts.capForgot'), 'warn', 2600);
    } else {
      this.finishGame('complete');
    }
  }

  // =========================================================================
  // STEP PROGRESS & ONE-HAND ACTION DOCK UI
  // =========================================================================
  syncStepUI() {
    const s = this.state;

    // Update 1..6 progress pills
    this.dom.stepDots.forEach((dot) => {
      const idx = Number(dot.getAttribute('data-step'));
      dot.classList.toggle('done', idx < s.step);
      dot.classList.toggle('active', idx === s.step);
    });

    this.dom.stepLabel.textContent = `STEP ${s.step}/6`;

    // Instruction banner text
    let inst = '';
    if (s.step === 1) {
      inst = this.i18n.t(`steps.1.${s.step1Sub}`);
    } else if (s.step === 2) {
      inst = this.i18n.t(`steps.2.${s.step2Sub}`);
    } else if (s.step === 3 || s.step === 4 || s.step === 5) {
      inst = this.i18n.t(`steps.${s.step}`);
    } else if (s.step === 6) {
      if (!s.step6HosePulled) {
        inst = this.physics.draining ? this.i18n.t('steps.6.draining') : this.i18n.t('steps.6.pull');
      } else if (!s.step6Wiped) {
        inst = this.i18n.t('steps.6.wipe');
      } else if (!s.step6CapPlaced) {
        inst = this.i18n.t('steps.6.capPlace');
      } else {
        inst = this.i18n.t('steps.6.capTighten');
      }
    }
    this.dom.stepInstruction.textContent = inst;

    // Build accessible >=54px One-Hand Dock Buttons matching the exact current step
    const d = this.i18n.t('dock');
    const btns = [];

    if (s.step === 1) {
      if (s.step1Sub === 'extract') {
        btns.push({ label: d.pullTank, cls: 'primary pulse', onClick: () => this.actionStep1Extract() });
      } else {
        btns.push({ label: d.unscrewCap, cls: 'primary pulse', onClick: () => this.actionStep1Unscrew() });
      }
    } else if (s.step === 2) {
      if (s.step2Sub === 'lift') {
        btns.push({ label: d.liftPoly, cls: 'primary pulse', onClick: () => this.actionStep2Lift() });
      } else if (s.step2Sub === 'insertRigid') {
        btns.push({ label: d.insertRigid, cls: 'primary pulse', onClick: () => this.actionStep2InsertRigid() });
      } else {
        btns.push({ label: d.insertHose, cls: 'primary pulse', onClick: () => this.actionStep2InsertHose() });
      }
    } else if (s.step === 3) {
      btns.push({
        label: d.tightenKnob,
        sub: d.tightenKnobSub,
        cls: 'safe pulse',
        onClick: () => this.actionToggleKnob(),
      });
      btns.push({
        label: d.squeezeBulb,
        sub: d.squeezeBulbSub,
        cls: '',
        onClick: () => this.actionSqueezeBulb(),
      });
    } else if (s.step === 4) {
      btns.push({
        label: d.squeezeBulb,
        sub: d.squeezeBulbSub,
        cls: 'primary pulse',
        onClick: () => this.actionSqueezeBulb(),
      });
      btns.push({
        label: d.loosenKnob,
        sub: d.loosenKnobSub,
        cls: '',
        onClick: () => this.actionToggleKnob(),
      });
    } else if (s.step === 5) {
      btns.push({
        label: d.loosenKnob,
        sub: d.loosenKnobSub,
        cls: 'safe pulse',
        onClick: () => this.actionToggleKnob(),
      });
      btns.push({
        label: d.squeezeBulb,
        sub: d.squeezingSub,
        cls: '',
        onClick: () => this.actionSqueezeBulb(),
      });
      // Add discoverable "pull hose while flowing" button to teach the hazard
      if (this.physics.siphonActive) {
        btns.push({
          label: d.pullHoseWhileFlow,
          sub: d.pullHoseFlowWarn,
          cls: 'amber',
          onClick: () => this.actionYankHoseWhileFlowing(),
        });
      }
    } else if (s.step === 6) {
      if (!s.step6HosePulled) {
        const isDraining = this.physics.draining;
        btns.push({
          label: isDraining ? d.pullHoseWait : d.pullHose,
          sub: isDraining ? d.pullHoseDanger : '',
          cls: isDraining ? 'amber' : 'safe pulse',
          onClick: () => this.actionStep6PullHose(),
        });
        if (!isDraining && this.physics.tankLevel < 78) {
          btns.push({
            label: d.tightenKnob,
            sub: d.tightenKnobSub,
            cls: '',
            onClick: () => this.actionToggleKnob(),
          });
        }
      } else if (!s.step6Wiped) {
        btns.push({ label: d.wipeRim, cls: 'primary pulse', onClick: () => this.actionStep6Wipe() });
      } else if (!s.step6CapPlaced) {
        btns.push({ label: d.placeCap, cls: 'primary pulse', onClick: () => this.actionStep6PlaceCap() });
      } else {
        btns.push({
          label: d.tightenCap,
          cls: 'safe pulse',
          onClick: () => this.actionStep6TightenCap(),
        });
        btns.push({
          label: d.finishBtn,
          cls: '',
          onClick: () => this.actionTryFinishEarly(),
        });
      }
    }

    this.dom.dockButtons.innerHTML = '';
    btns.forEach((b) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `dock-btn ${b.cls || ''}`;
      el.innerHTML = `<span>${b.label}</span>${b.sub ? `<span class="dock-btn-sub">${b.sub}</span>` : ''}`;
      el.addEventListener('click', (ev) => {
        ev.preventDefault();
        this.sound.ensureContext();
        b.onClick();
      });
      this.dom.dockButtons.appendChild(el);
    });
  }

  // =========================================================================
  // SCORING, UNLOCKS & RESULT SCREEN
  // =========================================================================
  finishGame(reason) {
    this.stopRun();
    const level = Math.min(100, Math.round(this.physics.tankLevel));
    const timeStr = this.state.elapsed.toFixed(1);
    let drips = this.state.drips;

    let resKey = 'perfectS';
    let success = true;

    if (reason === 'overflow') {
      // Track overflow as drips (at least 8 drips for a full overflow)
      const overflowAmount = Math.max(8, Math.round((this.physics.tankLevel - 100) * 2));
      drips += overflowAmount;
      this.state.drips = drips;
      resKey = 'overflowFail';
      success = false;
    } else if (reason === 'spill') {
      resKey = 'spillFail';
      success = false;
    } else if (drips === 0 && level >= 82 && level <= 88) {
      resKey = 'perfectSPlus';
    } else if (drips === 0 && level >= 80 && level <= 90) {
      resKey = 'perfectS';
    } else if (drips === 0 && level > 90 && level < 98.5) {
      resKey = 'closeA';
    } else if (drips > 0 && level >= 78) {
      resKey = 'drippedB';
    } else if (drips > 0 && level < 78) {
      // Spilled AND underfilled
      resKey = 'drippedUnderC';
    } else {
      resKey = 'underB';
    }

    let newlyUnlocked = false;
    if (success) {
      this.save.clears += 1;
      if (!this.save.unlockedSpecial) {
        this.save.unlockedSpecial = true;
        newlyUnlocked = true;
      }
      if (this.save.bestTime === null || this.state.elapsed < this.save.bestTime) {
        this.save.bestTime = this.state.elapsed;
      }
      writeSave(this.save);
    }

    this.sound.playResult(success);

    const resData = {
      resKey,
      success,
      mode: this.state.mode,
      level,
      timeStr,
      drips,
      newlyUnlocked,
    };
    this.lastResult = resData;
    this.renderResultScreen(resData, true);
    this.showScreen('result');
  }

  renderResultScreen(data, animateGauge = true) {
    const r = this.i18n.t(`results.${data.resKey}`);
    data.rank = r.rank;
    data.title = r.title;
    data.sub = r.sub;

    this.dom.resultCardView.classList.toggle('fail', !data.success);
    this.dom.resultModeBadge.textContent = this.i18n.t(`modeNames.${data.mode}`);
    this.dom.resultRankStamp.textContent = r.rank;
    this.dom.resultRankStamp.classList.toggle('rank-s', r.rank.startsWith('S'));

    this.dom.resultTitle.textContent = r.title;
    this.dom.resultSubtitle.textContent = r.sub;

    const pct = Math.max(0, Math.min(100, data.level));
    this.dom.resultGaugeFill.classList.toggle('overflow', !data.success || pct >= 96);
    if (animateGauge) {
      this.dom.resultGaugeFill.style.width = '0%';
      requestAnimationFrame(() => {
        this.dom.resultGaugeFill.style.width = `${pct}%`;
      });
    } else {
      this.dom.resultGaugeFill.style.width = `${pct}%`;
    }

    const markerLeft = Math.max(8, Math.min(92, pct));
    this.dom.resultGaugeMarker.style.left = `${markerLeft}%`;
    this.dom.resultGaugeMarker.textContent = `${data.level}%`;

    this.dom.statLevelVal.textContent = `${data.level}%`;
    this.dom.statTimeVal.textContent = `${data.timeStr}${this.i18n.t('unitSec')}`;
    this.dom.statDripsVal.textContent = `${data.drips}${this.i18n.t('unitDrip')}`;

    this.dom.unlockBanner.classList.toggle('hidden', !data.newlyUnlocked);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ShupoGame();
});
