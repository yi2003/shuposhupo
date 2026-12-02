// Generates a crisp 720x1280 vertical shareable PNG Result Card (X / TikTok / LINE friendly)

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const chars = Array.from(text);
  const lines = [];
  let line = '';
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function renderShareCardCanvas(canvas, data, i18n) {
  const W = 720;
  const H = 1280;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const INK = '#2C2623';
  const isFail = !data.success;

  // Warm washi background
  ctx.fillStyle = isFail ? '#FBF0EC' : '#FAF5EB';
  ctx.fillRect(0, 0, W, H);

  // Subtle dot grid pattern
  ctx.fillStyle = 'rgba(44, 38, 35, 0.055)';
  for (let gx = 24; gx < W; gx += 32) {
    for (let gy = 24; gy < H; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer poster frame
  drawRoundedRect(ctx, 36, 40, W - 72, H - 80, 34);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Header brand badge
  drawRoundedRect(ctx, 78, 86, 300, 52, 26);
  ctx.fillStyle = '#FDECE9';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = '#D93829';
  ctx.font = '900 24px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(i18n.t('appTitle'), 228, 113);

  // Mode pill on top right
  const modeLabel = i18n.t(`modeNames.${data.mode}`);
  drawRoundedRect(ctx, 400, 86, 242, 52, 26);
  ctx.fillStyle = '#EFE7D9';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '800 21px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  ctx.fillText(modeLabel, 521, 113);

  // Rank stamp circle
  ctx.save();
  ctx.translate(585, 250);
  ctx.rotate(-0.14);
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fillStyle = data.rank.startsWith('S') ? '#E1F4EA' : isFail ? '#FDE9E7' : '#FFF4DC';
  ctx.fill();
  ctx.strokeStyle = data.rank.startsWith('S') ? '#2E9E6B' : '#D93829';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = data.rank.startsWith('S') ? '#2E9E6B' : '#D93829';
  ctx.font = '900 54px "Hiragino Maru Gothic ProN", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(data.rank, 0, 3);
  ctx.restore();

  // Giant Title
  ctx.fillStyle = INK;
  ctx.font = '900 50px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const titleLines = wrapText(ctx, data.title, 420);
  titleLines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 78, 185 + i * 64);
  });

  // Subtitle
  ctx.fillStyle = '#645A52';
  ctx.font = '700 25px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  const subLines = wrapText(ctx, data.sub, 560);
  subLines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 78, 336 + i * 36);
  });

  // Centerpiece Illustrated Cartridge Tank Cutaway showing exact final stop level!
  const tankX = 160;
  const tankY = 445;
  const tankW = 400;
  const tankH = 340;

  // Tank mouth
  drawRoundedRect(ctx, tankX + 68, tankY - 28, 76, 32, 8);
  ctx.fillStyle = '#7E8997';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Tank shell
  drawRoundedRect(ctx, tankX, tankY, tankW, tankH, 24);
  ctx.fillStyle = '#B8C2CE';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Cutaway window
  const wx = tankX + 34;
  const wy = tankY + 34;
  const ww = tankW - 104;
  const wh = tankH - 68;

  ctx.save();
  drawRoundedRect(ctx, wx, wy, ww, wh, 14);
  ctx.fillStyle = '#EFF3F7';
  ctx.fill();
  ctx.clip();

  // 80-90% green zone
  const y90 = wy + wh * 0.1;
  const y80 = wy + wh * 0.2;
  ctx.fillStyle = 'rgba(46, 158, 107, 0.28)';
  ctx.fillRect(wx, y90, ww, y80 - y90);

  // 96% red line
  const y96 = wy + wh * 0.04;
  ctx.strokeStyle = '#D93829';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(wx, y96);
  ctx.lineTo(wx + ww, y96);
  ctx.stroke();
  ctx.setLineDash([]);

  // Liquid fill
  const pct = Math.max(0, Math.min(100, data.level));
  const fillH = wh * (pct / 100);
  const surfY = wy + wh - fillH;
  const grad = ctx.createLinearGradient(0, surfY, 0, wy + wh);
  if (isFail) {
    grad.addColorStop(0, '#F5A453');
    grad.addColorStop(1, '#D95A2B');
  } else {
    grad.addColorStop(0, '#F8DE8C');
    grad.addColorStop(1, '#E4AF3E');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(wx, surfY, ww, fillH);

  // Meniscus
  ctx.strokeStyle = '#FFF9E0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(wx, surfY);
  ctx.lineTo(wx + ww, surfY);
  ctx.stroke();

  // Giant percentage inside tank
  ctx.fillStyle = INK;
  ctx.font = '900 72px "Hiragino Maru Gothic ProN", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${data.level}%`, wx + ww / 2, wy + wh * 0.56);
  ctx.restore();

  drawRoundedRect(ctx, wx, wy, ww, wh, 14);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Side gauge bracket
  const sx = wx + ww + 12;
  ctx.fillStyle = '#2E9E6B';
  ctx.fillRect(sx, y90, 10, y80 - y90);
  ctx.font = '900 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('9', sx + 16, y90 + 14);
  ctx.fillText('8', sx + 16, y80 + 8);

  // 3 Stats Pills
  const stats = [
    { label: i18n.t('statLevel'), val: `${data.level}%` },
    { label: i18n.t('statTime'), val: `${data.timeStr}${i18n.t('unitSec')}` },
    { label: i18n.t('statDrips'), val: `${data.drips}${i18n.t('unitDrip')}` },
  ];

  stats.forEach((st, idx) => {
    const bx = 76 + idx * 194;
    const by = 835;
    const bw = 180;
    const bh = 132;
    drawRoundedRect(ctx, bx, by, bw, bh, 20);
    ctx.fillStyle = '#FAF5EB';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#645A52';
    ctx.font = '800 21px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(st.label, bx + bw / 2, by + 22);

    ctx.fillStyle = INK;
    ctx.font = '900 38px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
    ctx.fillText(st.val, bx + bw / 2, by + 64);
  });

  // Hashtag ribbon
  ctx.fillStyle = '#D93829';
  ctx.font = '900 26px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('#シュポシュポ給油', W / 2, 1025);

  // Mandatory Safety Notice at bottom of share card
  ctx.strokeStyle = '#CFC3B1';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(76, 1082);
  ctx.lineTo(W - 76, 1082);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#645A52';
  ctx.font = '700 18px "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'left';
  const disclaimerLines = wrapText(ctx, i18n.t('safetyDisclaimer'), W - 152);
  disclaimerLines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, 76, 1104 + i * 28);
  });
}

export async function exportOrShareCard(canvas, filename = 'shuposhupo-result.png') {
  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        resolve('error');
        return;
      }
      // Try native mobile Web Share API with file first
      try {
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'シュポシュポ給油',
          });
          resolve('shared');
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          resolve('cancelled');
          return;
        }
      }

      // Fallback: direct PNG download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve('downloaded');
    }, 'image/png');
  });
}
