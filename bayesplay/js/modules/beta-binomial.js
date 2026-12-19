import { localize } from '../../../js/modules/localize.js';
import {
  $, resizeCanvas, drawGrid, neonLine, themeColors, withAlpha, debouncedResize, throttledDraw
} from '../../../js/utils.js';
import {
  betaPdf, betaMean, betaMode, betaQuantile, betaBinomialPmf, binomialPmf, betaUpdate, likelihoodShape
} from '../math/beta.js';
import { createStateAnimator, interpolateNumberState } from '../ui/graph-motion.js';
import { text } from '../i18n.js';

const els = {};

const state = {
  priorMean: 0.5,
  priorStrength: 10,
  successes: 7,
  failures: 3,
  showLikelihood: true,
  showCredible: true,
  futureTrials: 20,
  updateStep: 'prior'
};

const stepLevels = {
  prior: 0,
  evidence: 1,
  posterior: 2
};

function levelToStep(level) {
  if (level < 0.5) return 'prior';
  if (level < 1.5) return 'evidence';
  return 'posterior';
}

function snapshotState(source = state) {
  return {
    ...source,
    stepLevel: Number.isFinite(source.stepLevel) ? source.stepLevel : (stepLevels[source.updateStep] ?? 0)
  };
}

let visualState = snapshotState();
let previousPosterior = null;

const futurePresets = {
  short: 5,
  middle: 20,
  long: 50
};

const jpFont = '"Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif';

function pct(v, digits = 1) {
  return `${(v * 100).toFixed(digits)}%`;
}

function fixed(v, digits = 3) {
  return Number.isFinite(v) ? v.toFixed(digits) : '-';
}

function countText(v) {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

function getModel(viewState = state) {
  return betaUpdate(viewState);
}

function posteriorSummary(viewState = state) {
  const model = getModel(viewState);
  const mean = betaMean(model.posteriorAlpha, model.posteriorBeta);
  const mode = betaMode(model.posteriorAlpha, model.posteriorBeta);
  const low = betaQuantile(0.025, model.posteriorAlpha, model.posteriorBeta);
  const high = betaQuantile(0.975, model.posteriorAlpha, model.posteriorBeta);
  return { ...model, mean, mode, low, high, next: mean };
}

function predictiveSummary(summary = posteriorSummary(), viewState = state) {
  const n = Math.max(1, Math.round(viewState.futureTrials));
  const pmf = Array.from({ length: n + 1 }, (_, k) => betaBinomialPmf(k, n, summary.posteriorAlpha, summary.posteriorBeta));
  const mode = pmf.reduce((best, value, k) => (value > pmf[best] ? k : best), 0);
  let cumulative = 0;
  let low = 0;
  let high = n;
  let lowSet = false;
  for (let k = 0; k <= n; k += 1) {
    cumulative += pmf[k];
    if (!lowSet && cumulative >= 0.1) {
      low = k;
      lowSet = true;
    }
    if (cumulative >= 0.9) {
      high = k;
      break;
    }
  }
  return { n, pmf, mode, low, high, mean: n * summary.mean };
}

function syncOutputs() {
  if (els.priorMeanValue) els.priorMeanValue.textContent = fixed(state.priorMean, 2);
  if (els.priorStrengthValue) els.priorStrengthValue.textContent = String(state.priorStrength);
  if (els.successesValue) els.successesValue.textContent = String(state.successes);
  if (els.failuresValue) els.failuresValue.textContent = String(state.failures);
  if (els.futureTrialsValue) els.futureTrialsValue.textContent = String(state.futureTrials);

  const summary = posteriorSummary();
  const observed = state.successes + state.failures;
  const ratio = observed ? state.successes / observed : 0;
  const showPosteriorStats = state.updateStep === 'posterior';
  if (els.posteriorMean) els.posteriorMean.textContent = showPosteriorStats ? pct(summary.mean, 1) : '-';
  if (els.credibleInterval) els.credibleInterval.textContent = showPosteriorStats ? `${pct(summary.low, 1)} - ${pct(summary.high, 1)}` : '-';
  if (els.nextSuccess) els.nextSuccess.textContent = showPosteriorStats ? pct(summary.next, 1) : '-';
  if (els.priorWeight) els.priorWeight.textContent = text(`${Math.round(state.priorStrength)}${localize("件分", "条观测", "筆觀測")}`,
    `${Math.round(state.priorStrength)} trials`);
  if (els.observedRatio) {
    els.observedRatio.textContent = observed
      ? `${state.successes}/${observed} (${pct(ratio, 1)})`
      : text(localize('観測なし', "暂无观测", "暫無觀測"), 'No observations');
  }
  if (els.predictiveGuideText) {
    els.predictiveGuideText.textContent = text(
      `${localize("成功率の事後平均は ", "成功率的后验均值为 ", "成功率的後驗平均數為 ")}${pct(summary.mean, 1)}${localize("。次の ", "。预测接下来 ", "。預測接下來 ")}${state.futureTrials}${localize(" 回の成功数を予測します。", " 次试验的成功次数。", " 次試驗的成功次數。")}`,
      `The posterior mean success rate is ${pct(summary.mean, 1)}. Predict successes in the next ${state.futureTrials} trials.`);
  }
  if (els.predictiveMode && els.predictiveRange) {
    const predictive = predictiveSummary(summary);
    els.predictiveMode.textContent = text(`${predictive.mode}${localize("回", "次", "次")}`, `${predictive.mode} successes`);
    els.predictiveRange.textContent = text(`${predictive.low} - ${predictive.high}${localize("回", "次", "次")}`,
      `${predictive.low}–${predictive.high} successes`);
    const comparison = document.getElementById('predictiveComparisonTable');
    if (comparison) comparison.innerHTML = text(
      localize('<caption>同じ事後分布から予測した成功数</caption><thead><tr><th scope="col">試行数</th><th scope="col">平均</th><th scope="col">80%予測範囲</th></tr></thead><tbody>', "<caption>用同一个后验分布预测成功次数</caption><thead><tr><th scope=\"col\">试验次数</th><th scope=\"col\">均值</th><th scope=\"col\">80% 预测区间</th></tr></thead><tbody>", "<caption>用同一個後驗分配預測成功次數</caption><thead><tr><th scope=\"col\">試驗次數</th><th scope=\"col\">平均數</th><th scope=\"col\">80% 預測區間</th></tr></thead><tbody>"),
      '<caption>Successes predicted from the same posterior</caption><thead><tr><th scope="col">Trials</th><th scope="col">Mean</th><th scope="col">80% predictive interval</th></tr></thead><tbody>') + [5, 20, 50].map(futureTrials => {
      const range = predictiveSummary(summary, { ...state, futureTrials });
      return text(`<tr><th scope="row">${futureTrials}${localize("回</th><td>", "次</th><td>", "次</th><td>")}${range.mean.toFixed(1)}${localize("回</td><td>", "次</td><td>", "次</td><td>")}${range.low}–${range.high}${localize("回</td></tr>", "次</td></tr>", "次</td></tr>")}`,
        `<tr><th scope="row">${futureTrials}</th><td>${range.mean.toFixed(1)}</td><td>${range.low}–${range.high}</td></tr>`);
    }).join('') + '</tbody>';
  }
  if (els.trialDots) renderTrialDots();
  const conditions = document.getElementById('predictionConditions');
  if (conditions) conditions.textContent = text(
    `${localize("事前分布 Beta(", "先验分布 Beta(", "先驗分配 Beta(")}${countText(summary.alpha)}, ${countText(summary.beta)}${localize(") と成功", ") 与成功 ", ") 與成功 ")}${state.successes}${localize("回・失敗", " 次、失败 ", " 次、失敗 ")}${state.failures}${localize("回から得た Beta(", " 次的观测得到后验分布 Beta(", " 次的觀測得到後驗分配 Beta(")}${countText(summary.posteriorAlpha)}, ${countText(summary.posteriorBeta)}${localize(") を使います。", ")。", ")。")}`,
    `This uses a Beta(${countText(summary.posteriorAlpha)}, ${countText(summary.posteriorBeta)}) posterior from a Beta(${countText(summary.alpha)}, ${countText(summary.beta)}) prior, ${state.successes} successes, and ${state.failures} failures.`);
  const continueLink = document.getElementById('continuePrediction');
  if (continueLink) continueLink.href = `lab-02.html?${new URLSearchParams({ priorMean: state.priorMean, priorStrength: state.priorStrength, successes: state.successes, failures: state.failures })}`;
  renderIntervalComparison(summary);
  syncProcessGuide(summary);
}

function syncProcessGuide(summary) {
  if (!els.updateGuide) return;
  els.updateGuide.dataset.step = state.updateStep;
  els.processStepButtons.forEach((button) => {
    const active = button.dataset.updateStep === state.updateStep;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const showEvidence = state.updateStep !== 'prior';
  const showPosterior = state.updateStep === 'posterior';
  els.flowPrior.textContent = text(`${localize("仮の成功側 ", "假设成功 ", "假設成功 ")}${countText(summary.alpha)}${localize(" / 仮の失敗側 ", " / 假设失败 ", " / 假設失敗 ")}${countText(summary.beta)}`,
    `Hypothetical success weight ${countText(summary.alpha)} / failure weight ${countText(summary.beta)}`);
  els.flowEvidence.textContent = showEvidence
    ? text(`${localize("成功 ", "成功 ", "成功 ")}${state.successes}${localize(" / 失敗 ", " / 失败 ", " / 失敗 ")}${state.failures}`, `${state.successes} successes / ${state.failures} failures`)
    : text(localize('観測で重みづける', "用观测结果加权", "用觀測結果加權"), 'Weight by observations');
  els.flowEvidence.classList.toggle('is-pending', !showEvidence);
  els.flowPosterior.textContent = showPosterior
    ? text(`${localize("成功側 ", "成功 ", "成功 ")}${countText(summary.posteriorAlpha)}${localize(" / 失敗側 ", " / 失败 ", " / 失敗 ")}${countText(summary.posteriorBeta)}`,
      `Success weight ${countText(summary.posteriorAlpha)} / failure weight ${countText(summary.posteriorBeta)}`)
    : text(localize('更新後で現れる', "更新后显示", "更新後顯示"), 'Appears after updating');
  els.flowPosterior.classList.toggle('is-pending', !showPosterior);
  if (els.resultReadout) {
    els.resultReadout.classList.toggle('is-pending', state.updateStep !== 'posterior');
  }

  const observed = state.successes + state.failures;
  const dataRate = observed ? state.successes / observed : 0;
  const narratives = {
    prior: text(`${localize("強さ ", "强度 ", "強度 ")}${state.priorStrength}${localize(" 件分は、成功側 ", " 条相当于给成功 ", " 條相當於給成功 ")}${countText(summary.alpha)}${localize("・失敗側 ", "、失败 ", "、失敗 ")}${countText(summary.beta)}${localize(" に相当する仮の重みで、実際の観測ではありません。", " 的假设权重，并非实际观测。", " 的假設權重，並非實際觀測。")}`,
      `Prior strength ${state.priorStrength} represents hypothetical weights of ${countText(summary.alpha)} successes and ${countText(summary.beta)} failures, not actual observations.`),
    evidence: observed
      ? text(`${localize("観測は成功 ", "观测到成功 ", "觀測到成功 ")}${state.successes}${localize(" 回・失敗 ", " 次、失败 ", " 次、失敗 ")}${state.failures}${localize(" 回。尤度の山は、観測割合の ", " 次。似然在观测比例 ", " 次。概似在觀測比例 ")}${pct(dataRate, 1)}${localize(" で最も高くなります。", " 处达到最大。", " 處達到最大。")}`,
        `There are ${state.successes} successes and ${state.failures} failures. The likelihood peaks at the observed rate, ${pct(dataRate, 1)}.`)
      : text(localize('観測がないため、尤度は一定です。', "没有观测数据，似然为常数。", "沒有觀測資料，概似為常數。"), 'With no observations, the likelihood is constant.'),
    posterior: text(`${localize("出発点に観測を加えると、成功側は ", "将观测加入先验后，成功一侧的权重为 ", "將觀測加入先驗後，成功一側的權重為 ")}${countText(summary.alpha)} + ${state.successes}${localize("、失敗側は ", "，失败一侧为 ", "，失敗一側為 ")}${countText(summary.beta)} + ${state.failures}${localize(" になります。", "。", "。")}`,
      `Add the data to the prior: success weight ${countText(summary.alpha)} + ${state.successes}, failure weight ${countText(summary.beta)} + ${state.failures}.`)
  };
  els.processNarrative.textContent = narratives[state.updateStep];
  if (els.processDetail) {
    els.processDetail.hidden = !showPosterior;
    els.processDetail.textContent = showPosterior
      ? text(`${localize("95%信用区間は ", "95% 可信区间为 ", "95% 可信區間為 ")}${pct(summary.low, 1)}〜${pct(summary.high, 1)}${localize("。このモデルと事前分布のもとで、成功率がこの範囲にある確率は95%です。信頼区間とは定義が異なります。", "。在给定模型、先验和观测数据的条件下，成功率落在该区间的概率为 95%。这与置信区间的定义不同。", "。在給定模型、先驗和觀測資料的條件下，成功率落在該區間的機率為 95%。這與信賴區間的定義不同。")}`,
        `The 95% credible interval is ${pct(summary.low, 1)}–${pct(summary.high, 1)}. Under this model and prior, the success rate has 95% posterior probability of lying in that range. This differs from a confidence interval.`)
      : '';
  }
}

function renderTrialDots() {
  const total = state.successes + state.failures;
  els.trialDots.textContent = total
    ? text(`${localize("成功 ", "成功 ", "成功 ")}${state.successes}${localize(" / 失敗 ", " / 失败 ", " / 失敗 ")}${state.failures}${localize("（●成功・×失敗、1つが1回）", "（● 成功，× 失败，每个标记代表一次试验）", "（● 成功，× 失敗，每個標記代表一次試驗）")}`,
      `${state.successes} successes / ${state.failures} failures (● success, × failure; each mark is one trial)`)
    : text(localize('まだ観測はない', "尚无观测", "尚無觀測"), 'No observations yet');
  const dots = document.createElement('span');
  dots.className = 'bp-observations';
  dots.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('i');
    dot.className = 'bp-observation' + (i >= state.successes ? ' failure' : '');
    dot.textContent = i >= state.successes ? '×' : '';
    dots.append(dot);
  }
  els.trialDots.append(dots);
}

function renderIntervalComparison(summary) {
  const box = document.getElementById('intervalComparison');
  if (!box) return;
  box.hidden = state.updateStep !== 'posterior';
  if (box.hidden) return;
  const before = previousPosterior || {
    low: betaQuantile(.025, summary.alpha, summary.beta),
    high: betaQuantile(.975, summary.alpha, summary.beta)
  };
  const width = summary.high - summary.low;
  const oldWidth = before.high - before.low;
  const nearlySame = Math.abs(width - oldWidth) < .00005;
  const change = nearlySame ? localize('ほぼ同じ', "基本不变", "基本不變") : width < oldWidth ? localize('狭く', "更窄", "更窄") : localize('広く', "更宽", "更寬");
  const englishChange = nearlySame ? 'about the same' : width < oldWidth ? 'narrower' : 'wider';
  box.innerHTML = [[text(previousPosterior ? localize('直前の更新後', "上次更新后", "上次更新後") : localize('観測前', "观测前", "觀測前"),
    previousPosterior ? 'Previous posterior' : 'Before observing'), before],
  [text(localize('今回の更新後', "本次更新后", "本次更新後"), 'Current posterior'), summary]].map(([label, range]) =>
    `<div class="bp-interval-row"><span>${label}</span><div class="bp-interval-track" role="img" aria-label="${text(`${pct(range.low)}${localize("から", "变为", "變為")}${pct(range.high)}`, `${pct(range.low)} to ${pct(range.high)}`)}"><i style="left:${range.low * 100}%;width:${(range.high - range.low) * 100}%"></i></div></div>`
  ).join('') + text(
    `${localize("<p>0〜100%の共通目盛りで95%信用区間を比較。幅は ", "<p>在同一条 0～100% 的刻度上比较 95% 可信区间。宽度由 ", "<p>在同一條 0～100% 的刻度上比較 95% 可信區間。寬度由 ")}${(oldWidth * 100).toFixed(1)} → ${(width * 100).toFixed(1)}${localize(" ポイント。この条件では", " 个百分点。在这种条件下，区间", " 個百分點。在這種條件下，區間")}${change}${change === localize('ほぼ同じ', "基本不变", "基本不變") ? localize('です', "。", "。") : localize('なりました', "了", "了")}。</p>`,
    `<p>Compare 95% credible intervals on a shared 0–100% scale. Width: ${(oldWidth * 100).toFixed(1)} → ${(width * 100).toFixed(1)} percentage points. Under these conditions, the interval is ${englishChange}.</p>`);
}

function sampleCurves(width = 360, viewState = state) {
  const model = getModel(viewState);
  const points = [];
  let maxDensity = 0;
  let maxLikelihood = 0;
  let interiorMax = 0;
  for (let i = 0; i <= width; i += 1) {
    const pValue = i / width;
    const x = Math.min(1 - 1e-5, Math.max(1e-5, pValue));
    const prior = betaPdf(x, model.alpha, model.beta);
    const posterior = betaPdf(x, model.posteriorAlpha, model.posteriorBeta);
    const previous = previousPosterior ? betaPdf(x, previousPosterior.posteriorAlpha, previousPosterior.posteriorBeta) : 0;
    const likelihood = likelihoodShape(x, viewState.successes, viewState.failures);
    maxDensity = Math.max(maxDensity, prior, posterior, previous);
    if (i > 0 && i < width) interiorMax = Math.max(interiorMax, prior, posterior, previous);
    maxLikelihood = Math.max(maxLikelihood, likelihood);
    points.push({ pValue, prior, posterior, previous, likelihood });
  }
  // Beta shapes below 1 have infinite density at a boundary. Keep the
  // interior readable and disclose clipping instead of flattening every curve.
  const displayMax = Math.min(maxDensity, interiorMax * 1.5);
  const likelihoodScale = displayMax * 0.82 / Math.max(maxLikelihood, 1e-12);
  const yMax = displayMax * 1.08;
  return { points, yMax, likelihoodScale, clipped: maxDensity > yMax };
}

function drawAxis(ctx, bounds, tc, yLabel) {
  const { left, right, top, bottom, width } = bounds;
  ctx.save();
  ctx.strokeStyle = withAlpha(tc.dim, 0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(right, bottom);
  ctx.moveTo(left, top);
  ctx.lineTo(left, bottom);
  ctx.stroke();

  ctx.fillStyle = tc.dim;
  ctx.font = '11px "Courier New"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let i = 0; i <= 4; i += 1) {
    const x = left + width * i / 4;
    ctx.strokeStyle = withAlpha(tc.dim, 0.25);
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.lineTo(x, bottom + 5);
    ctx.stroke();
    ctx.fillText((i / 4).toFixed(2), x, bottom + 8);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = tc.text;
  ctx.font = `bold 12px ${jpFont}`;
  ctx.fillText('p', right - 12, bottom - 9);
  ctx.save();
  ctx.translate(left + 13, top + 86);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();
  ctx.restore();
}

function pathFrom(points, bounds, yMax, getY) {
  const { left, bottom, width, height } = bounds;
  return points.map((p) => {
    const x = left + p.pValue * width;
    const y = bottom - Math.min(1, getY(p) / yMax) * height;
    return [x, y];
  });
}

function drawCredibleBand(ctx, bounds, summary, tc) {
  const { left, bottom, top, width } = bounds;
  const x0 = left + summary.low * width;
  const x1 = left + summary.high * width;
  ctx.save();
  ctx.fillStyle = withAlpha(tc.yellow, 0.12);
  ctx.fillRect(x0, top, Math.max(1, x1 - x0), bottom - top);
  ctx.strokeStyle = withAlpha(tc.yellow, 0.58);
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(x0, top);
  ctx.lineTo(x0, bottom);
  ctx.moveTo(x1, top);
  ctx.lineTo(x1, bottom);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawMarkers(ctx, bounds, summary, tc, viewState = state) {
  const { left, top, bottom, width } = bounds;
  const stepLevel = viewState.stepLevel ?? stepLevels[viewState.updateStep] ?? 0;
  const lines = [{ x: viewState.priorMean, color: tc.cyan, label: text(localize('出発点', "起点", "起點"), 'Prior') }];
  const observed = viewState.successes + viewState.failures;
  if (observed > 0 && stepLevel > 0) {
    lines.push({ x: viewState.successes / observed, color: tc.magenta, label: text(localize('観測', "观测", "觀測"), 'Data'), alpha: Math.min(1, stepLevel) });
  }
  if (stepLevel > 1) {
    lines.push({ x: summary.mean, color: tc.yellow, label: text(localize('更新後', "更新后", "更新後"), 'Posterior'), alpha: Math.min(1, stepLevel - 1) });
  }
  ctx.save();
  ctx.font = `10px ${jpFont}`;
  ctx.textBaseline = 'top';
  for (const [index, item] of lines.entries()) {
    const x = left + item.x * width;
    ctx.globalAlpha = item.alpha ?? 1;
    ctx.strokeStyle = withAlpha(item.color, 0.7);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = item.color;
    ctx.fillText(item.label, Math.min(x + 5, left + width - 42), top + 8 + index * 16);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawPosterior(viewState = visualState) {
  const canvas = els.posteriorCanvas;
  if (!canvas) return;
  const mobile = canvas.clientWidth < 560;
  canvas.style.height = mobile ? '290px' : '430px';
  const { ctx, w, h } = resizeCanvas(canvas);
  if (!ctx) return;
  const tc = themeColors();
  drawGrid(ctx, w, h, withAlpha(tc.cyan, 0.055));

  const bounds = {
    left: mobile ? 42 : 58,
    right: w - (mobile ? 16 : 26),
    top: mobile ? 24 : 34,
    bottom: h - (mobile ? 42 : 54)
  };
  bounds.width = bounds.right - bounds.left;
  bounds.height = bounds.bottom - bounds.top;

  const { points, yMax, likelihoodScale, clipped } = sampleCurves(mobile ? 240 : 420, viewState);
  const scaleNote = document.getElementById('densityScaleNote');
  if (scaleNote) scaleNote.hidden = !clipped;
  const summary = posteriorSummary(viewState);
  const stepLevel = viewState.stepLevel ?? stepLevels[viewState.updateStep] ?? 0;
  const displayStep = levelToStep(stepLevel);
  const likelihoodAlpha = viewState.showLikelihood ? Math.min(1, Math.max(0, stepLevel)) : 0;
  const posteriorAlpha = Math.min(1, Math.max(0, stepLevel - 1));

  drawAxis(ctx, bounds, tc, text(localize('密度', "密度", "密度"), 'Density'));
  if (viewState.showCredible && posteriorAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = posteriorAlpha;
    drawCredibleBand(ctx, bounds, summary, tc);
    ctx.restore();
  }

  const priorPath = pathFrom(points, bounds, yMax, (p) => p.prior);
  const posteriorPath = pathFrom(points, bounds, yMax, (p) => p.posterior);
  neonLine(ctx, priorPath, tc.cyan, 10, mobile ? 1.8 : 2.2);
  if (likelihoodAlpha > 0) {
    const likelihoodPath = pathFrom(points, bounds, yMax, (p) => p.likelihood * likelihoodScale);
    ctx.save();
    ctx.globalAlpha = likelihoodAlpha;
    ctx.setLineDash([8, 5]);
    neonLine(ctx, likelihoodPath, tc.magenta, 8, mobile ? 1.5 : 2);
    ctx.setLineDash([]);
    ctx.restore();
  }
  if (posteriorAlpha > 0 && previousPosterior) {
    ctx.save(); ctx.setLineDash([2, 5]);
    neonLine(ctx, pathFrom(points, bounds, yMax, p => p.previous), tc.dim, 0, 1.3);
    ctx.restore();
  }
  if (posteriorAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = posteriorAlpha;
    neonLine(ctx, posteriorPath, tc.yellow, 14, mobile ? 2.2 : 2.8);
    ctx.restore();
  }
  drawMarkers(ctx, bounds, summary, tc, viewState);

  const stepLabel = {
    prior: text(localize('STEP 1 / 出発点', "第 1 步 / 起点", "第 1 步 / 起點"), 'STEP 1 / Prior'),
    evidence: text(localize('STEP 2 / 観測', "第 2 步 / 观测", "第 2 步 / 觀測"), 'STEP 2 / Data'),
    posterior: text(localize('STEP 3 / 更新後', "第 3 步 / 更新后", "第 3 步 / 更新後"), 'STEP 3 / Posterior')
  };
  ctx.fillStyle = displayStep === 'posterior' ? tc.yellow : (displayStep === 'evidence' ? tc.magenta : tc.cyan);
  ctx.font = `bold ${mobile ? 10 : 12}px ${jpFont}`;
  ctx.fillText(stepLabel[displayStep], bounds.left, bounds.top - 9);

  if (!mobile) {
    ctx.fillStyle = tc.dim;
    ctx.font = `12px ${jpFont}`;
    ctx.textAlign = 'left';
    const note = displayStep === 'prior'
      ? text(localize('STEP 2で観測を重ねる', "第 2 步叠加观测结果", "第 2 步疊加觀測結果"), 'Add data in Step 2')
      : text(localize('マゼンタの線は形の比較用に高さをそろえている', "为比较形状，已调整品红色曲线的高度", "為比較形狀，已調整品紅色曲線的高度"), 'Magenta likelihood is rescaled to compare shapes');
    ctx.fillText(note, bounds.left, h - 12);
  }
}

function drawPredictive(viewState = visualState) {
  const canvas = els.predictiveCanvas;
  if (!canvas) return;
  const mobile = canvas.clientWidth < 560;
  canvas.style.height = mobile ? '420px' : '450px';
  const { ctx, w, h } = resizeCanvas(canvas);
  if (!ctx) return;
  const tc = themeColors();
  drawGrid(ctx, w, h, withAlpha(tc.cyan, .04));
  const summary = posteriorSummary(viewState);
  const { n, pmf } = predictiveSummary(summary, viewState);
  const known = pmf.map((_, k) => binomialPmf(k, n, summary.mean));
  const maxP = Math.max(...pmf, ...known) * 1.15;
  const left = mobile ? 42 : 64, right = w - 18, top = 40, bottom = h - 192;
  const x = k => left + (k + .5) / 61 * (right - left);
  const y = p => bottom - p / maxP * (bottom - top);
  ctx.font = '11px sans-serif'; ctx.fillStyle = tc.text;
  ctx.fillText(text(`${localize("未来 ", "未来 ", "未來 ")}${n}${localize("回 / 予測平均 ", "次 / 预测均值 ", "次 / 預測平均數 ")}${(n * summary.mean).toFixed(1)}${localize("回", "次", "次")}`,
    `${n} future trials / predicted mean ${(n * summary.mean).toFixed(1)} successes`), left, 17);
  ctx.fillStyle = tc.dim; ctx.fillText(text(localize('確率', "概率", "機率"), 'Probability'), left, 33);
  ctx.lineWidth = 1;
  [0, .5, 1].forEach(t => {
    ctx.strokeStyle = withAlpha(tc.dim, .22);
    ctx.beginPath(); ctx.moveTo(left, y(maxP * t)); ctx.lineTo(right, y(maxP * t)); ctx.stroke();
    ctx.textAlign = 'right'; ctx.fillText(`${(maxP * t * 100).toFixed(0)}%`, left - 6, y(maxP * t) + 4);
  });
  const bw = Math.max(1, (right - left) / 61 - 1);
  pmf.forEach((p, k) => {
    ctx.fillStyle = withAlpha(tc.yellow, .72);
    ctx.fillRect(x(k) - bw / 2, y(p), bw, bottom - y(p));
  });
  ctx.strokeStyle = tc.cyan; ctx.lineWidth = 1.7; ctx.setLineDash([4, 3]);
  ctx.beginPath(); known.forEach((p, k) => { if (k) ctx.lineTo(x(k), y(p)); else ctx.moveTo(x(k), y(p)); }); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = tc.dim; ctx.textAlign = 'center';
  for (let k = 0; k <= 60; k += 10) ctx.fillText(String(k), x(k), bottom + 18);
  ctx.textAlign = 'right'; ctx.fillText(text(localize('成功数（回）', "成功次数（次）", "成功次數（次）"), 'Number of successes'), right, bottom + 36);
  ctx.textAlign = 'left'; ctx.fillStyle = tc.text;
  ctx.fillText(text(localize('80%予測範囲を同じ目盛りで比べる', "用相同刻度比较 80% 预测区间", "用相同刻度比較 80% 預測區間"), 'Compare 80% predictive intervals on one scale'), left, bottom + 65);
  [5, 20, 50].forEach((futureTrials, index) => {
    const range = predictiveSummary(summary, { ...viewState, futureTrials });
    const rowY = bottom + 88 + index * 32;
    ctx.textAlign = 'right'; ctx.fillStyle = tc.dim;
    ctx.fillText(text(`${futureTrials}${localize("回", "次", "次")}`, `${futureTrials} trials`), left - 5, rowY + 4);
    ctx.strokeStyle = withAlpha(tc.dim, .18); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x(0), rowY); ctx.lineTo(x(60), rowY); ctx.stroke();
    ctx.strokeStyle = tc.yellow; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x(range.low), rowY); ctx.lineTo(x(range.high), rowY); ctx.stroke();
    ctx.fillStyle = tc.text; ctx.beginPath(); ctx.arc(x(range.mean), rowY, 3, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = tc.dim; ctx.fillText(`${range.low}–${range.high}`, Math.min(x(range.high) + 8, right - 32), rowY + 4);
  });
  ctx.textAlign = 'left';
}

function renderGraph() {
  syncOutputs();
  drawPosterior();
  drawPredictive();
}

function interpolateVisualState(from, to, progress) {
  const next = interpolateNumberState(from, to, progress, [
    'priorMean', 'priorStrength', 'successes', 'failures', 'futureTrials', 'stepLevel'
  ]);
  next.updateStep = levelToStep(next.stepLevel);
  next.showLikelihood = progress < 0.5 ? from.showLikelihood : to.showLikelihood;
  next.showCredible = progress < 0.5 ? from.showCredible : to.showCredible;
  return next;
}

const animateGraph = createStateAnimator({
  getTargetState: () => snapshotState(state),
  getVisualState: () => snapshotState(visualState),
  setVisualState: next => { visualState = { ...next }; },
  interpolateState: interpolateVisualState,
  render: renderGraph
});
const scheduleDraw = throttledDraw(() => animateGraph.snap());

function readControls() {
  if (els.priorMean) state.priorMean = Number(els.priorMean.value);
  if (els.priorStrength) state.priorStrength = Number(els.priorStrength.value);
  if (els.successes) state.successes = Number(els.successes.value);
  if (els.failures) state.failures = Number(els.failures.value);
  if (els.showLikelihood) state.showLikelihood = els.showLikelihood.checked;
  if (els.showCredible) state.showCredible = els.showCredible.checked;
  if (els.futureTrials) state.futureTrials = Number(els.futureTrials.value);
}

function clampDataInputs() {
  if (els.successes) els.successes.value = String(Math.min(80, Math.max(0, state.successes)));
  if (els.failures) els.failures.value = String(Math.min(80, Math.max(0, state.failures)));
}

function syncFutureControl() {
  if (els.futureTrials) els.futureTrials.value = String(state.futureTrials);
}

function syncFuturePresetButtons() {
  els.futurePresetButtons.forEach((button) => {
    const active = futurePresets[button.dataset.futurePreset] === state.futureTrials;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function bindControls() {
  [
    'priorMean', 'priorStrength', 'successes', 'failures',
    'showLikelihood', 'showCredible', 'futureTrials'
  ].forEach((id) => {
    if (!els[id]) return;
    els[id].addEventListener('input', () => {
      previousPosterior = (id === 'successes' || id === 'failures') ? posteriorSummary() : null;
      readControls();
      if ((id === 'successes' || id === 'failures') ) {
        state.updateStep = 'posterior';
      }
      syncFuturePresetButtons();
      if (id === 'showLikelihood' || id === 'showCredible') animateGraph();
      else scheduleDraw();
    });
  });

  els.addSuccess?.addEventListener('click', () => {
    previousPosterior = posteriorSummary();
    state.successes = Math.min(80, state.successes + 1);
    state.updateStep = 'posterior';
    clampDataInputs();
    animateGraph();
  });
  els.addFailure?.addEventListener('click', () => {
    previousPosterior = posteriorSummary();
    state.failures = Math.min(80, state.failures + 1);
    state.updateStep = 'posterior';
    clampDataInputs();
    animateGraph();
  });
  els.resetData?.addEventListener('click', () => {
    previousPosterior = null;
    state.updateStep = 'posterior';
    state.successes = 7;
    state.failures = 3;
    clampDataInputs();
    animateGraph();
  });
  els.processStepButtons.forEach((button) => {
    button.addEventListener('click', () => {
      state.updateStep = button.dataset.updateStep;
      animateGraph();
    });
  });
  els.futurePresetButtons.forEach((button) => {
    button.addEventListener('click', () => {
      state.futureTrials = futurePresets[button.dataset.futurePreset];
      syncFutureControl();
      syncFuturePresetButtons();
      animateGraph();
    });
  });

  window.addEventListener('resize', debouncedResize(scheduleDraw, 120));
  window.addEventListener('themechange', scheduleDraw);
}

export function initBetaBinomialLab() {
  [
    'posteriorCanvas', 'predictiveCanvas', 'priorMean', 'priorStrength', 'successes',
    'failures', 'showLikelihood', 'showCredible', 'futureTrials', 'priorMeanValue',
    'priorStrengthValue', 'successesValue', 'failuresValue', 'futureTrialsValue',
    'posteriorMean', 'credibleInterval', 'nextSuccess', 'priorWeight', 'observedRatio',
    'trialDots', 'addSuccess', 'addFailure', 'resetData', 'updateGuide', 'flowPrior',
    'flowEvidence', 'flowPosterior', 'processNarrative', 'processDetail', 'resultReadout',
    'predictiveGuideText', 'predictiveMode', 'predictiveRange'
  ].forEach((id) => {
    els[id] = $(id);
  });
  els.processStepButtons = [...document.querySelectorAll('[data-update-step]')];
  els.futurePresetButtons = [...document.querySelectorAll('[data-future-preset]')];
  if (!els.posteriorCanvas && !els.predictiveCanvas) return;
  readControls();
  if (els.predictiveCanvas) {
    const params = new URLSearchParams(location.search);
    for (const [key, min, max] of [['priorMean', .05, .95], ['priorStrength', 2, 120], ['successes', 0, 80], ['failures', 0, 80]]) {
      if (!params.has(key)) continue;
      const value = Number(params.get(key));
      if (Number.isFinite(value) && value >= min && value <= max && (!['successes', 'failures'].includes(key) || Number.isInteger(value))) state[key] = value;
    }
  }
  syncFuturePresetButtons();
  bindControls();
  scheduleDraw();
}
