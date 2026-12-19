import { localize } from './localize.js';
import { resizeCanvas, makeAxisMap, normPDF, themeColors, withAlpha, isEn } from '../utils.js';
import { drawLessonField, drawSignal } from './lesson-drawing.js';

function cltHistogram(ctx, rect, domain, values, reference, pdf, colors, pending) {
  const bins = Math.min(56, Math.floor(rect.w / 7));
  const [lo, hi] = domain;
  const step = (hi - lo) / bins;
  const bin = x => Math.max(0, Math.min(bins - 1, Math.floor((x - lo) / step)));
  function densities(data) {
    const counts = Array(bins).fill(0);
    for (const x of data) counts[bin(x)]++;
    return counts.map(count => count / (Math.max(1, data.length) * step));
  }
  const bars = densities(values), outline = densities(reference);
  if (pending) {
    const weight = pending.weight / (values.length + 1);
    for (let i = 0; i < bins; i++) bars[i] *= 1 - weight;
    bars[bin(pending.mean)] += weight / step;
  }
  const curve = Array.from({length: 161}, (_, i) => pdf(lo + i / 160 * (hi - lo)));
  const peak = Math.max(...bars, ...outline, ...curve, 0.001);
  const {xToPx, yToPx} = makeAxisMap({w: rect.w, h: rect.base, lo, hi, peak, marginLeft: 20, marginRight: 20, marginTop: rect.top});
  const tc = themeColors(), barWidth = xToPx(lo + step) - xToPx(lo);
  const ink = ctx.createLinearGradient(0, rect.top, 0, rect.base);
  ink.addColorStop(0, colors.fill);
  ink.addColorStop(1, withAlpha(colors.fill, 0.22));
  ctx.fillStyle = ink;
  bars.forEach((height, i) => {
    const y = yToPx(height);
    ctx.fillRect(xToPx(lo + i * step) + 0.5, y, Math.max(1, barWidth - 1), rect.base - y);
  });
  ctx.fillStyle = colors.fill;
  bars.forEach((height, i) => {
    if (height > 0) ctx.fillRect(xToPx(lo + i * step) + 0.5, yToPx(height), Math.max(1, barWidth - 1), 2);
  });
  ctx.lineWidth = 2;
  ctx.strokeStyle = colors.line;
  ctx.shadowColor = colors.line; ctx.shadowBlur = tc.light ? 2 : 8;
  ctx.beginPath();
  curve.forEach((height, i) => {
    const x = xToPx(lo + i / 160 * (hi - lo)), y = yToPx(height);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke(); ctx.shadowBlur = 0;
  if (reference.length) {
    ctx.strokeStyle = tc.magenta;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(xToPx(lo), rect.base);
    outline.forEach((height, i) => {
      const y = yToPx(height);
      ctx.lineTo(xToPx(lo + step * i), y);
      ctx.lineTo(xToPx(lo + step * (i + 1)), y);
    });
    ctx.lineTo(xToPx(hi), rect.base); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.strokeStyle = tc.dim;
  ctx.beginPath(); ctx.moveTo(xToPx(lo), rect.base); ctx.lineTo(xToPx(hi), rect.base); ctx.stroke();
  ctx.fillStyle = tc.dim; ctx.font = '11px monospace';
  for (let i = 0; i <= 4; i++) {
    const v = lo + (hi - lo) * i / 4;
    ctx.textAlign = i === 0 ? 'left' : i === 4 ? 'right' : 'center';
    ctx.fillText(String(Number(v.toFixed(2))), xToPx(v), rect.base + 15);
  }
  ctx.textAlign = 'left';
  return {xToPx, barY: v => yToPx(bars[bin(v)]), bin};
}

export function drawCltLesson(canvas, population, current, previous, sample, phase) {
  const {ctx,w,h} = resizeCanvas(canvas);
  if (!ctx || !w) return;
  const tc = themeColors(), en = isEn();
  const points = sample?.values || [];
  // Preserve every observation within the displayed domains; the two compared
  // histograms also share bin edges and a vertical density scale.
  const sourceRange = [Math.min(population.range[0], ...current.raw, ...points), Math.max(population.range[1], ...current.raw, ...points)];
  const ref = previous?.means || [];
  const radius = 4 * Math.sqrt(population.variance / Math.min(current.n, previous?.n || current.n, 5));
  const low = Math.max(population.range[0], population.mean - radius);
  const high = Math.min(population.range[1], population.mean + radius);
  const meanRange = [Math.min(low, ...current.means, ...ref, sample?.mean ?? low), Math.max(high, ...current.means, ...ref, sample?.mean ?? high)];
  drawLessonField(ctx, w, h);
  const wide = w >= 520, mid = Math.round(h * 0.50);
  const pane = wide ? Math.floor((w-16)/2) : w;
  const rawBase = wide ? h-44 : mid-25;
  const meanLeft = wide ? w-pane : 0, meanTop = wide ? 0 : mid;
  function title(label, detail, x, y, ink) {
    ctx.fillStyle = ink; ctx.fillRect(x+17,y+11,23,3);
    ctx.fillStyle = tc.text; ctx.font = '650 18px system-ui'; ctx.fillText(label,x+17,y+38);
    ctx.fillStyle = tc.dim; ctx.font = '11px system-ui'; ctx.fillText(detail,x+17,y+55);
  }
  title(en ? 'Draws' : localize('母集団からとった値', "从总体中抽到的值", "從母體中抽到的值"), en ? 'Population curve · one raw draw per group' : localize('曲線は元の分布、棒は各組の先頭の1個', "曲线表示原分布，柱子统计每组的第一个值", "曲線表示原分配，柱子統計每組的第一個值"),0,0,tc.magenta);
  const raw = cltHistogram(ctx, {w:pane, top:68, base:rawBase}, sourceRange, current.raw, [], population.pdf,
    {fill:tc.magenta,line:tc.magenta});
  title(en ? 'Sample means' : localize('標本平均の分布', "样本均值的分布", "樣本平均數的分配"), previous
    ? (en ? 'Bars n = ' : localize('棒 n = ', "柱子 n = ", "柱子 n = ")) + current.n + (en ? ' · dashed n = ' : localize('　破線 n = ', "　虚线 n = ", "　虛線 n = ")) + previous.n
    : (en ? 'One mean per group · normal approx.' : localize('1組につき平均1個、曲線は正規近似', "每组得到一个均值，曲线为正态近似", "每組得到一個平均數，曲線為常態近似")), meanLeft,meanTop,tc.cyan);
  ctx.save(); ctx.translate(meanLeft,0);
  const meanPlot = cltHistogram(ctx, {w:pane,top:meanTop+68,base:h-44},meanRange,current.means,ref,
    x => normPDF(x,population.mean,Math.sqrt(population.variance/current.n)), {fill:tc.cyan,line:tc.yellow},
    sample && phase < 1 ? {mean:sample.mean,weight:Math.max(0,(phase-0.72)/0.28)} : null);
  ctx.restore();
  ctx.fillStyle = tc.dim; ctx.font = '11px monospace'; ctx.textAlign = 'right';
  ctx.fillText((en ? 'GROUPS  ' : localize('試行回数  ', "试验次数  ", "試驗次數  ")) + current.means.length.toLocaleString(),w-19,h-8);
  ctx.textAlign = 'left';
  if (!sample) {
    const last = current.means.at(-1);
    if (last !== undefined) drawSignal(ctx, meanLeft+meanPlot.xToPx(last), meanPlot.barY(last), 3.5, tc.cyan);
    return;
  }
  const mx = raw.xToPx(sample.mean), originY = rawBase-8;
  const gather = Math.min(1, Math.max(0,(phase-0.10)/0.38));
  for (const [i,x] of points.entries()) {
    const sx = raw.xToPx(x), sy = originY - 6 - (i%4)*7;
    ctx.fillStyle = withAlpha(tc.magenta,0.65);
    ctx.fillRect(sx-1,sy,2,rawBase-sy);
    const cx = sx + (mx-sx)*gather, cy = sy + (originY-sy)*gather - Math.sin(gather*Math.PI)*20;
    ctx.strokeStyle = withAlpha(tc.magenta,0.32); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(cx,cy); ctx.stroke();
    drawSignal(ctx, sx, sy, 2.5, tc.magenta);
    if (phase < 0.50) drawSignal(ctx,cx,cy,3,tc.magenta);
  }
  if (phase < 0.44) return;
  const endX = meanLeft + meanPlot.xToPx(sample.mean), endY = meanPlot.barY(sample.mean)-4;
  const travel = Math.max(0, Math.min(1,(phase-0.47)/0.42));
  const lift = wide ? Math.min(86,h*0.22) : 30;
  function position(t) {
    return [mx+(endX-mx)*t, originY+(endY-originY)*t - 4*lift*t*(1-t)];
  }
  ctx.beginPath(); ctx.moveTo(mx,originY);
  ctx.quadraticCurveTo((mx+endX)/2,(originY+endY)/2-2*lift,endX,endY);
  ctx.strokeStyle=withAlpha(tc.cyan,0.36); ctx.lineWidth=1.4; ctx.setLineDash([3,5]);
  if(wide || phase<1) ctx.stroke();
  ctx.setLineDash([]);
  for (let i=6; i>=0; i--) {
    const [x,y]=position(Math.max(0,travel-i*0.025));
    if (i && travel > 0 && travel < 1) {
      ctx.fillStyle=withAlpha(tc.cyan,(7-i)*0.065); ctx.beginPath(); ctx.arc(x,y,3.2,0,Math.PI*2); ctx.fill();
    } else if (!i) drawSignal(ctx,x,y,5.3,tc.cyan);
  }
  if (travel===1) {
    const pulse = Math.min(1,(phase-0.89)/0.11);
    ctx.strokeStyle=withAlpha(tc.cyan,Math.max(0.18,1-pulse)); ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(endX,endY,6+12*Math.max(0,pulse),0,Math.PI*2); ctx.stroke();
    const count=current.means.filter(x=>meanPlot.bin(x)===meanPlot.bin(sample.mean)).length;
    const now = phase===1 ? count : count+1;
    ctx.font='bold 12px system-ui'; ctx.fillStyle=tc.text;
    ctx.textAlign=endX>w-100?'right':'left';
    ctx.fillText((en ? 'Bin ' : localize('この棒 ', "此柱 ", "此柱 "))+(now-1)+' → '+now,endX+(endX>w-100?-10:10),Math.max(meanTop+82,endY-10));
    ctx.textAlign='left';
  }
}
