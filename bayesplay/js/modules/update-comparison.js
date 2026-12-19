import { localize } from '../../../js/modules/localize.js';
import { resizeCanvas, themeColors, withAlpha, neonLine, throttledDraw, debouncedResize } from '../../../js/utils.js';
import { betaPdf, betaQuantile, betaUpdate, betaMean, likelihoodShape } from '../math/beta.js';
import { text } from '../i18n.js';

const levels = { prior: 0, evidence: 1, posterior: 2 };
const pct = value => `${(100 * value).toFixed(1)}%`;
const clamp = value => Math.max(0, Math.min(1, value));

// The chart and the DOM readout use the same conjugate update and interval.
export function comparisonModel(successes, failures) {
  const model = betaUpdate({ priorMean: 0.5, priorStrength: 10, successes, failures });
  return {
    ...model,
    mean: betaMean(model.posteriorAlpha, model.posteriorBeta),
    low: betaQuantile(0.025, model.posteriorAlpha, model.posteriorBeta),
    high: betaQuantile(0.975, model.posteriorAlpha, model.posteriorBeta),
    observed: successes / (successes + failures)
  };
}

function drawComparison(canvas, state) {
  const { ctx, w, h } = resizeCanvas(canvas);
  if (!ctx) return;
  const c = themeColors();
  const m = comparisonModel(state.successes, state.failures);
  const b = { left: 30, right: w - 16, top: 24, bottom: h - 38 };
  const width = b.right - b.left;
  const height = b.bottom - b.top;
  const points = Array.from({ length: 241 }, (_, i) => {
    const x = Math.max(1e-5, Math.min(1 - 1e-5, i / 240));
    return { x, prior: betaPdf(x, 5, 5), posterior: betaPdf(x, m.posteriorAlpha, m.posteriorBeta), likelihood: likelihoodShape(x, state.successes, state.failures) };
  });
  const densityMax = Math.max(...points.map(p => Math.max(p.prior, p.posterior)));
  const yMax = Math.ceil(densityMax * 1.12);
  const xPixel = x => b.left + x * width;
  const yPixel = y => b.bottom - y / yMax * height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.font = '10px "Courier New", monospace';
  ctx.fillStyle = c.dim;
  ctx.textAlign = 'right';
  for (const y of [0, yMax / 2, yMax]) {
    ctx.strokeStyle = withAlpha(c.dim, 0.14);
    ctx.beginPath(); ctx.moveTo(b.left, yPixel(y)); ctx.lineTo(b.right, yPixel(y)); ctx.stroke();
    ctx.fillText(String(y), b.left - 8, yPixel(y) + 3);
  }
  ctx.textAlign = 'center';
  for (const x of [0, 0.25, 0.5, 0.75, 1]) ctx.fillText(`${x * 100}%`, xPixel(x), b.bottom + 17);
  ctx.textAlign = 'left';
  ctx.fillText(text(localize('密度', "密度", "密度"), 'Density'), b.left, 13);
  ctx.textAlign = 'right';
  ctx.fillText(text(localize('未知の成功率 p', "未知的成功率 p", "未知的成功率 p"), 'Unknown success rate p'), b.right, h - 3);
  const evidenceAlpha = clamp(state.renderLevel);
  const posteriorAlpha = clamp(state.renderLevel - 1);
  if (posteriorAlpha > 0) {
    ctx.fillStyle = withAlpha(c.yellow, 0.09 * posteriorAlpha);
    ctx.fillRect(xPixel(m.low), b.top, (m.high - m.low) * width, height);
  }
  function curve(key, color, alpha, scale = 1, dashed = false) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha;
    if (dashed) ctx.setLineDash([6, 5]);
    neonLine(ctx, points.map(p => [xPixel(p.x), yPixel(p[key] * scale)]), color, 5, key === 'posterior' ? 2.8 : 1.8);
    ctx.restore();
  }
  curve('prior', c.cyan, 1 - posteriorAlpha * 0.25);
  curve('likelihood', c.magenta, evidenceAlpha * 0.85, densityMax * 0.82, true);
  curve('posterior', c.yellow, posteriorAlpha);
  if (posteriorAlpha > 0) {
    ctx.strokeStyle = withAlpha(c.yellow, posteriorAlpha * 0.6); ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(xPixel(m.mean), b.top); ctx.lineTo(xPixel(m.mean), b.bottom); ctx.stroke();
  }
  ctx.restore();
  canvas.setAttribute('aria-busy', 'false');
}

function syncCopy(state) {
  const m = comparisonModel(state.successes, state.failures);
  const showEvidence = state.stage !== 'prior';
  const showPosterior = state.stage === 'posterior';
  const texts = {
    prior: [text(localize('1 / 事前分布', "1 / 先验分布", "1 / 先驗分配"), '1 / Prior'),
      text(localize('観測前は、50%を中心に成功率の候補を置く。', "观测前，先把可能的成功率放在 50% 附近。", "觀測前，先把可能的成功率放在 50% 附近。"), 'Before observing data, the prior centers possible success rates at 50%.'),
      text(localize('事前分布はBeta(5, 5)。成功側5・失敗側5に相当する仮の重みで、実際の観測ではありません。', "先验分布为 Beta(5, 5)。这相当于为成功和失败各赋予 5 的权重，并非实际观测。", "先驗分配為 Beta(5, 5)。這相當於為成功和失敗各賦予 5 的權重，並非實際觀測。"),
        'The Beta(5, 5) prior carries hypothetical weights of five successes and five failures. These are not observed trials.')],
    evidence: [text(localize('2 / 尤度', "2 / 似然", "2 / 概似"), '2 / Likelihood'),
      text(`${localize("成功", "成功 ", "成功 ")}${state.successes}${localize("回・失敗", " 次、失败 ", " 次、失敗 ")}${state.failures}${localize("回。尤度は", " 次。似然在 ", " 次。概似在 ")}${pct(m.observed)}${localize("付近で最大になる。", " 附近达到最大。", " 附近達到最大。")}`,
        `${state.successes} successes and ${state.failures} failures. The likelihood peaks near ${pct(m.observed)}.`),
      text(localize('破線の高さは比較用に調整しています。尤度は成功率の確率分布そのものではありません。', "为方便比较，已调整虚线的高度。似然本身并不是成功率的概率分布。", "為方便比較，已調整虛線的高度。概似本身並不是成功率的機率分配。"),
        'The dashed curve is rescaled for comparison. The likelihood is not itself a probability distribution over success rates.')],
    posterior: [text(localize('3 / 事後分布', "3 / 后验分布", "3 / 後驗分配"), '3 / Posterior'),
      text(`${localize("事前と観測を合わせると、事後平均は", "结合先验和观测，后验均值为 ", "結合先驗和觀測，後驗平均數為 ")}${pct(m.mean)}。`,
        `Combining the prior and data gives a posterior mean of ${pct(m.mean)}.`),
      text(`${localize("95%信用区間は", "95% 可信区间为 ", "95% 可信區間為 ")}${pct(m.low)}–${pct(m.high)}${localize("。このモデルと事前分布のもとで、成功率に残る不確実性を表します。", "。它反映了在给定模型和先验下，观测后成功率仍有多少不确定性。", "。它反映了在給定模型和先驗下，觀測後成功率仍有多少不確定性。")}`,
        `The 95% credible interval is ${pct(m.low)}–${pct(m.high)}. It describes remaining uncertainty about the success rate under this model and prior.`)]
  };
  const [name, point, detail] = texts[state.stage];
  for (const [id, value] of Object.entries({
    compareStageName: name, compareStagePoint: point, compareStageDetail: detail,
    compareObserved: showEvidence ? pct(m.observed) : '—', compareMean: showPosterior ? pct(m.mean) : '—',
    compareCounts: text(`${localize("成功 ", "成功 ", "成功 ")}${state.successes}${localize(" / 失敗 ", " / 失败 ", " / 失敗 ")}${state.failures}`,
      `${state.successes} successes / ${state.failures} failures`),
    'demo-title': text(`${state.successes}${localize("回成功した。成功率は", " 次成功。成功率是 ", " 次成功。成功率是 ")}${Math.round(m.observed * 100)}%？`,
      `${state.successes} successes. Is the success rate ${Math.round(m.observed * 100)}%?`)
  })) document.getElementById(id).textContent = value;
  document.getElementById('compareSuccess').disabled = state.successes >= 100;
  document.getElementById('compareFailure').disabled = state.failures >= 100;
  document.querySelectorAll('[data-compare-stage]').forEach(button => {
    const active = button.dataset.compareStage === state.stage;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

export function initUpdateComparison() {
  const canvas = document.getElementById('updateCompareCanvas');
  if (!canvas) return;
  const state = { stage: 'posterior', renderLevel: 2, successes: 7, failures: 3 };
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frameId = 0;
  function update(stage) {
    cancelAnimationFrame(frameId);
    const from = state.renderLevel;
    state.stage = stage;
    const to = levels[stage];
    syncCopy(state);
    if (motion.matches || from === to) {
      state.renderLevel = to;
      drawComparison(canvas, state);
      return;
    }
    let start;
    function frame(ts) {
      start ??= ts;
      const t = Math.min(1, (ts - start) / 420);
      state.renderLevel = from + (to - from) * (1 - (1 - t) ** 3);
      drawComparison(canvas, state);
      if (t < 1) frameId = requestAnimationFrame(frame);
    }
    frameId = requestAnimationFrame(frame);
  }
  document.querySelectorAll('[data-compare-stage]').forEach(button => {
    button.addEventListener('click', () => update(button.dataset.compareStage));
  });
  for (const [id, key] of [['compareSuccess', 'successes'], ['compareFailure', 'failures']]) {
    document.getElementById(id).addEventListener('click', () => {
      state[key] = Math.min(100, state[key] + 1);
      update('posterior');
    });
  }
  document.getElementById('compareReset').addEventListener('click', () => {
    state.successes = 7; state.failures = 3;
    update('posterior');
  });
  const redraw = throttledDraw(() => drawComparison(canvas, state));
  window.addEventListener('resize', debouncedResize(redraw, 100));
  window.addEventListener('themechange', redraw);
  syncCopy(state);
  drawComparison(canvas, state);
}
