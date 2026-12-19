import { localize } from './localize.js';
import { $, canvasPoint, isEn, resizeCanvas, themeColors, withAlpha, zCritical } from '../utils.js';
import { lessonAnimation, observeLessonView } from './lesson-animation.js';
import { drawLessonField } from './lesson-drawing.js';

export function initProportionSimulation() {
  const total = 200, top = 36, bottom = 26;
  const canvas = $('ptCiSimCanvas');
  if (!canvas) return;
  const pSlider = $('ptCiSimP'), nSlider = $('ptCiSimN'), level = $('ptCiSimLvl');
  const inspect = $('ptCiInspect'), generate = $('ptCiSimRun');
  const intervals = [];
  let hits = 0;
  let selected = 0;
  let running = false;
  let observer;
  const animation = lessonAnimation(draw);

  function refreshSelection() {
    const iv = intervals[selected];
    const en = isEn();
    inspect.disabled = !iv;
    inspect.max = Math.max(1, intervals.length);
    inspect.value = selected + 1;
    $('ptCiInspectVal').textContent = iv ? (selected + 1) + ' / ' + intervals.length : '—';
    const status = iv?.hit ? (en ? 'contains p' : localize('母比率を含む', "包含总体比例", "包含母體比例")) : (en ? 'misses p' : localize('母比率を含まない', "不包含总体比例", "不包含母體比例"));
    const detail = iv ? '#' + (selected + 1) + '　' + iv.lo.toFixed(3) + ' – ' + iv.hi.toFixed(3) + '　' + status : '';
    const output = $('ptCiDetail');
    if (output.textContent !== detail) output.textContent = detail;
  }
  function refresh() {
    $('ptCiSimMade').textContent = intervals.length;
    $('ptCiSimCov').textContent = intervals.length ? (100 * hits / intervals.length).toFixed(1) + '%' : '—';
    refreshSelection();
    draw();
  }
  function clear() {
    observer?.disconnect();
    observer = null;
    animation.stop();
    running = false;
    generate.disabled = false;
    intervals.length = 0;
    selected = 0;
    hits = 0;
    $('ptCiSimPVal').textContent = Number(pSlider.value).toFixed(2);
    $('ptCiSimNVal').textContent = nSlider.value;
    refresh();
  }
  function run() {
    if (running) return;
    clear();
    running = true;
    generate.disabled = true;
    const n = Number(nSlider.value), p = Number(pSlider.value);
    const z = zCritical(1 - Number(level.value) / 100);
    animation.play(4200, t => {
      const target = Math.round(total * t * t * (1.6 - 0.6 * t));
      while (intervals.length < target) {
        let count = 0;
        for (let i = 0; i < n; i++) if (Math.random() < p) count++;
        const estimate = count / n;
        const margin = z * Math.sqrt(estimate * (1 - estimate) / n);
        const lo = Math.max(0, estimate - margin), hi = Math.min(1, estimate + margin);
        const hit = lo <= p && p <= hi;
        intervals.push({lo, hi, hit});
        if (hit) hits++;
      }
      if (t === 1) {
        running = false;
        generate.disabled = false;
      }
      refresh();
    });
  }
  function draw() {
    const {ctx, w, h} = resizeCanvas(canvas);
    if (!ctx || !w) return;
    const tc = themeColors();
    const x = p => 22 + p * (w - 44);
    const row = i => top + (i + 0.5) / total * (h - top - bottom);
    drawLessonField(ctx, w, h);
    const p = Number(pSlider.value);
    ctx.strokeStyle = tc.yellow;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(x(p), top - 6); ctx.lineTo(x(p), h - bottom); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = tc.text; ctx.font = 'bold 13px system-ui';
    ctx.fillText((isEn() ? 'True p = ' : localize('母比率 p = ', "总体比例 p = ", "母體比例 p = ")) + p.toFixed(2), 14, 20);
    ctx.font = '11px monospace'; ctx.textAlign = 'center';
    for (const tick of [0, 0.5, 1]) ctx.fillText(String(tick), x(tick), h - 6);
    ctx.textAlign = 'left';
    intervals.forEach((iv, i) => {
      const y = row(i);
      ctx.fillStyle = withAlpha(iv.hit ? tc.cyan : tc.magenta, iv.hit ? 0.58 : 0.95);
      ctx.fillRect(x(iv.lo), y, Math.max(1, x(iv.hi) - x(iv.lo)), 1);
    });
    const iv = intervals[selected];
    if (!iv) return;
    const y = row(selected);
    ctx.strokeStyle = iv.hit ? tc.cyan : tc.magenta;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x(iv.lo), y); ctx.lineTo(x(iv.hi), y);
    for (const bound of [iv.lo, iv.hi]) {
      ctx.moveTo(x(bound), y - 4); ctx.lineTo(x(bound), y + 4);
    }
    ctx.stroke();
    ctx.fillStyle = tc.text; ctx.textAlign = 'right'; ctx.font = '600 13px system-ui';
    ctx.fillText('#' + (selected + 1) + ' / ' + intervals.length, w - 14, 20);
    ctx.textAlign = 'left';
  }

  pSlider.oninput = nSlider.oninput = level.onchange = clear;
  generate.onclick = run;
  $('ptCiSimReset').onclick = clear;
  inspect.oninput = () => {
    selected = Number(inspect.value) - 1;
    refreshSelection();
    draw();
  };
  canvas.addEventListener('click', event => {
    const y = canvasPoint(canvas, event.clientX, event.clientY).y;
    const plotHeight = canvas.clientHeight - top - bottom;
    if (y < top || y >= top + plotHeight || !intervals.length) return;
    const i = Math.floor((y - top) / plotHeight * total);
    if (i >= intervals.length) return;
    inspect.value = i + 1;
    inspect.oninput();
  });
  clear();
  observer = observeLessonView(canvas, 0.4, () => { if (observer) run(); });
}
