import { themeColors, withAlpha, TAU } from '../utils.js';

// The paper/grid and ink come from the active StatPlay palette, also in exported PNGs.
export function drawLessonField(ctx, w, h) {
  const tc = themeColors();
  ctx.fillStyle = tc.bg;
  ctx.fillRect(0, 0, w, h);
  const wash = ctx.createLinearGradient(0, 0, w, h);
  wash.addColorStop(0, withAlpha(tc.magenta, tc.light ? 0.038 : 0.085));
  wash.addColorStop(0.45, withAlpha(tc.bg, 0));
  wash.addColorStop(1, withAlpha(tc.cyan, tc.light ? 0.065 : 0.12));
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = withAlpha(tc.dim, tc.light ? 0.17 : 0.32);
  for (let x = 12; x < w; x += 22) {
    for (let y = 12; y < h; y += 22) ctx.fillRect(x, y, 1.2, 1.2);
  }
}

export function drawSignal(ctx, x, y, radius, ink) {
  ctx.save();
  ctx.fillStyle = withAlpha(ink, 0.13);
  ctx.beginPath(); ctx.arc(x, y, radius * 2.3, 0, TAU); ctx.fill();
  ctx.fillStyle = ink; ctx.shadowColor = ink; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill();
  ctx.restore();
}
