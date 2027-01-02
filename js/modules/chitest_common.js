// StatPlay — module: chitest shared helpers (split from chitest.js)
import { lessonText, $, chi2PDF, neonLine, neonFill, withAlpha, makeAxisMap } from '../utils.js';

// No-op marker so test_site.mjs bundle() can include this file via main.js
// import. The real entry is via initChitest() in chitest.js.
export function __chitestCommonLoaded(){}

// Click feedback animation queue (shared between gof and independence panels)
export function createClickFxQueue(){
  const queue = [];
  function spawn(x, y, delta, tc){
    queue.push({
      x, y,
      text: (delta > 0 ? '+' : '') + delta,
      t: 0,
      color: delta > 0 ? tc.green : tc.magenta,
    });
  }
  function tickAndDraw(ctx /* , tc */){
    for(let i = queue.length - 1; i >= 0; i--){
      const fx = queue[i];
      fx.t += 1;
      const progress = fx.t / 18;
      if(progress >= 1){ queue.splice(i, 1); continue; }
      const alpha = 1 - progress;
      const rise = progress * 24;
      const scale = 1 + progress * 0.4;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fx.color;
      ctx.font = `bold ${Math.round(14 * scale)}px "Courier New"`;
      ctx.fillText(fx.text, fx.x - 8, fx.y - rise);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2 * (1 - progress);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 6 + progress * 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    return queue.length > 0;
  }
  return { queue, spawn, tickAndDraw };
}

// Shared χ² distribution curve renderer (right-side panel of both gof and independence)
export function drawChi2Curve(ctx, w, h, tc, alpha, chiSq, df, critVal, pval, reject, midX){
  const rp = { x: midX + 10, y: 20, w: w - midX - 20, h: h - 50 };

  ctx.fillStyle = tc.text; ctx.font = 'bold 11px "Courier New"';
  ctx.fillText('χ² ' + (lessonText('chitest', 'distribution', { df })), rp.x, 14, rp.w);

  const xMax = Math.max(df * 3 + 2, critVal * 1.8, chiSq * 1.5, 8);

  let peakY = 0;
  for(let x = 0.05; x <= xMax; x += xMax / 300){
    const v = chi2PDF(x, df); if(v > peakY) peakY = v;
  }
  if(peakY === 0) peakY = 1;
  // rp = {x: midX+10, y: 20, w: w-midX-20, h: h-50}, with a 10px top gutter
  // inside the panel so the curve never grazes the top edge. Translate that
  // to makeAxisMap margins: marginLeft = midX+10, marginRight = 10,
  // marginTop = rp.y + 10 = 30, marginBottom = h - (rp.y + rp.h) = 30.
  // clampY mirrors the original `Math.min(y, peakY)` guard for χ² values
  // that overshoot the coarsely-sampled peak.
  const { xToPx, yToPx } = makeAxisMap({
    w, h, lo: 0, hi: xMax, peak: peakY,
    marginLeft: midX + 10, marginRight: 10,
    marginTop: 30, marginBottom: 30,
    clampY: true
  });

  ctx.strokeStyle = withAlpha(tc.cyan, .25); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(rp.x, rp.y + rp.h); ctx.lineTo(rp.x + rp.w, rp.y + rp.h); ctx.stroke();

  const rejPts = [[xToPx(critVal), rp.y + rp.h]];
  for(let x = critVal; x <= xMax; x += xMax / 300) rejPts.push([xToPx(x), yToPx(chi2PDF(x, df))]);
  rejPts.push([xToPx(xMax), rp.y + rp.h]);
  neonFill(ctx, rejPts, tc.magenta, .35);

  const curve = [];
  for(let x = 0.02; x <= xMax; x += xMax / 400) curve.push([xToPx(x), yToPx(chi2PDF(x, df))]);
  neonLine(ctx, curve, tc.cyan, 12, 2);

  ctx.strokeStyle = withAlpha(tc.yellow, .8); ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(xToPx(critVal), rp.y); ctx.lineTo(xToPx(critVal), rp.y + rp.h); ctx.stroke();
  ctx.setLineDash([]);
  const statColor = reject ? tc.magenta : tc.green;
  ctx.strokeStyle = statColor; ctx.lineWidth = tc.light ? 2.5 : 2;
  ctx.shadowBlur = tc.light ? 2 : reject ? 16 : 10; ctx.shadowColor = statColor;
  ctx.beginPath(); ctx.moveTo(xToPx(chiSq), rp.y + 4); ctx.lineTo(xToPx(chiSq), rp.y + rp.h); ctx.stroke();
  ctx.shadowBlur = 0;

  if(reject){
    ctx.shadowBlur = 20; ctx.shadowColor = tc.magenta;
    ctx.strokeStyle = withAlpha(tc.magenta, .6); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(xToPx(chiSq), rp.y + 4); ctx.lineTo(xToPx(chiSq), rp.y + rp.h); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Use a solid background so reference lines cannot obscure the annotations.
  ctx.save();
  ctx.font = 'bold 10px "Courier New"';
  const notes = [
    ['c=' + critVal.toFixed(2), tc.yellow],
    ['α=' + alpha.toFixed(2), tc.magenta],
    [lessonText('chitest', 'region'), tc.magenta],
  ];
  const boxW = Math.min(rp.w, Math.max(...notes.map(([label]) => ctx.measureText(label).width)) + 10);
  const boxX = Math.min(xToPx(critVal) + 5, rp.x + rp.w - boxW);
  ctx.fillStyle = tc.bg;
  ctx.fillRect(boxX, rp.y, boxW, 44);
  notes.forEach(([label, color], i) => {
    ctx.fillStyle = color;
    ctx.fillText(label, boxX + 5, rp.y + 12 + i * 14, boxW - 10);
  });
  ctx.restore();

  ctx.fillStyle = statColor; ctx.font = 'bold 10px "Courier New"';
  const chiLabel = 'χ²=' + chiSq.toFixed(2);
  // Keep both statistics below the axis even as the observed line moves.
  ctx.fillText(chiLabel, rp.x, h - 3, rp.w * 0.46);

  ctx.fillStyle = tc.orange; ctx.font = 'bold 10px "Courier New"';
  const pLabel = 'p=' + (pval < 0.0001 ? pval.toExponential(1) : pval.toFixed(4));
  ctx.textAlign = 'right';
  ctx.fillText(pLabel, rp.x + rp.w, h - 3, rp.w * 0.5);
  ctx.textAlign = 'left';

  ctx.fillStyle = tc.dim; ctx.font = '10px "Courier New"';
  const nTicks = Math.min(8, Math.ceil(xMax));
  const tickStep = Math.ceil(xMax / nTicks);
  for(let x = 0; x <= xMax; x += tickStep) ctx.fillText(x.toFixed(0), xToPx(x) - 4, rp.y + rp.h + 14);
}

// Shared info panel updater (gof/ind both write to elements like gofStat/indStat)
export function updateInfo(chiSq, df, pval, reject, alpha, prefix){
  const elStat = $(prefix + 'Stat'), elDf = $(prefix + 'Df'), elP = $(prefix + 'P'), elResult = $(prefix + 'Result');
  if(elStat) elStat.textContent = chiSq.toFixed(4);
  if(elDf) elDf.textContent = df.toString();
  if(elP){
    elP.textContent = pval < 0.0001 ? pval.toExponential(2) : pval.toFixed(4);
    elP.style.color = pval < alpha ? 'var(--magenta)' : 'var(--cyan)';
  }
  if(elResult){
    elResult.textContent = reject ? lessonText('chitest', 'reject') : lessonText('chitest', 'retain');
    elResult.style.color = reject ? 'var(--magenta)' : 'var(--cyan)';
  }
}
