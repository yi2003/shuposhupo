// Illustrated Japanese Cozy Lifestyle Canvas Renderer
// Renders all 6 steps, fluid physics, particles, hit targets, and Dim Genkan lighting.

const INK = '#2C2623';

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

// Quadratic/Cubic Bezier helper
function evalCubic(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

export class SceneRenderer {
  constructor(canvas, i18n) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.i18n = i18n;
    this.w = 360;
    this.h = 420;
    this.dpr = 1;
    this.time = 0;

    // Hit targets updated each frame (in CSS pixel coords relative to canvas)
    this.hitTargets = {};

    // Dim Genkan flashlight position (normalized 0..1)
    this.lightPos = { x: 0.72, y: 0.62 };
    this.lightActive = false;

    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
  }

  setFlashlight(x, y, active = true) {
    this.lightPos.x = Math.max(0.05, Math.min(0.95, x / this.w));
    this.lightPos.y = Math.max(0.05, Math.min(0.95, y / this.h));
    this.lightActive = active;
  }

  getHitTargets() {
    return this.hitTargets;
  }

  // Compute key anchor coordinates for the main refueling layout (Steps 2-6)
  getLayout() {
    const W = this.w;
    const H = this.h;
    const floorY = H * 0.86;

    // Left: Low cardboard box stand
    const boxW = Math.min(W * 0.34, 134);
    const boxH = H * 0.16;
    const boxX = W * 0.06;
    const boxY = floorY - boxH;

    // 18L Red Poly-Tank (when elevated on box)
    const polyW = boxW * 0.86;
    const polyH = Math.min(H * 0.28, 138);
    const polyX = boxX + (boxW - polyW) * 0.5;
    const polyElevatedY = boxY - polyH + 3;
    const polyFloorY = floorY - polyH;

    // Poly-tank mouth (right side of poly-tank top)
    const polyMouthX = polyX + polyW * 0.72;
    const polyMouthY = polyElevatedY - 8;

    // Pump bulb & air knob (above poly-tank mouth)
    const bulbX = polyMouthX;
    const bulbY = Math.max(H * 0.19, polyMouthY - H * 0.15);
    const knobX = bulbX;
    const knobY = bulbY - 34;

    // Right: Cartridge Tank on floor mat
    const tankW = Math.min(W * 0.44, 174);
    const tankH = Math.min(H * 0.34, 160);
    const tankX = W * 0.48;
    const tankY = floorY - tankH;
    const tankMouthX = tankX + tankW * 0.28;
    const tankMouthY = tankY - 10;

    // Small tray on far right
    const trayX = Math.min(W * 0.91, tankX + tankW + 18);
    const trayY = floorY - 4;

    // Hose cubic Bezier from bulb side to tank mouth
    const hoseP0 = { x: bulbX + 16, y: bulbY + 2 };
    const hoseP1 = { x: lerp(bulbX, tankMouthX, 0.48), y: Math.max(18, knobY - 12) };
    const hoseP2 = { x: tankMouthX - 8, y: bulbY + 12 };
    const hoseP3 = { x: tankMouthX, y: tankMouthY + 14 };

    return {
      W, H, floorY,
      boxX, boxY, boxW, boxH,
      polyX, polyElevatedY, polyFloorY, polyW, polyH, polyMouthX, polyMouthY,
      bulbX, bulbY, knobX, knobY,
      tankX, tankY, tankW, tankH, tankMouthX, tankMouthY,
      trayX, trayY,
      hoseP0, hoseP1, hoseP2, hoseP3,
    };
  }

  render(state, physics, dt) {
    this.time += dt;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.hitTargets = {};

    this.drawBackground(ctx, state);

    if (state.step === 1) {
      this.drawStep1Scene(ctx, state);
    } else if (state.step === 2) {
      this.drawStep2Scene(ctx, state);
    } else {
      this.drawRefuelScene(ctx, state, physics);
    }

    // Scene location badge (top-left)
    this.drawLocationBadge(ctx, state);

    // Floating onomatopoeia / popups
    this.drawFloaters(ctx, state);

    // Dim Genkan Mode lighting overlay (active during Steps 3–6)
    if (state.mode === 'dark' && state.step >= 3) {
      this.drawDarkGenkanOverlay(ctx, state);
    }

    ctx.restore();
  }

  drawBackground(ctx, state) {
    const W = this.w;
    const H = this.h;
    const floorY = H * 0.86;

    // Warm Japanese genkan wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    if (state.mode === 'dark' && state.step >= 3) {
      wallGrad.addColorStop(0, '#D9D3C7');
      wallGrad.addColorStop(1, '#CFC6B6');
    } else {
      wallGrad.addColorStop(0, '#FBF7EF');
      wallGrad.addColorStop(1, '#F1E8D8');
    }
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, floorY);

    // Subtle sunlit window patch on wall
    ctx.save();
    ctx.fillStyle = 'rgba(255, 252, 240, 0.45)';
    ctx.beginPath();
    ctx.moveTo(W * 0.58, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H * 0.36);
    ctx.lineTo(W * 0.45, H * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Wooden baseboard
    ctx.fillStyle = '#D7C3A5';
    ctx.fillRect(0, floorY - 12, W, 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 12);
    ctx.lineTo(W, floorY - 12);
    ctx.stroke();

    // Genkan tiled floor
    ctx.fillStyle = '#E4D8C5';
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = '#C9BBA6';
    ctx.lineWidth = 1.4;
    const tileStep = W / 5;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(tileStep * i, floorY);
      ctx.lineTo(tileStep * i - 14, H);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(W, floorY);
    ctx.stroke();
  }

  // Helper: pulsing circular guide ring to afford tapping on mobile
  drawPulseRing(ctx, x, y, radius, color = '#D93829', label = '') {
    const pulse = (Math.sin(this.time * 5.2) + 1) * 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius + pulse * 8, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.22 + (1 - pulse) * 0.45;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, radius * 0.82, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.12;
    ctx.fill();
    ctx.restore();

    if (label) {
      this.drawPillTag(ctx, x, y - radius - 14, label, color, '#FFFDF9');
    }
  }

  drawPillTag(ctx, x, y, text, bg = INK, fg = '#FFFDF9') {
    ctx.save();
    ctx.font = '800 11.5px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 16;
    const ph = 22;
    const clampedX = Math.max(pw / 2 + 6, Math.min(this.w - pw / 2 - 6, x));
    const clampedY = Math.max(ph / 2 + 6, Math.min(this.h - ph / 2 - 6, y));

    roundRect(ctx, clampedX - pw / 2, clampedY - ph / 2, pw, ph, 11);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, clampedX, clampedY + 0.5);
    ctx.restore();
  }

  // =========================================================================
  // STEP 1: EXTRACT CARTRIDGE TANK FROM COOLED HEATER & UNSCREW CAP
  // =========================================================================
  drawStep1Scene(ctx, state) {
    const W = this.w;
    const H = this.h;
    const floorY = H * 0.86;
    const tC = this.i18n.t('canvas');
    const ex = easeOutCubic(state.step1ExtractAnim);
    const capT = easeOutCubic(state.step1CapAnim);

    // Kerosene Fan Heater (left/center, fades/slides slightly left once tank extracted)
    const heaterW = Math.min(W * 0.58, 224);
    const heaterH = Math.min(H * 0.50, 210);
    const heaterX = lerp(W * 0.14, -heaterW * 0.55, ex);
    const heaterY = floorY - heaterH;

    if (ex < 0.98) {
      ctx.save();
      ctx.globalAlpha = 1 - ex * 0.72;

      // Heater base stand
      roundRect(ctx, heaterX - 10, floorY - 14, heaterW + 20, 14, 5);
      ctx.fillStyle = '#5D6672';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Main cream heater body
      roundRect(ctx, heaterX, heaterY, heaterW, heaterH - 10, 12);
      ctx.fillStyle = '#F7F2E8';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Top control panel strip
      roundRect(ctx, heaterX + 12, heaterY + 12, heaterW * 0.62, 24, 6);
      ctx.fillStyle = '#404854';
      ctx.fill();
      ctx.fillStyle = '#89D8EE';
      ctx.font = '800 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('OFF  16°C', heaterX + 20, heaterY + 28);

      // Cooled badge
      this.drawPillTag(ctx, heaterX + heaterW * 0.34, heaterY - 14, `❄ ${tC.cooled}`, '#E2F1F7', '#2A6F8C');

      // Warm air louver grille
      const gx = heaterX + 14;
      const gy = heaterY + heaterH * 0.44;
      const gw = heaterW * 0.62;
      const gh = heaterH * 0.38;
      roundRect(ctx, gx, gy, gw, gh, 6);
      ctx.fillStyle = '#D5CFC3';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      for (let i = 1; i <= 5; i++) {
        const ly = gy + (gh / 6) * i;
        ctx.beginPath();
        ctx.moveTo(gx + 6, ly);
        ctx.lineTo(gx + gw - 6, ly);
        ctx.strokeStyle = '#6C665E';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Right-side hinged tank compartment lid (open)
      const compX = heaterX + heaterW * 0.72;
      roundRect(ctx, compX, heaterY + 8, heaterW * 0.23, heaterH - 26, 6);
      ctx.fillStyle = '#3B424C';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Open flap sticking up
      ctx.beginPath();
      ctx.moveTo(compX, heaterY + 8);
      ctx.lineTo(compX + heaterW * 0.16, heaterY - 26);
      ctx.lineTo(compX + heaterW * 0.28, heaterY - 22);
      ctx.lineTo(compX + heaterW * 0.23, heaterY + 8);
      ctx.closePath();
      ctx.fillStyle = '#E8E0D2';
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    // Absorbent mat & tray appear smoothly as tank lands
    if (ex > 0.15) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ex - 0.15) / 0.5);
      // Mat under inverted tank
      roundRect(ctx, W * 0.12, floorY - 6, W * 0.56, 8, 4);
      ctx.fillStyle = '#D8E2DC';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Tray on right for cap
      const trayX = W * 0.80;
      const trayY = floorY - 4;
      ctx.beginPath();
      ctx.ellipse(trayX, trayY, 34, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F5EFE3';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#645A52';
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tC.tray, trayX, floorY + 18);
      ctx.restore();
    }

    // Cartridge Tank (animates from inside heater upright -> flipped flat on floor!)
    const startTankX = heaterX + heaterW * 0.835;
    const startTankY = heaterY + heaterH * 0.48;
    const endTankX = W * 0.40;
    const endTankY = floorY - 56;

    const tankCX = lerp(startTankX, endTankX, ex);
    const tankCY = lerp(startTankY, endTankY, ex) - Math.sin(ex * Math.PI) * 58;
    const tankAngle = lerp(0, Math.PI / 2, ex); // Rotates upright -> horizontal with cap facing UP!

    const tW = 54;
    const tH = 148;

    ctx.save();
    ctx.translate(tankCX, tankCY);
    ctx.rotate(tankAngle);

    // Tank steel body
    roundRect(ctx, -tW / 2, -tH / 2, tW, tH, 9);
    ctx.fillStyle = '#BAC4D0';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Ribbing details
    ctx.strokeStyle = '#8A96A5';
    ctx.lineWidth = 2;
    [-34, 0, 34].forEach((ry) => {
      ctx.beginPath();
      ctx.moveTo(-tW / 2 + 8, ry);
      ctx.lineTo(tW / 2 - 8, ry);
      ctx.stroke();
    });

    // Top carry handle (on -tH/2 end)
    ctx.beginPath();
    ctx.moveTo(-14, -tH / 2);
    ctx.lineTo(-10, -tH / 2 - 14);
    ctx.lineTo(10, -tH / 2 - 14);
    ctx.lineTo(14, -tH / 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Mouth collar on the side that faces UP when rotated 90deg (x = -tW/2, y = -tH*0.18)
    roundRect(ctx, -tW / 2 - 11, -34, 12, 28, 3);
    ctx.fillStyle = '#7D8794';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.restore();

    // Tank cap (either on tank mouth or animating to the tray)
    if (ex > 0.7) {
      const capStartX = endTankX + 20;
      const capStartY = endTankY - tW / 2 - 14;
      const capEndX = W * 0.80;
      const capEndY = floorY - 12;

      const capX = lerp(capStartX, capEndX, capT);
      const capY = lerp(capStartY, capEndY, capT) - Math.sin(capT * Math.PI) * 65;

      ctx.save();
      ctx.translate(capX, capY);
      ctx.rotate(capT * Math.PI * 2.5);
      roundRect(ctx, -15, -10, 30, 18, 5);
      ctx.fillStyle = '#5A6573';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Grip ridges
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = 1.6;
      [-7, 0, 7].forEach((gx) => {
        ctx.beginPath();
        ctx.moveTo(gx, -7);
        ctx.lineTo(gx, 5);
        ctx.stroke();
      });
      ctx.restore();

      if (state.step1Sub === 'unscrew' && capT < 0.05) {
        this.drawPulseRing(ctx, capStartX, capStartY, 28, '#D93829', tC.openCap);
        this.hitTargets.cap = { x: capStartX, y: capStartY, r: 44 };
      }
    }

    if (state.step1Sub === 'extract' && ex < 0.05) {
      this.drawPulseRing(ctx, startTankX, startTankY - 18, 32, '#D93829', tC.pullTank);
      this.hitTargets.heaterTank = { x: startTankX, y: startTankY - 10, r: 52 };
    }
  }

  // =========================================================================
  // STEP 2: ELEVATE 18L POLY-TANK & INSERT RIGID TUBE + FLEXIBLE HOSE
  // =========================================================================
  drawStep2Scene(ctx, state) {
    const L = this.getLayout();
    const tC = this.i18n.t('canvas');
    const liftT = easeOutCubic(state.step2LiftAnim);
    const rigidT = easeOutCubic(state.step2RigidAnim);
    const hoseT = easeOutCubic(state.step2HoseAnim);

    // Cardboard box stand on left
    this.drawCardboardBox(ctx, L.boxX, L.boxY, L.boxW, L.boxH, tC.boxStand);

    // 18L Red Poly-Tank (starts on floor beside box, lifts cleanly onto box!)
    const startPolyX = L.boxX + L.boxW + 10;
    const polyCurX = lerp(startPolyX, L.polyX, liftT);
    const polyCurY = lerp(L.polyFloorY, L.polyElevatedY, liftT) - Math.sin(liftT * Math.PI) * 50;
    this.drawPolyTank(ctx, polyCurX, polyCurY, L.polyW, L.polyH, 88, tC.polyTank);

    // Cartridge Tank on lower right (already open)
    this.drawCartridgeTank(ctx, L.tankX, L.tankY, L.tankW, L.tankH, 4, 0, 0, false, false);
    this.drawTrayAndCap(ctx, L.trayX, L.trayY, true);

    // Height-difference visual guide
    if (liftT < 0.95) {
      // Dashed arc arrow onto box
      ctx.save();
      ctx.strokeStyle = '#D93829';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(startPolyX + L.polyW * 0.4, L.polyFloorY - 8);
      ctx.quadraticCurveTo(L.boxX + L.boxW * 0.85, L.polyElevatedY - 38, L.boxX + L.boxW * 0.5, L.boxY - 18);
      ctx.stroke();
      ctx.restore();

      this.drawPulseRing(
        ctx,
        polyCurX + L.polyW * 0.5,
        polyCurY + L.polyH * 0.45,
        32,
        '#D93829',
        tC.heightNeeded
      );
      this.hitTargets.polyLift = {
        x: polyCurX + L.polyW * 0.5,
        y: polyCurY + L.polyH * 0.5,
        r: 56,
      };
    } else {
      // Green height difference badge!
      const midX = lerp(L.polyX + L.polyW, L.tankX, 0.5);
      ctx.save();
      ctx.strokeStyle = '#2E9E6B';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(L.polyX + L.polyW, L.polyElevatedY + L.polyH * 0.4);
      ctx.lineTo(midX, L.polyElevatedY + L.polyH * 0.4);
      ctx.lineTo(midX, L.tankY + L.tankH * 0.4);
      ctx.lineTo(L.tankX, L.tankY + L.tankH * 0.4);
      ctx.stroke();
      ctx.restore();
      this.drawPillTag(ctx, midX, (L.polyElevatedY + L.tankY) * 0.5 + 16, `↕ ${tC.heightDiff}`, '#E1F4EA', '#1E7A50');
    }

    // Manual Pump (appears once poly-tank is lifted)
    if (liftT > 0.8) {
      const pumpStartY = Math.max(28, L.bulbY - 54);
      const curBulbX = lerp(L.W * 0.56, L.bulbX, rigidT);
      const curBulbY = lerp(pumpStartY, L.bulbY, rigidT);

      // Draw rigid tube
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(curBulbX, curBulbY + 14);
      ctx.lineTo(curBulbX, curBulbY + 95);
      ctx.stroke();
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = 6.5;
      ctx.stroke();
      ctx.restore();

      // Flexible hose (dangles loosely until hoseT -> 1)
      const endP3 = {
        x: lerp(curBulbX + 58, L.hoseP3.x, hoseT),
        y: lerp(curBulbY + 74, L.hoseP3.y, hoseT),
      };
      const endP1 = {
        x: lerp(curBulbX + 46, L.hoseP1.x, hoseT),
        y: lerp(curBulbY - 6, L.hoseP1.y, hoseT),
      };
      const endP2 = {
        x: lerp(curBulbX + 64, L.hoseP2.x, hoseT),
        y: lerp(curBulbY + 34, L.hoseP2.y, hoseT),
      };
      this.drawFlexibleHose(
        ctx,
        { x: curBulbX + 16, y: curBulbY + 2 },
        endP1,
        endP2,
        endP3,
        0,
        0,
        false
      );

      // Bulb & knob
      this.drawBulbAndKnob(ctx, curBulbX, curBulbY, 0, 0, false);

      if (state.step2Sub === 'insertRigid' && rigidT < 0.05) {
        this.drawPulseRing(ctx, L.polyMouthX, L.polyMouthY - 12, 28, '#D93829', tC.rigidTube);
        this.hitTargets.insertRigid = { x: L.polyMouthX, y: L.polyMouthY - 10, r: 52 };
        this.hitTargets.insertRigidAlt = { x: curBulbX, y: curBulbY + 20, r: 54 };
      } else if (state.step2Sub === 'insertHose' && hoseT < 0.05) {
        this.drawPulseRing(ctx, L.tankMouthX, L.tankMouthY - 8, 28, '#D93829', tC.flexHose);
        this.hitTargets.insertHose = { x: L.tankMouthX, y: L.tankMouthY, r: 54 };
        this.hitTargets.insertHoseAlt = { x: endP3.x, y: endP3.y, r: 46 };
      }
    }
  }

  // =========================================================================
  // STEPS 3, 4, 5, 6: CORE INTERACTIVE SIPHON REFUELING STAGE
  // =========================================================================
  drawRefuelScene(ctx, state, physics) {
    const L = this.getLayout();
    const tC = this.i18n.t('canvas');

    // Floor oil puddles (from drips or overflow)
    physics.floorPuddles.forEach((pd) => {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(214, 154, 38, ${pd.alpha})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(138, 92, 14, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    });

    // 1. Cardboard box stand & 18L red poly-tank
    this.drawCardboardBox(ctx, L.boxX, L.boxY, L.boxW, L.boxH, tC.boxStand);
    this.drawPolyTank(ctx, L.polyX, L.polyElevatedY, L.polyW, L.polyH, physics.polyLevel, tC.polyTank);

    // 2. Rigid straight stem rising from 18L poly-tank up to red bulb
    const stemTopY = L.bulbY + 14;
    const stemBotY = L.polyMouthY + 18;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(L.bulbX, stemBotY);
    ctx.lineTo(L.bulbX, stemTopY);
    ctx.stroke();

    // Inner translucent tube
    ctx.strokeStyle = '#F7F3EA';
    ctx.lineWidth = 7.2;
    ctx.stroke();

    // Liquid column inside rigid tube (fills from bottom to top during primeProgress 0..0.55)
    const stemFill = physics.siphonActive
      ? 1
      : Math.max(0, Math.min(1, physics.primeProgress / 0.55));
    if (stemFill > 0.02) {
      const liqTopY = lerp(stemBotY, stemTopY, stemFill);
      ctx.strokeStyle = '#EEBF52';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(L.bulbX, stemBotY);
      ctx.lineTo(L.bulbX, liqTopY);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Cartridge tank (with cutaway window & real-time rippling liquid)
    const showGaugeDetails = state.mode !== 'dark';
    this.drawCartridgeTank(
      ctx,
      L.tankX,
      L.tankY,
      L.tankW,
      L.tankH,
      physics.tankLevel,
      physics.waveAmp,
      physics.wavePhase,
      physics.overflowed,
      showGaugeDetails
    );

    // 4. Tray & Cap (on tray until step 6 cap placement)
    const capOnTray = state.step < 6 || !state.step6CapPlaced;
    this.drawTrayAndCap(ctx, L.trayX, L.trayY, capOnTray);

    // 5. Flexible corrugated siphon hose (retracts smoothly once pulled in Step 6)
    const pullT = easeOutCubic(state.step6PullAnim);
    const curP3 = {
      x: lerp(L.hoseP3.x, L.bulbX + 44, pullT),
      y: lerp(L.hoseP3.y, L.bulbY + 46, pullT),
    };
    const curP2 = {
      x: lerp(L.hoseP2.x, L.bulbX + 54, pullT),
      y: lerp(L.hoseP2.y, L.bulbY + 18, pullT),
    };
    const curP1 = {
      x: lerp(L.hoseP1.x, L.bulbX + 34, pullT),
      y: lerp(L.hoseP1.y, L.bulbY - 12, pullT),
    };

    const hoseFillAmount = physics.siphonActive
      ? 1
      : physics.draining
      ? physics.hoseFluid
      : Math.max(0, Math.min(1, (physics.primeProgress - 0.48) / 0.52));

    this.drawFlexibleHose(
      ctx,
      L.hoseP0,
      curP1,
      curP2,
      curP3,
      hoseFillAmount,
      physics.flowAnimOffset,
      physics.draining,
      physics.siphonActive
    );

    // Pouring stream inside tank mouth when actively flowing or draining
    if ((physics.siphonActive || (physics.draining && physics.hoseFluid > 0.08)) && pullT < 0.2) {
      const streamAlpha = physics.siphonActive ? 0.92 : Math.min(0.85, physics.hoseFluid * 1.1);
      const streamW = physics.siphonActive ? 4.5 : Math.max(1.8, 3.8 * physics.hoseFluid);
      const surfY = L.tankY + L.tankH - 14 - (Math.min(100, physics.tankLevel) / 100) * (L.tankH - 28);
      ctx.save();
      ctx.strokeStyle = `rgba(235, 178, 52, ${streamAlpha})`;
      ctx.lineWidth = streamW;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(L.tankMouthX, L.tankMouthY + 14);
      ctx.lineTo(L.tankMouthX, Math.max(L.tankMouthY + 18, surfY));
      ctx.stroke();
      ctx.restore();
    }

    // 6. Red Squeeze Bulb & White Top Air-Release Knob
    this.drawBulbAndKnob(
      ctx,
      L.bulbX,
      L.bulbY,
      physics.bulbSquish,
      physics.knobAnim,
      physics.knobTight
    );

    // Status pill near air knob
    const knobTag = physics.knobTight ? `● ${tC.knobTight}` : `○ ${tC.knobLoose}`;
    this.drawPillTag(
      ctx,
      L.knobX + 52,
      L.knobY - 4,
      knobTag,
      physics.knobTight ? '#E1F4EA' : '#FFF1EE',
      physics.knobTight ? '#1B774D' : '#B52A1D'
    );

    // Step-specific interactive cues & hit targets
    if (state.step === 3 || state.step === 4 || state.step === 5) {
      // Knob is ALWAYS tappable in Steps 3-5 (so player can tighten/loosen freely)
      this.hitTargets.knob = { x: L.knobX, y: L.knobY, r: 38 };
      // Bulb is ALWAYS tappable in Steps 3-5 (triggers air-leak teaching moment in Step 3!)
      this.hitTargets.bulb = { x: L.bulbX, y: L.bulbY + 4, r: 42 };
      // Hose tip is tappable in Step 5 (triggers premature pull warning if flowing!)
      if (state.step === 5) {
        this.hitTargets.hose = { x: L.tankMouthX, y: L.tankMouthY - 4, r: 36 };
      }

      if (state.step === 3) {
        this.drawPulseRing(ctx, L.knobX, L.knobY, 22, '#D93829', `${tC.airKnob} ↻`);
      } else if (state.step === 4) {
        this.drawPulseRing(ctx, L.bulbX, L.bulbY + 4, 28, '#D93829', tC.pumpHere);
      } else if (state.step === 5) {
        // Highlight knob with urgent pulse as fuel nears 70%+!
        const urgent = physics.tankLevel >= 66;
        this.drawPulseRing(
          ctx,
          L.knobX,
          L.knobY,
          urgent ? 26 : 20,
          urgent ? '#2E9E6B' : '#E08E26',
          urgent ? `${tC.airKnob} ↺!` : tC.siphonActive
        );
      }
    } else if (state.step === 6) {
      // Allow re-tightening knob if stopped early and hose not pulled yet!
      if (!state.step6HosePulled) {
        this.hitTargets.knob = { x: L.knobX, y: L.knobY, r: 36 };
        this.hitTargets.hose = { x: L.tankMouthX, y: L.tankMouthY - 6, r: 44 };

        if (physics.draining) {
          // Visual drain countdown progress arc around tank mouth
          const drainFrac = 1 - physics.hoseFluid;
          ctx.save();
          ctx.beginPath();
          ctx.arc(L.tankMouthX, L.tankMouthY - 6, 24, -Math.PI / 2, -Math.PI / 2 + drainFrac * Math.PI * 2);
          ctx.strokeStyle = '#E08E26';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
          this.drawPillTag(ctx, L.tankMouthX, L.tankMouthY - 38, tC.drainingNow, '#FFF4DC', '#8C5905');
        } else {
          this.drawPulseRing(ctx, L.tankMouthX, L.tankMouthY - 6, 26, '#2E9E6B', tC.drainDone);
        }
      } else if (!state.step6Wiped) {
        // Residual glistening drop on rim + floating tissue
        if (physics.rimDrop > 0) {
          ctx.save();
          ctx.fillStyle = '#EAB844';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(L.tankMouthX + 12, L.tankMouthY + 3, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Illustrated white tissue paper hovering nearby
        const tisX = L.tankMouthX + 38;
        const tisY = L.tankMouthY - 26 + Math.sin(this.time * 4) * 3;
        this.drawTissue(ctx, tisX, tisY);
        this.drawPulseRing(ctx, L.tankMouthX + 12, L.tankMouthY - 4, 26, '#3C8DAD', tC.tapToWipe);
        this.hitTargets.wipe = { x: L.tankMouthX + 18, y: L.tankMouthY - 8, r: 52 };
      } else if (!state.step6CapPlaced) {
        this.drawPulseRing(ctx, L.trayX, L.trayY - 12, 26, '#D93829', tC.cap);
        this.hitTargets.capTray = { x: L.trayX, y: L.trayY - 12, r: 46 };
        this.hitTargets.capMouth = { x: L.tankMouthX, y: L.tankMouthY - 6, r: 44 };
      } else {
        // Cap placed on mouth, needs clockwise twist to CLICK!
        const tightProg = state.step6CapTightness; // 0..1
        ctx.save();
        ctx.translate(L.tankMouthX, L.tankMouthY - 4);
        ctx.rotate(tightProg * Math.PI * 1.5);
        roundRect(ctx, -14, -10, 28, 16, 4);
        ctx.fillStyle = state.step6CapClicked ? '#2E9E6B' : '#5A6573';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.strokeStyle = '#FFFDF9';
        ctx.lineWidth = 1.6;
        [-6, 0, 6].forEach((gx) => {
          ctx.beginPath();
          ctx.moveTo(gx, -7);
          ctx.lineTo(gx, 3);
          ctx.stroke();
        });
        ctx.restore();

        if (!state.step6CapClicked) {
          if (tightProg > 0.05) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(L.tankMouthX, L.tankMouthY - 6, 22, -Math.PI / 2, -Math.PI / 2 + tightProg * Math.PI * 2);
            ctx.strokeStyle = '#2E9E6B';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
          this.drawPulseRing(ctx, L.tankMouthX, L.tankMouthY - 6, 26, '#D93829', `${tC.clickTight} ↻`);
          this.hitTargets.capTighten = { x: L.tankMouthX, y: L.tankMouthY - 6, r: 48 };
        }
      }
    }

    // 7. Particles (air puffs, dripping oil droplets, sparkles)
    this.drawParticles(ctx, physics.particles);
  }

  // ---- Reusable Illustrated Props ----

  drawCardboardBox(ctx, x, y, w, h, label) {
    ctx.save();
    roundRect(ctx, x, y, w, h, 5);
    ctx.fillStyle = '#CCA476';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Top flap seam
    ctx.beginPath();
    ctx.moveTo(x, y + 14);
    ctx.lineTo(x + w, y + 14);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Packing tape
    ctx.fillStyle = '#E4C9A4';
    ctx.fillRect(x + w * 0.42, y, w * 0.16, 24);
    ctx.strokeRect(x + w * 0.42, y, w * 0.16, 24);

    // Subtle label text
    ctx.fillStyle = '#735334';
    ctx.font = '800 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w * 0.5, y + h * 0.68);
    ctx.restore();
  }

  drawPolyTank(ctx, x, y, w, h, fuelPct, label) {
    ctx.save();
    // Handle arch on top left
    roundRect(ctx, x + w * 0.1, y - 13, w * 0.36, 16, 5);
    ctx.fillStyle = '#D93829';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    roundRect(ctx, x + w * 0.17, y - 8, w * 0.22, 7, 2);
    ctx.fillStyle = '#F7F0E4';
    ctx.fill();

    // Mouth spout on top right
    roundRect(ctx, x + w * 0.6, y - 12, w * 0.24, 14, 3);
    ctx.fillStyle = '#B82B1E';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.stroke();

    // Main red polyethylene body
    roundRect(ctx, x, y, w, h, 11);
    ctx.fillStyle = '#D93829';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Embossed recessed panel + faint internal fuel shadow
    const px = x + 10;
    const py = y + 18;
    const pw = w - 20;
    const ph = h - 30;
    roundRect(ctx, px, py, pw, ph, 5);
    ctx.fillStyle = '#C42C1F';
    ctx.fill();

    // Internal kerosene silhouette inside translucent red poly
    const liqH = ph * Math.max(0.15, Math.min(0.95, fuelPct / 100));
    roundRect(ctx, px + 2, py + ph - liqH, pw - 4, liqH, 3);
    ctx.fillStyle = 'rgba(135, 18, 12, 0.36)';
    ctx.fill();

    // Specular highlight stripe
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    roundRect(ctx, x + 6, y + 10, 6, h - 22, 3);
    ctx.fill();

    // 18L text
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '900 13px "Hiragino Maru Gothic ProN", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w * 0.5, y + h * 0.56);
    ctx.restore();
  }

  drawBulbAndKnob(ctx, cx, cy, squish, knobAnim, isTight) {
    ctx.save();
    // Squash-and-stretch bellows bulb
    const scaleX = 1 - squish * 0.28;
    const scaleY = 1 + squish * 0.12;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);

    // Bulb outer silhouette
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 23, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#E53935';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Iconic Japanese shupo-shupo bellows ribs
    ctx.strokeStyle = '#9E1E1B';
    ctx.lineWidth = 2;
    [-10, -3, 4, 11].forEach((ry) => {
      const rw = Math.sqrt(Math.max(1, 1 - (ry / 23) ** 2)) * 15;
      ctx.beginPath();
      ctx.moveTo(-rw, ry);
      ctx.lineTo(rw, ry);
      ctx.stroke();
    });

    // Specular highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-6, -7, 3.5, 9, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // White Air-Release Knob right on top of the bulb!
    const knobDrop = knobAnim * 4; // Screwed down tightly vs raised slightly when loose
    const ky = cy - 33 + knobDrop;

    // Threaded neck under knob
    ctx.fillStyle = '#EAE2D6';
    ctx.fillRect(cx - 5, ky + 6, 10, 11 - knobDrop);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 5, ky + 6, 10, 11 - knobDrop);

    // Knob cap
    roundRect(ctx, cx - 12, ky - 7, 24, 14, 4);
    ctx.fillStyle = isTight ? '#FFFFFF' : '#FFF1EE';
    ctx.fill();
    ctx.strokeStyle = isTight ? '#1E7A50' : INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Vertical grip notches shifting with rotation
    const shift = (knobAnim - 0.5) * 6;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    [-6, 0, 6].forEach((nx) => {
      const rx = cx + nx + shift * 0.4;
      if (Math.abs(rx - cx) < 9.5) {
        ctx.beginPath();
        ctx.moveTo(rx, ky - 4);
        ctx.lineTo(rx, ky + 4);
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  drawFlexibleHose(ctx, p0, p1, p2, p3, fillFrac, animOffset, draining = false, active = false) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer ink stroke
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 13.5;
    ctx.stroke();

    // Translucent hose wall
    ctx.strokeStyle = '#F8F4EC';
    ctx.lineWidth = 8.6;
    ctx.stroke();

    // Liquid inside the corrugated hose
    if (fillFrac > 0.02) {
      const steps = 28;
      // When draining, top portion empties first -> liquid occupies [1-fillFrac .. 1.0]
      // When priming, liquid enters from bulb -> liquid occupies [0 .. fillFrac]
      const tStart = draining ? Math.max(0, 1 - fillFrac) : 0;
      const tEnd = draining ? 1 : Math.min(1, fillFrac);

      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= steps; i++) {
        const t = lerp(tStart, tEnd, i / steps);
        const pt = evalCubic(p0, p1, p2, p3, t);
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.strokeStyle = '#F0C254';
      ctx.lineWidth = 6.2;
      ctx.stroke();

      // Animated shimmer / bubbles flowing along hose
      if (active || draining) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 250, 224, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 11]);
        ctx.lineDashOffset = -animOffset;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Corrugated hose ribs (subtle cross-ticks along curve)
    ctx.strokeStyle = 'rgba(44, 38, 35, 0.24)';
    ctx.lineWidth = 1.2;
    const ribCount = 22;
    for (let i = 1; i < ribCount; i++) {
      const t = i / ribCount;
      const pt = evalCubic(p0, p1, p2, p3, t);
      const pt2 = evalCubic(p0, p1, p2, p3, Math.min(1, t + 0.01));
      const dx = pt2.x - pt.x;
      const dy = pt2.y - pt.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      ctx.beginPath();
      ctx.moveTo(pt.x - nx * 4, pt.y - ny * 4);
      ctx.lineTo(pt.x + nx * 4, pt.y + ny * 4);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawCartridgeTank(ctx, x, y, w, h, levelPct, waveAmp, wavePhase, overflowed, showDetails) {
    const tC = this.i18n.t('canvas');
    ctx.save();

    // Absorbent mat underneath
    roundRect(ctx, x - 10, y + h - 4, w + 20, 8, 4);
    ctx.fillStyle = '#D8E2DC';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Tank mouth collar on top-left
    const mouthX = x + w * 0.28;
    roundRect(ctx, mouthX - 13, y - 11, 26, 13, 3);
    ctx.fillStyle = '#7E8997';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Overflow foam around rim if spilled!
    if (overflowed) {
      ctx.fillStyle = 'rgba(235, 174, 42, 0.92)';
      ctx.beginPath();
      ctx.ellipse(mouthX, y - 9, 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B87A14';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Dripping streams running down front
      roundRect(ctx, mouthX - 15, y - 6, 6, 36, 3);
      ctx.fill();
      roundRect(ctx, mouthX + 8, y - 6, 5, 24, 3);
      ctx.fill();
    }

    // Main brushed-steel tank shell
    roundRect(ctx, x, y, w, h, 11);
    ctx.fillStyle = '#B8C2CE';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Cutaway translucent fuel window
    const wx = x + 12;
    const wy = y + 14;
    const ww = w - 38;
    const wh = h - 26;

    roundRect(ctx, wx, wy, ww, wh, 6);
    ctx.fillStyle = '#EFF3F7';
    ctx.fill();

    // Clip inside window to draw shimmering liquid + target zone
    ctx.save();
    roundRect(ctx, wx, wy, ww, wh, 6);
    ctx.clip();

    // 80%–90% Emerald Target Zone Band
    const y90 = wy + wh * (1 - 0.9);
    const y80 = wy + wh * (1 - 0.8);
    ctx.fillStyle = 'rgba(46, 158, 107, 0.22)';
    ctx.fillRect(wx, y90, ww, y80 - y90);

    // 96% Red Overflow Line
    const y96 = wy + wh * (1 - 0.96);
    ctx.strokeStyle = '#D93829';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(wx, y96);
    ctx.lineTo(wx + ww, y96);
    ctx.stroke();
    ctx.setLineDash([]);

    // Kerosene liquid fill with animated sine meniscus
    const clampedPct = Math.max(0, Math.min(102, levelPct));
    const surfBaseY = wy + wh * (1 - clampedPct / 100);

    const liqGrad = ctx.createLinearGradient(0, surfBaseY, 0, wy + wh);
    if (overflowed || clampedPct >= 96) {
      liqGrad.addColorStop(0, '#F5A453');
      liqGrad.addColorStop(1, '#E07C30');
    } else {
      liqGrad.addColorStop(0, '#F7DA82');
      liqGrad.addColorStop(1, '#E5B242');
    }

    ctx.beginPath();
    ctx.moveTo(wx, wy + wh);
    for (let px = 0; px <= ww; px += 4) {
      const wave = Math.sin(wavePhase + px * 0.14) * waveAmp * 0.55;
      ctx.lineTo(wx + px, surfBaseY + wave);
    }
    ctx.lineTo(wx + ww, wy + wh);
    ctx.closePath();
    ctx.fillStyle = liqGrad;
    ctx.fill();

    // Crisp bright meniscus rim
    ctx.beginPath();
    for (let px = 0; px <= ww; px += 4) {
      const wave = Math.sin(wavePhase + px * 0.14) * waveAmp * 0.55;
      if (px === 0) ctx.moveTo(wx + px, surfBaseY + wave);
      else ctx.lineTo(wx + px, surfBaseY + wave);
    }
    ctx.strokeStyle = '#FFF7D6';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Dashed green boundary lines
    ctx.strokeStyle = '#2E9E6B';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    [y80, y90].forEach((gy) => {
      ctx.beginPath();
      ctx.moveTo(wx, gy);
      ctx.lineTo(wx + ww, gy);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Live percentage pill inside cutaway (visible normally, or when flashlight shines right over tank!)
    const lightDist = Math.hypot(this.lightPos.x * this.w - (wx + ww * 0.5), this.lightPos.y * this.h - (wy + wh * 0.5));
    if (showDetails || (this.lightActive && lightDist < 95)) {
      const pctText = `${Math.min(100, Math.round(levelPct))}%`;
      ctx.fillStyle = clampedPct >= 96 ? '#B52A1D' : clampedPct >= 80 && clampedPct <= 90 ? '#166541' : INK;
      ctx.font = '900 17px "Hiragino Maru Gothic ProN", sans-serif';
      ctx.textAlign = 'center';
      // Position label dynamically: when level is low, place it above the liquid; when high, inside the liquid
      const labelY = clampedPct < 25 ? Math.max(wy + 28, surfBaseY - 24) : Math.min(wy + wh - 14, wy + wh * 0.58);
      ctx.fillText(pctText, wx + ww * 0.5, labelY);
    }

    ctx.restore();

    // Cutaway window frame border
    roundRect(ctx, wx, wy, ww, wh, 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    // Side Sight-Glass Scale Marks on right edge of tank
    const sx = wx + ww + 5;
    ctx.fillStyle = '#535D6B';
    ctx.font = '800 8.5px sans-serif';
    ctx.textAlign = 'left';

    // Red FULL mark
    ctx.fillStyle = '#D93829';
    ctx.fillRect(sx, y96 - 1.5, 14, 3);

    // Green 8-9 target bracket
    ctx.fillStyle = '#2E9E6B';
    ctx.fillRect(sx, y90, 5, y80 - y90);
    ctx.fillText('9', sx + 7, y90 + 4);
    ctx.fillText('8', sx + 7, y80 + 3);

    // 50% tick
    const y50 = wy + wh * 0.5;
    ctx.fillStyle = '#645A52';
    ctx.fillRect(sx, y50 - 0.8, 8, 1.6);
    ctx.fillText('5', sx + 10, y50 + 3);

    // Floating side tag for 8-9 zone (naturally hidden by dark overlay unless illuminated!)
    // Improved spacing to prevent crowding across all languages
    ctx.fillStyle = '#1E7A50';
    ctx.font = '800 9.5px "Hiragino Maru Gothic ProN", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(tC.zone89, wx + ww - 4, y80 + 2);
    ctx.fillStyle = '#C62828';
    ctx.fillText(tC.fullRed, wx + ww - 4, y96 + 12);

    ctx.restore();
  }

  drawTrayAndCap(ctx, cx, cy, hasCap) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 6.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F5EFE3';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (hasCap) {
      roundRect(ctx, cx - 12, cy - 12, 24, 13, 4);
      ctx.fillStyle = '#5A6573';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawTissue(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.quadraticCurveTo(0, -16, 20, -8);
    ctx.lineTo(15, 14);
    ctx.quadraticCurveTo(-2, 18, -20, 10);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Fold line
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.quadraticCurveTo(0, 4, 12, -2);
    ctx.strokeStyle = '#CFC9BF';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    particles.forEach((p) => {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.type === 'air') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.8 + p.life * 1.4), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fill();
        ctx.strokeStyle = '#7AA7BD';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (p.type === 'drip') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = '#EAB53E';
        ctx.fill();
        ctx.strokeStyle = '#8F600C';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (p.type === 'sparkle') {
        ctx.translate(p.x, p.y);
        ctx.fillStyle = '#2E9E6B';
        ctx.beginPath();
        const r = p.r;
        ctx.moveTo(0, -r * 1.6);
        ctx.lineTo(r * 0.45, -r * 0.45);
        ctx.lineTo(r * 1.6, 0);
        ctx.lineTo(r * 0.45, r * 0.45);
        ctx.lineTo(0, r * 1.6);
        ctx.lineTo(-r * 0.45, r * 0.45);
        ctx.lineTo(-r * 1.6, 0);
        ctx.lineTo(-r * 0.45, -r * 0.45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });
  }

  drawLocationBadge(ctx, state) {
    const tC = this.i18n.t('canvas');
    const locationText = tC.location;
    
    ctx.save();
    ctx.font = '800 11px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
    const tw = ctx.measureText(locationText).width;
    const px = 12;
    const py = 12;
    const pw = tw + 14;
    const ph = 20;

    // Subtle badge background
    roundRect(ctx, px, py, pw, ph, 10);
    ctx.fillStyle = 'rgba(255, 253, 249, 0.85)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Location text
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(locationText, px + 7, py + ph / 2 + 0.5);
    ctx.restore();
  }

  drawFloaters(ctx, state) {
    state.floaters.forEach((f) => {
      const alpha = Math.max(0, 1 - f.life / f.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 15px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFDF9';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color || '#D93829';
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });
  }

  // Dim Genkan Mode: cozy twilight darkness with movable warm flashlight cone!
  drawDarkGenkanOverlay(ctx, state) {
    const W = this.w;
    const H = this.h;
    const L = this.getLayout();

    // Gentle idle drift near the cartridge tank if not dragging
    const lx = this.lightPos.x * W;
    const ly = this.lightPos.y * H;

    // Create radial darkness mask with warm flashlight hole + subtle moonlight around pump knob
    ctx.save();
    const beamRadius = Math.min(W, H) * 0.34;
    const grad = ctx.createRadialGradient(lx, ly, beamRadius * 0.14, lx, ly, beamRadius);
    grad.addColorStop(0, 'rgba(255, 240, 196, 0.03)');
    grad.addColorStop(0.55, 'rgba(18, 22, 38, 0.58)');
    grad.addColorStop(1, 'rgba(11, 14, 28, 0.90)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle faint glint on the white air-release knob so one-hand tapping stays ergonomic
    const knobGlow = ctx.createRadialGradient(L.knobX, L.knobY + 12, 4, L.knobX, L.knobY + 12, 46);
    knobGlow.addColorStop(0, 'rgba(255, 245, 215, 0.22)');
    knobGlow.addColorStop(1, 'rgba(255, 245, 215, 0)');
    ctx.fillStyle = knobGlow;
    ctx.beginPath();
    ctx.arc(L.knobX, L.knobY + 12, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
